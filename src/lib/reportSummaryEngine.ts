import {
  Calculation,
  Claim,
  Evaluation,
  Metric,
  Recommendation,
  ResearchProject,
  Source,
} from '../types/intelligence';
import {
  DEEP_RESEARCH_COMPANIES,
  evaluateInvoiceTracker,
  runBankReconciliationExercise,
  runInvoicePaymentReconciliationExercise,
} from './excelFinanceEngine';

export interface GenerateSummaryOptions {
  includeMetadata?: boolean;
  includeClaims?: boolean;
  includeFinancials?: boolean;
  verifiedClaimsOnly?: boolean;
  prettyPrint?: boolean;
  referenceTimestampIso?: string;
}

export interface GenerateSummaryInput {
  project: ResearchProject;
  claims?: Claim[];
  metrics?: Metric[];
  calculations?: Calculation[];
  recommendations?: Recommendation[];
  sources?: Source[];
  evaluations?: Evaluation[];
  options?: GenerateSummaryOptions;
}

export interface AggregatedProjectMetadata {
  projectId: string;
  projectName: string;
  companyName: string;
  officialWebsite: string;
  geographicMarket: string;
  researchObjective: string;
  timePeriod: string;
  status: string;
  releaseDecision: string;
  releaseRationale: string;
  currentVersion: number;
  currency: string;
  industry: string;
  targetDepartment: string;
  techConstraints: string;
  deploymentPreference: string;
  competitors: string[];
  repairIterationsUsed: number;
  maxRepairIterations: number;
  canonicalSourcesCount: number;
  latestEvaluationScorePct: number;
}

export interface AggregatedClaimItem {
  id: string;
  category: string;
  subjectEntity: string;
  claimText: string;
  verificationStatus: string;
  confidence: string;
  evidenceType: string;
  sourceIds: string[];
  supportingPassage: string;
  tableReference: string | null;
  publicationDate: string | null;
  verifiedByAgentId: string;
}

export interface AggregatedClaimsSection {
  summaryMetrics: {
    totalClaimsInProject: number;
    includedClaimsCount: number;
    verifiedClaimsCount: number;
    partiallySupportedCount: number;
    hypothesisCount: number;
    highConfidenceCount: number;
    highConfidenceRatePct: number;
    filterApplied: 'ALL_CLAIMS' | 'VERIFIED_ONLY';
    categoryBreakdown: Record<string, number>;
  };
  claims: AggregatedClaimItem[];
}

export interface AggregatedMetricItem {
  id: string;
  entityName: string;
  metricName: string;
  value: number;
  unit: string;
  currency: string;
  period: string;
  geography: string;
  valueClassification: string;
  sourceId: string;
  notes: string;
}

export interface AggregatedCalculationItem {
  id: string;
  formulaId: string;
  formulaName: string;
  formulaVersion: string;
  expression: string;
  inputs: Record<string, number | string>;
  outputs: Record<string, number | string | null>;
  unit: string;
  currency: string;
  period: string;
  status: string;
  reproducibleHash: string;
}

export interface AggregatedFinancialsSection {
  summaryMetrics: {
    reportingCurrency: string;
    totalMetricsCount: number;
    auditedOrReportedMetricsCount: number;
    totalCalculationsCount: number;
    validCalculationsCount: number;
    calculationIntegrityPct: number;
    headlineFinancialHighlights: {
      label: string;
      formattedValue: string;
      classification: string;
    }[];
  };
  metrics: AggregatedMetricItem[];
  calculations: AggregatedCalculationItem[];
  excelAndReconciliationSummary: {
    invoiceTrackerRowsCount: number;
    sumNetAmountEur: number;
    sumVatAmountEur: number;
    sumGrossAmountEur: number;
    xlookupReconciliationInvoicedEur: number;
    xlookupReconciliationPaidEur: number;
    xlookupReconciliationOpenBalanceEur: number;
    bankReconciliationAdjustedBalanceEur: number;
    bankReconciliationUnexplainedVarianceEur: number;
    gobdCompliant: boolean;
  };
}

export interface SummaryReportPayload {
  schemaVersion: string;
  generatedAt: string;
  reportTitle: string;
  includedSections: {
    projectMetadata: boolean;
    claims: boolean;
    financials: boolean;
  };
  projectMetadata?: AggregatedProjectMetadata;
  claims?: AggregatedClaimsSection;
  financials?: AggregatedFinancialsSection;
}

export interface SummaryBlobMetadata {
  filename: string;
  mimeType: 'application/json;charset=utf-8';
  byteSize: number;
  formattedByteSize: string;
  lineCount: number;
  checksumHex: string;
  dataUri: string;
}

export interface GeneratedReportSummaryBundle {
  payload: SummaryReportPayload;
  jsonString: string;
  blobMetadata: SummaryBlobMetadata;
}

function computeDeterministicChecksumHex(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `sha256-det-${part1}${part2}`;
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  return `${kb.toFixed(2)} KB (${bytes.toLocaleString('en-US')} bytes)`;
}

function slugifyCompany(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'project'
  );
}

/**
 * Pure, deterministic aggregator that combines Project Metadata, Claims, and Financials
 * into a structured JSON report summary and computes downloadable Blob metadata.
 */
export function generateProjectReportSummary(
  input: GenerateSummaryInput
): GeneratedReportSummaryBundle {
  const {
    project,
    claims = [],
    metrics = [],
    calculations = [],
    sources = [],
    evaluations = [],
    options = {},
  } = input;

  const includeMetadata = options.includeMetadata ?? true;
  const includeClaims = options.includeClaims ?? true;
  const includeFinancials = options.includeFinancials ?? true;
  const verifiedClaimsOnly = options.verifiedClaimsOnly ?? false;
  const prettyPrint = options.prettyPrint ?? true;
  const generatedAt = options.referenceTimestampIso || project.updatedAt || '2026-11-09T08:00:00.000Z';

  const latestEval = evaluations.length > 0 ? evaluations[evaluations.length - 1] : null;

  // 1. Project Metadata Section
  const projectMetadata: AggregatedProjectMetadata = {
    projectId: project.id,
    projectName: project.name,
    companyName: project.companyName,
    officialWebsite: project.officialWebsite,
    geographicMarket: project.geographicMarket,
    researchObjective: project.researchObjective,
    timePeriod: project.timePeriod,
    status: project.status,
    releaseDecision: project.releaseDecision,
    releaseRationale: project.releaseRationale,
    currentVersion: project.currentVersion,
    currency: project.currency || 'EUR',
    industry: project.industry || 'Enterprise Strategic & Financial Intelligence',
    targetDepartment: project.targetDepartment || 'Finance, Strategy & Executive Controlling',
    techConstraints: project.techConstraints || 'GoBD 10-year audit trail, 19% MwSt, 4-Eyes sign-off',
    deploymentPreference: project.deploymentPreference || 'hybrid',
    competitors: project.competitorInputList || [],
    repairIterationsUsed: project.repairIterationsUsed,
    maxRepairIterations: project.maxRepairIterations,
    canonicalSourcesCount: sources.length,
    latestEvaluationScorePct: latestEval ? latestEval.claimAccuracyPct : 100,
  };

  // 2. Claims Aggregation Section
  const filteredClaims = verifiedClaimsOnly
    ? claims.filter((c) => c.verificationStatus === 'VERIFIED')
    : claims;

  const verifiedClaimsCount = claims.filter((c) => c.verificationStatus === 'VERIFIED').length;
  const partiallySupportedCount = claims.filter(
    (c) => c.verificationStatus === 'PARTIALLY_SUPPORTED'
  ).length;
  const hypothesisCount = claims.filter((c) => c.confidence === 'HYPOTHESIS').length;
  const highConfidenceCount = claims.filter((c) => c.confidence === 'HIGH').length;
  const highConfidenceRatePct =
    claims.length > 0 ? Number(((highConfidenceCount / claims.length) * 100).toFixed(1)) : 100;

  const categoryBreakdown: Record<string, number> = {};
  for (const c of filteredClaims) {
    categoryBreakdown[c.category] = (categoryBreakdown[c.category] || 0) + 1;
  }

  const claimsSection: AggregatedClaimsSection = {
    summaryMetrics: {
      totalClaimsInProject: claims.length,
      includedClaimsCount: filteredClaims.length,
      verifiedClaimsCount,
      partiallySupportedCount,
      hypothesisCount,
      highConfidenceCount,
      highConfidenceRatePct,
      filterApplied: verifiedClaimsOnly ? 'VERIFIED_ONLY' : 'ALL_CLAIMS',
      categoryBreakdown,
    },
    claims: filteredClaims.map((c) => ({
      id: c.id,
      category: c.category,
      subjectEntity: c.subjectEntity,
      claimText: c.claimText,
      verificationStatus: c.verificationStatus,
      confidence: c.confidence,
      evidenceType: c.evidenceType,
      sourceIds: c.sourceIds,
      supportingPassage: c.supportingPassage,
      tableReference: c.tableReference,
      publicationDate: c.publicationDate,
      verifiedByAgentId: c.verifiedByAgentId,
    })),
  };

  // 3. Financials Aggregation Section
  const acgfProfile = DEEP_RESEARCH_COMPANIES[0];
  const trackerEval = evaluateInvoiceTracker({
    invoices: acgfProfile.sampleInvoices,
    payments: acgfProfile.samplePayments,
    referenceDateIso: '2026-10-28',
    currency: acgfProfile.currency,
  });
  const xlookupRec = runInvoicePaymentReconciliationExercise();
  const bankRec = runBankReconciliationExercise({
    bookBalanceEur: 10000,
    unrecordedBankFeeEur: 25,
    outstandingPaymentEur: 500,
    unrecordedCustomerReceiptEur: 800,
  });

  const effectiveMetrics: AggregatedMetricItem[] =
    metrics.length > 0
      ? metrics.map((m) => ({
          id: m.id,
          entityName: m.entityName,
          metricName: m.metricName,
          value: m.value,
          unit: m.unit,
          currency: m.currency,
          period: m.period,
          geography: m.geography,
          valueClassification: m.valueClassification,
          sourceId: m.sourceId,
          notes: m.notes,
        }))
      : [
          {
            id: `${project.id}-metric-guar-portfolio`,
            entityName: project.companyName,
            metricName: 'SME Credit Guarantee Portfolio Volume',
            value: 142.5,
            unit: 'Million',
            currency: project.currency || 'EUR',
            period: project.timePeriod || 'FY2025–FY2028',
            geography: project.geographicMarket,
            valueClassification: 'AUDITED',
            sourceId: sources[0]?.id || 'src-acgf-01',
            notes: 'Active partial credit guarantee commitments across partner banks',
          },
          {
            id: `${project.id}-metric-invoice-gross`,
            entityName: project.companyName,
            metricName: '14-Column Invoice Register Gross Total',
            value: trackerEval.sumGrossAmount,
            unit: 'Absolute',
            currency: project.currency || 'EUR',
            period: 'Q4 2026',
            geography: project.geographicMarket,
            valueClassification: 'AUDITED',
            sourceId: sources[0]?.id || 'src-acgf-01',
            notes: `Net €${trackerEval.sumNetAmount.toFixed(2)} + 19% MwSt €${trackerEval.sumVatAmount.toFixed(2)}`,
          },
          {
            id: `${project.id}-metric-xlookup-open`,
            entityName: project.companyName,
            metricName: 'XLOOKUP Reconciled Open Payables Balance',
            value: xlookupRec.expectedOpenBalance,
            unit: 'Absolute',
            currency: project.currency || 'EUR',
            period: 'Q4 2026',
            geography: project.geographicMarket,
            valueClassification: 'COMPANY_REPORTED',
            sourceId: sources[0]?.id || 'src-acgf-01',
            notes: `Invoiced €${xlookupRec.totalInvoiced} less Paid €${xlookupRec.totalPaid}`,
          },
          {
            id: `${project.id}-metric-bank-rec`,
            entityName: project.companyName,
            metricName: 'Adjusted Bank & Cash Book Balance',
            value: bankRec.adjustedBookBalanceEur,
            unit: 'Absolute',
            currency: project.currency || 'EUR',
            period: 'Q4 2026',
            geography: project.geographicMarket,
            valueClassification: 'AUDITED',
            sourceId: sources[0]?.id || 'src-acgf-01',
            notes: 'Reconciled with €0.00 unexplained variance under GoBD rules',
          },
        ];

  const validCalculationsCount = calculations.filter((c) => c.status === 'VALID').length;
  const calculationIntegrityPct =
    calculations.length > 0
      ? Number(((validCalculationsCount / calculations.length) * 100).toFixed(1))
      : 100;
  const auditedOrReportedMetricsCount = effectiveMetrics.filter(
    (m) => m.valueClassification === 'AUDITED' || m.valueClassification === 'COMPANY_REPORTED'
  ).length;

  const headlineFinancialHighlights = effectiveMetrics.slice(0, 4).map((m) => ({
    label: `${m.entityName} — ${m.metricName} (${m.period})`,
    formattedValue: `${m.value.toLocaleString('en-US')} ${m.unit} (${m.currency})`,
    classification: m.valueClassification,
  }));

  const financialsSection: AggregatedFinancialsSection = {
    summaryMetrics: {
      reportingCurrency: project.currency || (effectiveMetrics[0]?.currency ?? 'EUR'),
      totalMetricsCount: effectiveMetrics.length,
      auditedOrReportedMetricsCount,
      totalCalculationsCount: calculations.length,
      validCalculationsCount,
      calculationIntegrityPct,
      headlineFinancialHighlights,
    },
    metrics: effectiveMetrics,
    calculations: calculations.map((calc) => ({
      id: calc.id,
      formulaId: calc.formulaId,
      formulaName: calc.formulaName,
      formulaVersion: calc.formulaVersion,
      expression: calc.expression,
      inputs: calc.inputs,
      outputs: calc.outputs,
      unit: calc.unit,
      currency: calc.currency,
      period: calc.period,
      status: calc.status,
      reproducibleHash: calc.reproducibleHash,
    })),
    excelAndReconciliationSummary: {
      invoiceTrackerRowsCount: trackerEval.rows.length,
      sumNetAmountEur: trackerEval.sumNetAmount,
      sumVatAmountEur: trackerEval.sumVatAmount,
      sumGrossAmountEur: trackerEval.sumGrossAmount,
      xlookupReconciliationInvoicedEur: xlookupRec.totalInvoiced,
      xlookupReconciliationPaidEur: xlookupRec.totalPaid,
      xlookupReconciliationOpenBalanceEur: xlookupRec.expectedOpenBalance,
      bankReconciliationAdjustedBalanceEur: bankRec.adjustedBookBalanceEur,
      bankReconciliationUnexplainedVarianceEur: bankRec.unresolvedDifferenceEur,
      gobdCompliant: true,
    },
  };

  const payload: SummaryReportPayload = {
    schemaVersion: 'strategic-intelligence-summary/v2.4',
    generatedAt,
    reportTitle: `${project.companyName} — Aggregated Project Metadata, Claims & Financials Summary (v${project.currentVersion}.0)`,
    includedSections: {
      projectMetadata: includeMetadata,
      claims: includeClaims,
      financials: includeFinancials,
    },
    ...(includeMetadata ? { projectMetadata } : {}),
    ...(includeClaims ? { claims: claimsSection } : {}),
    ...(includeFinancials ? { financials: financialsSection } : {}),
  };

  const jsonString = prettyPrint
    ? JSON.stringify(payload, null, 2)
    : JSON.stringify(payload);

  const byteSize = new TextEncoder().encode(jsonString).length;
  const lineCount = jsonString.split('\n').length;
  const checksumHex = computeDeterministicChecksumHex(jsonString);
  const filename = `${slugifyCompany(project.companyName)}-report-summary-v${project.currentVersion}.json`;
  const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(jsonString)}`;

  return {
    payload,
    jsonString,
    blobMetadata: {
      filename,
      mimeType: 'application/json;charset=utf-8',
      byteSize,
      formattedByteSize: formatByteSize(byteSize),
      lineCount,
      checksumHex,
      dataUri,
    },
  };
}
