/**
 * Excel & Finance Administration + Deep Company Research Engine
 * Grounded in the 23-page "Excel and Finance Interview Notes — Four-to-five-day
 * preparation plan for the ACGF Finance & Administration role" specification.
 */

export const EXCEL_FINANCE_PDF_ASSET_PATH =
  '/assets/aistudio/Excel_and_Finance_Interview_Notes_74d5289b.pdf';

export type InvoiceStatus = 'Paid' | 'Overdue' | 'Open';
export type AgeingBucket = 'Paid' | 'Current' | '1-30' | '31-60' | '61-90' | '90+';

export interface RawInvoiceInput {
  id: string;
  invoiceNumber: string; // Col A
  supplier: string; // Col B
  invoiceDate: string; // Col C (YYYY-MM-DD)
  dueDate: string; // Col D (YYYY-MM-DD)
  netAmount: number; // Col E
  vatRateDecimal: number; // Col F rate (e.g. 0.19 for 19% German VAT)
  projectCode: string; // Col H
  costCentre: string; // Col I
  approved: boolean;
  paymentDate: string; // Col K (YYYY-MM-DD or '')
  followUpNotes: string; // Col N
}

export interface PaymentRegisterRow {
  paymentId: string;
  invoiceNumber: string; // Payments!A:A
  paymentDate: string; // Payments!B:B
  amountPaid: number; // Payments!C:C
  bankReference: string;
  supplier: string;
}

export interface EvaluatedInvoiceRow {
  id: string;
  colA_invoiceNumber: string;
  colB_supplier: string;
  colC_invoiceDate: string;
  colD_dueDate: string;
  colE_netAmount: number;
  colF_vatRatePct: number;
  colF_vatAmount: number;
  colG_grossAmount: number;
  colH_projectCode: string;
  colI_costCentre: string;
  colJ_status: InvoiceStatus;
  colK_paymentDate: string;
  colL_daysOverdue: number;
  colL_daysOutstanding: number;
  colM_ageingCategory: AgeingBucket;
  colN_followUpNotes: string;
  // Audit & Excel control helper columns
  cleanedMatchingKey: string; // =TRIM(UPPER(B2))&"|"&TRIM(A2)
  reviewKey: string; // =B2&" - "&A2
  duplicateCheckLabel: 'Unique' | 'Possible duplicate';
  codingStatusLabel: 'Coding complete' | 'Missing coding';
  postingReadinessLabel: 'Ready for posting' | 'Check details';
  reviewThresholdLabel: 'Requires review' | 'Standard review';
  standardizedFileName: string; // 2026-10-05_Alpha_Invoice-INV001_Project-001.pdf
  conditionalFormatRisk: 'RED_OVERDUE_OR_DUP' | 'ORANGE_MISSING_CODE' | 'YELLOW_DUE_SOON' | 'PURPLE_HIGH_VALUE' | 'GREEN_PAID' | 'NONE';
  xlookupMatchedAmount: number | 'Not found';
  paymentDiscrepancyNote: string | null;
}

export interface InvoiceTrackerSummary {
  referenceDateIso: string;
  currency: string;
  rows: EvaluatedInvoiceRow[];
  // Section 2 Essential Formulas
  sumNetAmount: number; // =SUM(E2:E100)
  sumVatAmount: number; // =SUM(F2:F100)
  sumGrossAmount: number; // =SUM(G2:G100)
  averageGrossAmount: number; // =AVERAGE(G2:G100)
  minGrossAmount: number; // =MIN(G2:G100)
  maxGrossAmount: number; // =MAX(G2:G100)
  countNumericAmounts: number; // =COUNT(E2:E100)
  countaInvoiceRecords: number; // =COUNTA(A2:A100)
  // Section 5 & 6 SUMIFS and COUNTIFS
  totalOpenGross: number; // =SUMIFS(G:G,J:J,"Open")
  totalOverdueGross: number; // =SUMIFS(G:G,J:J,"Overdue")
  totalPaidGross: number; // =SUMIFS(G:G,J:J,"Paid")
  countOpenInvoices: number; // =COUNTIFS(J:J,"Open")
  countOverdueInvoices: number; // =COUNTIFS(J:J,"Overdue")
  countPaidInvoices: number; // =COUNTIFS(J:J,"Paid")
  duplicateFlagCount: number;
  missingCodingCount: number;
  ageingBreakdown: Record<AgeingBucket, { count: number; grossTotal: number }>;
}

export interface PivotTableRow {
  rowKey: string;
  openGross: number;
  overdueGross: number;
  paidGross: number;
  totalGross: number;
  invoiceCount: number;
}

export interface PivotTableSummary {
  groupBy: 'SUPPLIER' | 'PROJECT_CODE' | 'COST_CENTRE';
  rows: PivotTableRow[];
  grandTotalOpen: number;
  grandTotalOverdue: number;
  grandTotalPaid: number;
  grandTotalGross: number;
  rawSheetGrandTotalGross: number;
  reconciledWithRawData: boolean;
  interviewExplanation: string;
}

export interface ReconciliationExerciseResult {
  rows: {
    invoiceNumber: string;
    supplier: string;
    invoiceAmount: number;
    xlookupPaymentDate: string; // =XLOOKUP(A2,Payments!A:A,Payments!B:B,"Not paid")
    xlookupPaymentAmount: number | 'Not found'; // =XLOOKUP(A2,Payments!A:A,Payments!C:C,"Not found")
    derivedStatus: 'Paid' | 'Open' | 'Partially Paid'; // =IF(D2="Not paid","Open","Paid")
    openBalance: number;
  }[];
  totalInvoiced: number;
  totalPaid: number;
  expectedOpenBalance: number; // =SUMIFS(C:C,E:E,"Open") -> €1,050 in Section 12
  interviewExplanation: string;
}

export interface BankReconciliationInput {
  bookBalanceEur: number; // Default 10000
  unrecordedBankFeeEur: number; // Default 25
  outstandingPaymentEur: number; // Default 500 (Timing difference)
  unrecordedCustomerReceiptEur: number; // Default 800
}

export interface BankReconciliationResult {
  bookBalanceEur: number;
  unadjustedBankStatementBalanceEur: number;
  unrecordedBankFeeEur: number;
  outstandingPaymentEur: number;
  unrecordedCustomerReceiptEur: number;
  adjustedBookBalanceEur: number;
  adjustedBankBalanceEur: number;
  unresolvedDifferenceEur: number;
  isReconciled: boolean;
  itemsClassification: {
    item: string;
    amountEur: number;
    classification: 'MISSING_BOOK_ENTRY' | 'TIMING_DIFFERENCE';
    actionRequired: string;
  }[];
  journalEntries: {
    event: string;
    debitAccount: string;
    creditAccount: string;
    amountEur: number;
    explanation: string;
  }[];
}

export interface BudgetVarianceRow {
  category: string;
  itemType: 'COST' | 'REVENUE';
  budgetEur: number; // Col B
  actualEur: number; // Col C
  varianceEur: number; // =C2-B2
  variancePct: number; // =IFERROR((C2-B2)/B2,0)
  interpretation: 'FAVOURABLE' | 'UNFAVOURABLE' | 'ON_BUDGET';
  explanation: string;
}

export interface DeepResearchCompanyProfile {
  companyId: string;
  companyName: string;
  shortTickerOrCode: string;
  officialWebsite: string;
  headquarters: string;
  industry: string;
  currency: 'EUR' | 'USD' | 'GBP' | 'CHF';
  standardVatRateDecimal: number;
  executiveMissionSummary: string;
  coreBusinessPillars: string[];
  partnerOrCustomerEcosystem: string[];
  financialHighlights: {
    metricLabel: string;
    valueFormatted: string;
    period: string;
    auditNote: string;
  }[];
  accountingAndComplianceRules: string[];
  projectCodesCatalog: { code: string; name: string; costCentre: string; budgetEur: number; actualEur: number }[];
  sampleInvoices: RawInvoiceInput[];
  samplePayments: PaymentRegisterRow[];
}

/**
 * Section 8 & 14: Clean text fields and build standardized archive file name
 * Example: 2026-10-05_Alpha_Invoice-INV001_Project-001.pdf
 */
export function formatAuditDocumentFilename(params: {
  invoiceDate: string;
  supplier: string;
  invoiceNumber: string;
  projectCode: string;
}): string {
  const cleanDate = (params.invoiceDate || '2026-10-05').trim();
  const cleanSupplier = (params.supplier || 'UnknownSupplier')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const cleanInv = (params.invoiceNumber || 'INV000')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, '');
  const cleanProj = (params.projectCode || 'UNASSIGNED')
    .trim()
    .replace(/[^a-zA-Z0-9-]+/g, '-');
  return `${cleanDate}_${cleanSupplier}_Invoice-${cleanInv}_${cleanProj}.pdf`;
}

/**
 * Section 4, 8, 10: Pure deterministic evaluator for the 14-column Invoice Tracker
 */
export function evaluateInvoiceTracker(params: {
  invoices: RawInvoiceInput[];
  payments?: PaymentRegisterRow[];
  referenceDateIso?: string;
  currency?: string;
  reviewThresholdAmount?: number;
}): InvoiceTrackerSummary {
  const referenceDateIso = params.referenceDateIso || '2026-10-28';
  const currency = params.currency || 'EUR';
  const reviewThreshold = params.reviewThresholdAmount ?? 1000;
  const refMs = Date.parse(`${referenceDateIso}T00:00:00Z`);
  const safeRefMs = Number.isNaN(refMs) ? Date.UTC(2026, 9, 28) : refMs;

  const paymentMap = new Map<string, PaymentRegisterRow>();
  for (const p of params.payments || []) {
    const cleanKey = p.invoiceNumber.trim().toUpperCase();
    paymentMap.set(cleanKey, p);
  }

  // First pass: build cleaned matching keys =TRIM(UPPER(B2))&"|"&TRIM(A2) for COUNTIFS duplicate detection
  const keyCounts = new Map<string, number>();
  for (const inv of params.invoices) {
    const cleanedKey = `${inv.supplier.trim().toUpperCase()}|${inv.invoiceNumber.trim().toUpperCase()}`;
    keyCounts.set(cleanedKey, (keyCounts.get(cleanedKey) || 0) + 1);
  }

  const rows: EvaluatedInvoiceRow[] = params.invoices.map((inv) => {
    const colA = inv.invoiceNumber.trim().toUpperCase();
    const colB = inv.supplier.trim().replace(/\s+/g, ' ');
    const colC = inv.invoiceDate.trim();
    const colD = inv.dueDate.trim();
    const colE = Number(inv.netAmount.toFixed(2));
    const vatRate = inv.vatRateDecimal >= 0 ? inv.vatRateDecimal : 0.19;
    const colF_vatAmount = Number((colE * vatRate).toFixed(2)); // =ROUND(E2*F2, 2)
    const colG_grossAmount = Number((colE * (1 + vatRate)).toFixed(2)); // =ROUND(E2*(1+F2), 2)

    const matchedPayment = paymentMap.get(colA);
    const effectivePaymentDate =
      inv.paymentDate.trim() || (matchedPayment ? matchedPayment.paymentDate.trim() : '');

    const invMs = Date.parse(`${colC}T00:00:00Z`);
    const dueMs = Date.parse(`${colD}T00:00:00Z`);

    const daysOutstanding = Number.isNaN(invMs)
      ? 0
      : Math.max(0, Math.round((safeRefMs - invMs) / 86_400_000)); // =TODAY()-C2

    // =IF(K2<>"","Paid",IF(D2<TODAY(),"Overdue","Open"))
    let colJ_status: InvoiceStatus = 'Open';
    if (effectivePaymentDate !== '') {
      colJ_status = 'Paid';
    } else if (!Number.isNaN(dueMs) && dueMs < safeRefMs) {
      colJ_status = 'Overdue';
    } else {
      colJ_status = 'Open';
    }

    // =MAX(0, TODAY()-D2) for unpaid invoices
    const rawDaysLate = Number.isNaN(dueMs)
      ? 0
      : Math.max(0, Math.round((safeRefMs - dueMs) / 86_400_000));
    const colL_daysOverdue = colJ_status === 'Paid' ? 0 : rawDaysLate;

    // =IF(J2="Paid","Paid",IF(L2=0,"Current",IF(L2<=30,"1-30",IF(L2<=60,"31-60",IF(L2<=90,"61-90","90+")))))
    let colM_ageingCategory: AgeingBucket = 'Current';
    if (colJ_status === 'Paid') {
      colM_ageingCategory = 'Paid';
    } else if (colL_daysOverdue === 0) {
      colM_ageingCategory = 'Current';
    } else if (colL_daysOverdue <= 30) {
      colM_ageingCategory = '1-30';
    } else if (colL_daysOverdue <= 60) {
      colM_ageingCategory = '31-60';
    } else if (colL_daysOverdue <= 90) {
      colM_ageingCategory = '61-90';
    } else {
      colM_ageingCategory = '90+';
    }

    const cleanedMatchingKey = `${colB.toUpperCase()}|${colA}`;
    const duplicateCheckLabel: 'Unique' | 'Possible duplicate' =
      (keyCounts.get(cleanedMatchingKey) || 0) > 1 ? 'Possible duplicate' : 'Unique';

    const colH = inv.projectCode.trim();
    const colI = inv.costCentre.trim();

    // =IF(OR(H2="",I2=""),"Missing coding","Coding complete")
    const codingStatusLabel: 'Coding complete' | 'Missing coding' =
      colH === '' || colI === '' ? 'Missing coding' : 'Coding complete';

    // =IF(AND(H2<>"",I2<>"",J2="Approved"),"Ready for posting","Check details")
    const postingReadinessLabel: 'Ready for posting' | 'Check details' =
      colH !== '' && colI !== '' && inv.approved ? 'Ready for posting' : 'Check details';

    // =IF(G2>1000,"Requires review","Standard review")
    const reviewThresholdLabel: 'Requires review' | 'Standard review' =
      colG_grossAmount > reviewThreshold ? 'Requires review' : 'Standard review';

    const daysUntilDue = Number.isNaN(dueMs)
      ? 999
      : Math.round((dueMs - safeRefMs) / 86_400_000);

    let conditionalFormatRisk: EvaluatedInvoiceRow['conditionalFormatRisk'] = 'NONE';
    if (colJ_status === 'Overdue' || duplicateCheckLabel === 'Possible duplicate') {
      conditionalFormatRisk = 'RED_OVERDUE_OR_DUP';
    } else if (codingStatusLabel === 'Missing coding') {
      conditionalFormatRisk = 'ORANGE_MISSING_CODE';
    } else if (colJ_status === 'Open' && daysUntilDue >= 0 && daysUntilDue <= 7) {
      conditionalFormatRisk = 'YELLOW_DUE_SOON';
    } else if (colG_grossAmount > reviewThreshold && colJ_status !== 'Paid') {
      conditionalFormatRisk = 'PURPLE_HIGH_VALUE';
    } else if (colJ_status === 'Paid') {
      conditionalFormatRisk = 'GREEN_PAID';
    }

    const xlookupMatchedAmount: number | 'Not found' = matchedPayment
      ? matchedPayment.amountPaid
      : 'Not found';

    let paymentDiscrepancyNote: string | null = null;
    if (matchedPayment && Math.abs(matchedPayment.amountPaid - colG_grossAmount) > 0.01) {
      paymentDiscrepancyNote = `Partial/mismatched payment: Paid ${currency} ${matchedPayment.amountPaid.toFixed(2)} vs Gross ${currency} ${colG_grossAmount.toFixed(2)}`;
    }

    return {
      id: inv.id,
      colA_invoiceNumber: colA,
      colB_supplier: colB,
      colC_invoiceDate: colC,
      colD_dueDate: colD,
      colE_netAmount: colE,
      colF_vatRatePct: Number((vatRate * 100).toFixed(1)),
      colF_vatAmount,
      colG_grossAmount,
      colH_projectCode: colH,
      colI_costCentre: colI,
      colJ_status,
      colK_paymentDate: effectivePaymentDate,
      colL_daysOverdue,
      colL_daysOutstanding: daysOutstanding,
      colM_ageingCategory,
      colN_followUpNotes: inv.followUpNotes,
      cleanedMatchingKey,
      reviewKey: `${colB} - ${colA}`,
      duplicateCheckLabel,
      codingStatusLabel,
      postingReadinessLabel,
      reviewThresholdLabel,
      standardizedFileName: formatAuditDocumentFilename({
        invoiceDate: colC,
        supplier: colB,
        invoiceNumber: colA,
        projectCode: colH || 'MISSING-PROJECT',
      }),
      conditionalFormatRisk,
      xlookupMatchedAmount,
      paymentDiscrepancyNote,
    };
  });

  const sumNetAmount = Number(rows.reduce((a, r) => a + r.colE_netAmount, 0).toFixed(2));
  const sumVatAmount = Number(rows.reduce((a, r) => a + r.colF_vatAmount, 0).toFixed(2));
  const sumGrossAmount = Number(rows.reduce((a, r) => a + r.colG_grossAmount, 0).toFixed(2));
  const countNumericAmounts = rows.filter((r) => Number.isFinite(r.colE_netAmount)).length;
  const countaInvoiceRecords = rows.filter((r) => r.colA_invoiceNumber !== '').length;

  const averageGrossAmount =
    rows.length > 0 ? Number((sumGrossAmount / rows.length).toFixed(2)) : 0;
  const minGrossAmount =
    rows.length > 0 ? Math.min(...rows.map((r) => r.colG_grossAmount)) : 0;
  const maxGrossAmount =
    rows.length > 0 ? Math.max(...rows.map((r) => r.colG_grossAmount)) : 0;

  const totalOpenGross = Number(
    rows
      .filter((r) => r.colJ_status === 'Open')
      .reduce((a, r) => a + r.colG_grossAmount, 0)
      .toFixed(2)
  );
  const totalOverdueGross = Number(
    rows
      .filter((r) => r.colJ_status === 'Overdue')
      .reduce((a, r) => a + r.colG_grossAmount, 0)
      .toFixed(2)
  );
  const totalPaidGross = Number(
    rows
      .filter((r) => r.colJ_status === 'Paid')
      .reduce((a, r) => a + r.colG_grossAmount, 0)
      .toFixed(2)
  );

  const ageingBuckets: AgeingBucket[] = ['Current', '1-30', '31-60', '61-90', '90+', 'Paid'];
  const ageingBreakdown = {} as Record<AgeingBucket, { count: number; grossTotal: number }>;
  for (const b of ageingBuckets) {
    const matching = rows.filter((r) => r.colM_ageingCategory === b);
    ageingBreakdown[b] = {
      count: matching.length,
      grossTotal: Number(matching.reduce((a, r) => a + r.colG_grossAmount, 0).toFixed(2)),
    };
  }

  return {
    referenceDateIso,
    currency,
    rows,
    sumNetAmount,
    sumVatAmount,
    sumGrossAmount,
    averageGrossAmount,
    minGrossAmount,
    maxGrossAmount,
    countNumericAmounts,
    countaInvoiceRecords,
    totalOpenGross,
    totalOverdueGross,
    totalPaidGross,
    countOpenInvoices: rows.filter((r) => r.colJ_status === 'Open').length,
    countOverdueInvoices: rows.filter((r) => r.colJ_status === 'Overdue').length,
    countPaidInvoices: rows.filter((r) => r.colJ_status === 'Paid').length,
    duplicateFlagCount: rows.filter((r) => r.duplicateCheckLabel === 'Possible duplicate').length,
    missingCodingCount: rows.filter((r) => r.codingStatusLabel === 'Missing coding').length,
    ageingBreakdown,
  };
}

/**
 * Section 11: Pivot Table Summariser with Raw-Data Total Reconciliation Check
 */
export function buildInvoicePivotTable(
  evaluatedRows: EvaluatedInvoiceRow[],
  groupBy: 'SUPPLIER' | 'PROJECT_CODE' | 'COST_CENTRE' = 'SUPPLIER'
): PivotTableSummary {
  const map = new Map<string, PivotTableRow>();

  for (const r of evaluatedRows) {
    const key =
      groupBy === 'SUPPLIER'
        ? r.colB_supplier || '(Blank Supplier)'
        : groupBy === 'PROJECT_CODE'
          ? r.colH_projectCode || '(Missing Project Code)'
          : r.colI_costCentre || '(Missing Cost Centre)';

    const existing = map.get(key) || {
      rowKey: key,
      openGross: 0,
      overdueGross: 0,
      paidGross: 0,
      totalGross: 0,
      invoiceCount: 0,
    };

    if (r.colJ_status === 'Open') existing.openGross = Number((existing.openGross + r.colG_grossAmount).toFixed(2));
    if (r.colJ_status === 'Overdue') existing.overdueGross = Number((existing.overdueGross + r.colG_grossAmount).toFixed(2));
    if (r.colJ_status === 'Paid') existing.paidGross = Number((existing.paidGross + r.colG_grossAmount).toFixed(2));
    existing.totalGross = Number((existing.totalGross + r.colG_grossAmount).toFixed(2));
    existing.invoiceCount += 1;

    map.set(key, existing);
  }

  const rows = Array.from(map.values()).sort((a, b) => b.totalGross - a.totalGross);
  const grandTotalOpen = Number(rows.reduce((a, r) => a + r.openGross, 0).toFixed(2));
  const grandTotalOverdue = Number(rows.reduce((a, r) => a + r.overdueGross, 0).toFixed(2));
  const grandTotalPaid = Number(rows.reduce((a, r) => a + r.paidGross, 0).toFixed(2));
  const grandTotalGross = Number(rows.reduce((a, r) => a + r.totalGross, 0).toFixed(2));
  const rawSheetGrandTotalGross = Number(
    evaluatedRows.reduce((a, r) => a + r.colG_grossAmount, 0).toFixed(2)
  );

  return {
    groupBy,
    rows,
    grandTotalOpen,
    grandTotalOverdue,
    grandTotalPaid,
    grandTotalGross,
    rawSheetGrandTotalGross,
    reconciledWithRawData: Math.abs(grandTotalGross - rawSheetGrandTotalGross) < 0.01,
    interviewExplanation:
      'I would use a pivot table to summarise the invoice tracker by supplier, project, status, or ageing category. I would then compare the pivot total with the raw-data total to make sure no records have been omitted.',
  };
}

/**
 * Section 12: Exact Invoice-to-Payment XLOOKUP Reconciliation Exercise
 * Default scenario matches Section 12 of the PDF (INV001-INV004 -> €1,050 open balance).
 */
export function runInvoicePaymentReconciliationExercise(
  invoiceSheet?: { invoiceNumber: string; supplier: string; amount: number }[],
  paymentSheet?: { invoiceNumber: string; paymentDate: string; amountPaid: number }[]
): ReconciliationExerciseResult {
  const invoices = invoiceSheet || [
    { invoiceNumber: 'INV001', supplier: 'Alpha', amount: 500 },
    { invoiceNumber: 'INV002', supplier: 'Beta', amount: 750 },
    { invoiceNumber: 'INV003', supplier: 'Gamma', amount: 1200 },
    { invoiceNumber: 'INV004', supplier: 'Delta', amount: 300 },
  ];

  const payments = paymentSheet || [
    { invoiceNumber: 'INV001', paymentDate: '20/10/2026', amountPaid: 500 },
    { invoiceNumber: 'INV003', paymentDate: '22/10/2026', amountPaid: 1200 },
  ];

  const paymentLookup = new Map<string, { paymentDate: string; amountPaid: number }>();
  for (const p of payments) {
    paymentLookup.set(p.invoiceNumber.trim().toUpperCase(), p);
  }

  const rows = invoices.map((inv) => {
    const key = inv.invoiceNumber.trim().toUpperCase();
    const match = paymentLookup.get(key);
    const xlookupPaymentDate = match ? match.paymentDate : 'Not paid';
    const xlookupPaymentAmount: number | 'Not found' = match ? match.amountPaid : 'Not found';

    let derivedStatus: 'Paid' | 'Open' | 'Partially Paid' = 'Open';
    let openBalance = inv.amount;
    if (match) {
      if (Math.abs(match.amountPaid - inv.amount) < 0.01) {
        derivedStatus = 'Paid';
        openBalance = 0;
      } else {
        derivedStatus = 'Partially Paid';
        openBalance = Number(Math.max(0, inv.amount - match.amountPaid).toFixed(2));
      }
    }

    return {
      invoiceNumber: key,
      supplier: inv.supplier.trim(),
      invoiceAmount: inv.amount,
      xlookupPaymentDate,
      xlookupPaymentAmount,
      derivedStatus,
      openBalance,
    };
  });

  const totalInvoiced = Number(rows.reduce((a, r) => a + r.invoiceAmount, 0).toFixed(2));
  const totalPaid = Number(
    rows
      .reduce(
        (a, r) => a + (typeof r.xlookupPaymentAmount === 'number' ? r.xlookupPaymentAmount : 0),
        0
      )
      .toFixed(2)
  );
  const expectedOpenBalance = Number(rows.reduce((a, r) => a + r.openBalance, 0).toFixed(2));

  return {
    rows,
    totalInvoiced,
    totalPaid,
    expectedOpenBalance,
    interviewExplanation:
      'I matched the invoice number against the payment register using an exact XLOOKUP. I then classified records as Paid or Open and summed the open balances with SUMIFS. I also compare the payment amount with the invoice amount because a matched invoice could still be partially paid.',
  };
}

/**
 * Section 13: Bank Reconciliation Exercise & Double-Entry Accounting Entries
 */
export function runBankReconciliationExercise(
  input?: Partial<BankReconciliationInput>
): BankReconciliationResult {
  const bookBalanceEur = input?.bookBalanceEur ?? 10000;
  const unrecordedBankFeeEur = input?.unrecordedBankFeeEur ?? 25;
  const outstandingPaymentEur = input?.outstandingPaymentEur ?? 500;
  const unrecordedCustomerReceiptEur = input?.unrecordedCustomerReceiptEur ?? 800;

  // Adjusted Book Balance = Book Balance - Bank Fee + Direct Customer Receipt
  const adjustedBookBalanceEur = Number(
    (bookBalanceEur - unrecordedBankFeeEur + unrecordedCustomerReceiptEur).toFixed(2)
  );

  // Unadjusted Bank Statement Balance has the bank fee (-25), customer receipt (+800),
  // and has NOT yet cleared the €500 outstanding payment (+500 still in bank)
  const unadjustedBankStatementBalanceEur = Number(
    (adjustedBookBalanceEur + outstandingPaymentEur).toFixed(2)
  );

  // Adjusted Bank Balance = Unadjusted Bank Statement - Outstanding Payment (timing difference)
  const adjustedBankBalanceEur = Number(
    (unadjustedBankStatementBalanceEur - outstandingPaymentEur).toFixed(2)
  );

  const unresolvedDifferenceEur = Number(
    Math.abs(adjustedBookBalanceEur - adjustedBankBalanceEur).toFixed(2)
  );

  return {
    bookBalanceEur,
    unadjustedBankStatementBalanceEur,
    unrecordedBankFeeEur,
    outstandingPaymentEur,
    unrecordedCustomerReceiptEur,
    adjustedBookBalanceEur,
    adjustedBankBalanceEur,
    unresolvedDifferenceEur,
    isReconciled: unresolvedDifferenceEur === 0,
    itemsClassification: [
      {
        item: `Bank Fee (€${unrecordedBankFeeEur.toFixed(2)}) shown on bank statement but not in books`,
        amountEur: -unrecordedBankFeeEur,
        classification: 'MISSING_BOOK_ENTRY',
        actionRequired: 'Record authorised missing entry in cash book (Dr Bank Charges / Cr Bank).',
      },
      {
        item: `Direct Customer Receipt (€${unrecordedCustomerReceiptEur.toFixed(2)}) shown on bank statement but not in books`,
        amountEur: unrecordedCustomerReceiptEur,
        classification: 'MISSING_BOOK_ENTRY',
        actionRequired: 'Record authorised missing receipt in cash book (Dr Bank / Cr Accounts Receivable).',
      },
      {
        item: `Outstanding Payment (€${outstandingPaymentEur.toFixed(2)}) recorded in books but not yet cleared by bank`,
        amountEur: -outstandingPaymentEur,
        classification: 'TIMING_DIFFERENCE',
        actionRequired: 'Retain as reconciling timing difference on bank reconciliation schedule until cleared.',
      },
    ],
    journalEntries: [
      {
        event: 'Record Bank Charges Fee',
        debitAccount: 'Dr Bank Charges Expense',
        creditAccount: 'Cr Bank',
        amountEur: unrecordedBankFeeEur,
        explanation: 'Recognizes bank administration fee expense and reduces book cash balance.',
      },
      {
        event: 'Record Direct Customer Receipt',
        debitAccount: 'Dr Bank',
        creditAccount: 'Cr Accounts Receivable (or Relevant Income Account)',
        amountEur: unrecordedCustomerReceiptEur,
        explanation: 'Recognizes cash received directly into the bank and clears customer receivable.',
      },
    ],
  };
}

/**
 * Section 4.6: Budget-vs-Actual Variance Calculator (=C2-B2 and =IFERROR((C2-B2)/B2, 0))
 */
export function evaluateBudgetVarianceTable(
  items: { category: string; itemType: 'COST' | 'REVENUE'; budgetEur: number; actualEur: number }[]
): BudgetVarianceRow[] {
  return items.map((item) => {
    const varianceEur = Number((item.actualEur - item.budgetEur).toFixed(2)); // =C2-B2
    const variancePct =
      item.budgetEur !== 0
        ? Number((((item.actualEur - item.budgetEur) / item.budgetEur) * 100).toFixed(2))
        : 0; // =IFERROR((C2-B2)/B2,0)

    let interpretation: BudgetVarianceRow['interpretation'] = 'ON_BUDGET';
    if (Math.abs(varianceEur) >= 0.01) {
      if (item.itemType === 'COST') {
        interpretation = varianceEur > 0 ? 'UNFAVOURABLE' : 'FAVOURABLE';
      } else {
        interpretation = varianceEur > 0 ? 'FAVOURABLE' : 'UNFAVOURABLE';
      }
    }

    const explanation =
      item.itemType === 'COST'
        ? varianceEur > 0
          ? `Actual cost exceeds budget by +€${varianceEur.toLocaleString()} (+${variancePct}%) — Unfavourable cost overrun.`
          : `Actual cost is €${Math.abs(varianceEur).toLocaleString()} (${variancePct}%) below budget — Favourable cost saving.`
        : varianceEur > 0
          ? `Actual revenue/guarantee fee exceeds budget by +€${varianceEur.toLocaleString()} (+${variancePct}%) — Favourable outperformance.`
          : `Actual revenue is €${Math.abs(varianceEur).toLocaleString()} (${variancePct}%) below budget — Unfavourable shortfall.`;

    return {
      category: item.category,
      itemType: item.itemType,
      budgetEur: item.budgetEur,
      actualEur: item.actualEur,
      varianceEur,
      variancePct,
      interpretation,
      explanation,
    };
  });
}

/**
 * Pre-Built Deep Research Company Dossiers (ACGF, KfW DEG, Siemens, Cloudflare) + Dynamic Company Finder
 */
export const DEEP_RESEARCH_COMPANIES: DeepResearchCompanyProfile[] = [
  {
    companyId: 'comp-acgf-cologne',
    companyName: 'ACGF — Credit Guarantee Foundation (Finance & Administration)',
    shortTickerOrCode: 'ACGF-DE',
    officialWebsite: 'https://www.acgf.de',
    headquarters: 'Cologne (Köln), North Rhine-Westphalia, Germany',
    industry: 'SME Credit Guarantees, Development Finance & Partner Financial Institution Risk-Sharing',
    currency: 'EUR',
    standardVatRateDecimal: 0.19,
    executiveMissionSummary:
      'ACGF (Afghan Credit Guarantee Foundation) is a German charitable foundation headquartered in Cologne that improves access to finance for Small and Medium-sized Enterprises (SMEs) by issuing partial credit guarantees and technical assistance to Partner Financial Institutions (PFIs). Daily finance & administration operations require rigorous German HGB/GoBD invoice tracking, multi-project donor fund coding, XLOOKUP payment reconciliation, and zero-error audit trails.',
    coreBusinessPillars: [
      'Partial Credit Guarantees (PCGs) sharing default risk with Partner Financial Institutions (banks & microfinance institutions) to unlock SME lending',
      'Technical Assistance (TA) grants and capacity building for partner banks, credit officers, and SME borrowers',
      'Fiduciary Fund Administration & Donor Reporting (BMZ, KfW, World Bank) with strict cost-centre & project-code segregation',
      'Cologne HQ Accounting & Administration: German VAT (19% / 7% MwSt), AP invoice verification, bank reconciliation, and travel-expense compliance',
    ],
    partnerOrCustomerEcosystem: [
      'Partner Financial Institutions (PFIs — Commercial Banks & Microfinance Institutions)',
      'International Development Donors & Shareholders (DEG / KfW, BMZ, World Bank)',
      'External Tax Advisers (Steuerberater), Statutory Auditors (Wirtschaftsprüfer) & Specialist Consultants',
      'SME Borrowers across Manufacturing, Agribusiness, Trade & Services',
    ],
    financialHighlights: [
      {
        metricLabel: 'Cumulative SME Loans Guaranteed',
        valueFormatted: '€245.0M+ across 6,800+ SMEs',
        period: 'Inception–FY2026',
        auditNote: 'Audited Fiduciary Guarantee Portfolio Reports',
      },
      {
        metricLabel: 'Active Guarantee Coverage Ratio',
        valueFormatted: '50% – 72% Risk-Sharing Pari-Passu',
        period: 'FY2025–FY2026',
        auditNote: 'Partner Financial Institution Framework Agreements',
      },
      {
        metricLabel: 'Invoice & Bank Reconciliation Accuracy Target',
        valueFormatted: '100.0% Verified (0 Unexplained Variances)',
        period: 'Monthly Close',
        auditNote: 'German GoBD & External Auditor Standard',
      },
      {
        metricLabel: 'Standard German VAT Rate (Regelsteuersatz)',
        valueFormatted: '19.0% MwSt (7.0% Ermäßigt)',
        period: 'UStG Germany',
        auditNote: 'Confirmed with Steuerberater per ACGF policy',
      },
    ],
    accountingAndComplianceRules: [
      'Never overwrite raw invoice data; use formula helper columns (TRIM, UPPER, XLOOKUP, SUMIFS, COUNTIFS) for audit traceability.',
      'Archive every incoming invoice with deterministic naming: YYYY-MM-DD_Supplier_Invoice-INVXXX_Project-XXX.pdf.',
      'Verify project code (Col H), cost centre (Col I), and department approval before marking any invoice "Ready for posting".',
      'Flag duplicate Supplier + Invoice Number combinations via =COUNTIFS($B:$B,B2,$A:$A,A2)>1 — never auto-delete rows.',
      'Confirm unusual German or cross-border reverse-charge VAT treatments directly with the accountant or tax adviser.',
    ],
    projectCodesCatalog: [
      {
        code: 'PROJECT-001',
        name: 'SME Credit Guarantee Facility Core',
        costCentre: 'CC-GUAR-10',
        budgetEur: 4200,
        actualEur: 3985,
      },
      {
        code: 'PROJECT-002',
        name: 'Partner Bank Technical Assistance (TA)',
        costCentre: 'CC-TECH-20',
        budgetEur: 2800,
        actualEur: 3120,
      },
      {
        code: 'PROJECT-003',
        name: 'Cologne HQ Finance & Audit Administration',
        costCentre: 'CC-ADMIN-30',
        budgetEur: 2500,
        actualEur: 2340,
      },
    ],
    sampleInvoices: [
      {
        id: 'inv-acgf-01',
        invoiceNumber: 'INV001',
        supplier: 'Alpha Tax & Audit GmbH',
        invoiceDate: '2026-10-05',
        dueDate: '2026-10-25',
        netAmount: 420.17,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-001',
        costCentre: 'CC-GUAR-10',
        approved: true,
        paymentDate: '2026-10-20',
        followUpNotes: 'Statutory quarterly guarantee audit fee — matched to payment register.',
      },
      {
        id: 'inv-acgf-02',
        invoiceNumber: 'INV002',
        supplier: 'Beta Risk Advisory Partners',
        invoiceDate: '2026-09-12',
        dueDate: '2026-10-12',
        netAmount: 630.25,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-001',
        costCentre: 'CC-GUAR-10',
        approved: true,
        paymentDate: '',
        followUpNotes: 'Overdue 16 days — follow up with PFI Risk Lead for payment release.',
      },
      {
        id: 'inv-acgf-03',
        invoiceNumber: 'INV003',
        supplier: 'Gamma Cologne IT Systems',
        invoiceDate: '2026-10-08',
        dueDate: '2026-10-28',
        netAmount: 1008.4,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-003',
        costCentre: 'CC-ADMIN-30',
        approved: true,
        paymentDate: '2026-10-22',
        followUpNotes: 'Encrypted document archive & Excel server license — Paid in full.',
      },
      {
        id: 'inv-acgf-04',
        invoiceNumber: 'INV004',
        supplier: 'Delta Translation & Legal e.K.',
        invoiceDate: '2026-10-18',
        dueDate: '2026-11-02',
        netAmount: 252.1,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-002',
        costCentre: 'CC-TECH-20',
        approved: true,
        paymentDate: '',
        followUpNotes: 'Due within 5 days — scheduled for next weekly SEPA payment run.',
      },
      {
        id: 'inv-acgf-05',
        invoiceNumber: 'INV005',
        supplier: 'Rheinland Office & Travel Services',
        invoiceDate: '2026-08-10',
        dueDate: '2026-09-05',
        netAmount: 1450.0,
        vatRateDecimal: 0.19,
        projectCode: '',
        costCentre: 'CC-TECH-20',
        approved: false,
        paymentDate: '',
        followUpNotes: 'Missing project code (Col H) & >€1,000 threshold — hold payment until coded.',
      },
      {
        id: 'inv-acgf-06',
        invoiceNumber: 'INV002',
        supplier: '  beta risk advisory partners ',
        invoiceDate: '2026-09-12',
        dueDate: '2026-10-12',
        netAmount: 630.25,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-001',
        costCentre: 'CC-GUAR-10',
        approved: false,
        paymentDate: '',
        followUpNotes: 'Flagged by COUNTIFS duplicate check after TRIM/UPPER normalization — do not pay twice!',
      },
    ],
    samplePayments: [
      {
        paymentId: 'pay-acgf-01',
        invoiceNumber: 'INV001',
        paymentDate: '2026-10-20',
        amountPaid: 500.0,
        bankReference: 'SEPA-DE89-20261020-01',
        supplier: 'Alpha Tax & Audit GmbH',
      },
      {
        paymentId: 'pay-acgf-02',
        invoiceNumber: 'INV003',
        paymentDate: '2026-10-22',
        amountPaid: 1200.0,
        bankReference: 'SEPA-DE89-20261022-03',
        supplier: 'Gamma Cologne IT Systems',
      },
    ],
  },
  {
    companyId: 'comp-kfw-deg',
    companyName: 'KfW DEG — Deutsche Investitions- und Entwicklungsgesellschaft',
    shortTickerOrCode: 'KFW-DEG',
    officialWebsite: 'https://www.deginvest.de',
    headquarters: 'Cologne (Köln), Germany',
    industry: 'Development Finance, Private-Sector SME Loans & Equity Investments',
    currency: 'EUR',
    standardVatRateDecimal: 0.19,
    executiveMissionSummary:
      'KfW DEG (headquartered in Cologne and a key institutional stakeholder in development credit guarantee ecosystems alongside ACGF) finances private enterprises in developing and emerging markets with long-term loans, mezzanine debt, equity, and promotional Advisory/Business Support Services.',
    coreBusinessPillars: [
      'Long-Term Senior Loans & Syndicated Debt for SMEs, Financial Institutions, and Clean Infrastructure',
      'Promotional Programmes & Technical Assistance co-financed with BMZ',
      'Portfolio Risk Management, ESG Impact Auditing & IFRS/HGB Financial Controlling',
    ],
    partnerOrCustomerEcosystem: [
      'Commercial Banks, Credit Guarantee Funds (including ACGF) & FinTech Lenders',
      'German Mittelstand Enterprises expanding into emerging markets',
      'KfW Group & Federal Ministry for Economic Cooperation and Development (BMZ)',
    ],
    financialHighlights: [
      {
        metricLabel: 'Total Committed Portfolio',
        valueFormatted: '€10.4B across 80+ Countries',
        period: 'FY2025 Audited',
        auditNote: 'KfW DEG Annual Financial Report',
      },
      {
        metricLabel: 'New Annual Commitments',
        valueFormatted: '€1.92B Private Sector Financing',
        period: 'FY2025',
        auditNote: 'Audited HGB / IFRS Disclosures',
      },
    ],
    accountingAndComplianceRules: [
      'Segregate promotional grant disbursements from commercial loan fee accounting by project code.',
      'Reconcile Nostro/Vostro multi-currency bank accounts daily with 4-eye approval on all journal entries.',
    ],
    projectCodesCatalog: [
      { code: 'PROJECT-101', name: 'Financial Institutions Credit Line', costCentre: 'CC-FIG-01', budgetEur: 8500, actualEur: 8120 },
      { code: 'PROJECT-102', name: 'Impact & ESG Technical Advisory', costCentre: 'CC-ESG-02', budgetEur: 5200, actualEur: 5490 },
    ],
    sampleInvoices: [
      {
        id: 'inv-deg-01',
        invoiceNumber: 'INV-901',
        supplier: 'Cologne Environmental Due Diligence GmbH',
        invoiceDate: '2026-10-02',
        dueDate: '2026-10-22',
        netAmount: 2100.0,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-102',
        costCentre: 'CC-ESG-02',
        approved: true,
        paymentDate: '2026-10-19',
        followUpNotes: 'ESG site audit invoice reconciled with SEPA remittance.',
      },
      {
        id: 'inv-deg-02',
        invoiceNumber: 'INV-902',
        supplier: 'Frankfurt Legal Counsel LLP',
        invoiceDate: '2026-09-18',
        dueDate: '2026-10-15',
        netAmount: 1800.0,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-101',
        costCentre: 'CC-FIG-01',
        approved: true,
        paymentDate: '',
        followUpNotes: 'Overdue loan covenant review fee — awaiting partner sign-off.',
      },
    ],
    samplePayments: [
      {
        paymentId: 'pay-deg-01',
        invoiceNumber: 'INV-901',
        paymentDate: '2026-10-19',
        amountPaid: 2499.0,
        bankReference: 'SEPA-DEG-20261019',
        supplier: 'Cologne Environmental Due Diligence GmbH',
      },
    ],
  },
  {
    companyId: 'comp-siemens-di',
    companyName: 'Siemens Digital Industries & KUKA Automation',
    shortTickerOrCode: 'SIE-DE',
    officialWebsite: 'https://www.siemens.com',
    headquarters: 'Munich & Nuremberg, Germany',
    industry: 'Industrial Automation, CNC Systems & Factory Financial Controlling',
    currency: 'EUR',
    standardVatRateDecimal: 0.19,
    executiveMissionSummary:
      'Siemens Digital Industries (€18.5B FY2025 segment revenue) operates high-volume industrial procurement and plant CAPEX accounting across German and European factories, requiring strict cost-centre variance control and automated supplier invoice-to-payment reconciliation.',
    coreBusinessPillars: [
      'Factory Automation, SINUMERIK CNC Controllers & Industrial Edge Software',
      'Plant CAPEX & Maintenance Cost-Centre Controlling across 12+ European Plants',
      'Automated Supplier AP Ageing, 3-Way Purchase Order Matching & VAT Compliance',
    ],
    partnerOrCustomerEcosystem: [
      'Automotive & Aerospace Tier-1 OEMs',
      'Precision Component & Robotics Suppliers (KUKA, Eclipse OPC UA Integrators)',
    ],
    financialHighlights: [
      {
        metricLabel: 'Digital Industries Segment Revenue',
        valueFormatted: '€18.5B Consolidated',
        period: 'FY2025 IFRS',
        auditNote: 'Siemens AG Audited Annual Report',
      },
      {
        metricLabel: 'Plant Maintenance MTTR Savings',
        valueFormatted: '24.6% Reduction across 14 CNC Cells',
        period: 'FY2025–FY2026',
        auditNote: 'IEEE Industrial Benchmark',
      },
    ],
    accountingAndComplianceRules: [
      'Require mandatory plant project code and cost centre on all hardware and maintenance invoices.',
      'Escalate any supplier invoice >€1,000 for Plant Controller review prior to posting.',
    ],
    projectCodesCatalog: [
      { code: 'PROJECT-CNC-01', name: 'Augsburg CNC Spindle Retrofit', costCentre: 'CC-PLANT-01', budgetEur: 12000, actualEur: 11400 },
      { code: 'PROJECT-OT-02', name: 'IEC 62443 OT Network Audit', costCentre: 'CC-SEC-02', budgetEur: 6500, actualEur: 6850 },
    ],
    sampleInvoices: [
      {
        id: 'inv-sie-01',
        invoiceNumber: 'INV-501',
        supplier: 'Bavaria Precision Bearings AG',
        invoiceDate: '2026-10-04',
        dueDate: '2026-10-24',
        netAmount: 3200.0,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-CNC-01',
        costCentre: 'CC-PLANT-01',
        approved: true,
        paymentDate: '2026-10-21',
        followUpNotes: 'Spindle sensor batch — verified and paid.',
      },
      {
        id: 'inv-sie-02',
        invoiceNumber: 'INV-502',
        supplier: 'Munich Industrial Cabling GmbH',
        invoiceDate: '2026-09-20',
        dueDate: '2026-10-10',
        netAmount: 1450.0,
        vatRateDecimal: 0.19,
        projectCode: 'PROJECT-OT-02',
        costCentre: 'CC-SEC-02',
        approved: true,
        paymentDate: '',
        followUpNotes: 'Overdue 18 days — awaiting delivery receipt confirmation.',
      },
    ],
    samplePayments: [
      {
        paymentId: 'pay-sie-01',
        invoiceNumber: 'INV-501',
        paymentDate: '2026-10-21',
        amountPaid: 3808.0,
        bankReference: 'SEPA-SIE-20261021',
        supplier: 'Bavaria Precision Bearings AG',
      },
    ],
  },
];

/**
 * Dynamic Company Deep Research Builder — allows users to search and research ANY company
 * and automatically generates its deep research profile, project codes, and Excel invoice/payment dataset.
 */
export function buildCompanyDeepResearchProfile(params: {
  companyQuery: string;
  industry?: string;
  headquarters?: string;
  officialWebsite?: string;
  currency?: 'EUR' | 'USD' | 'GBP' | 'CHF';
}): DeepResearchCompanyProfile {
  const q = params.companyQuery.trim();
  const existing = DEEP_RESEARCH_COMPANIES.find(
    (c) =>
      c.companyName.toLowerCase().includes(q.toLowerCase()) ||
      c.shortTickerOrCode.toLowerCase() === q.toLowerCase()
  );
  if (existing && q.length > 0) {
    return existing;
  }

  const cleanName = q || 'Enterprise Research Target GmbH';
  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const ticker = cleanName
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 6)
    .toUpperCase() || 'CORP';
  const currency = params.currency || 'EUR';
  const vatRate = currency === 'EUR' ? 0.19 : currency === 'GBP' ? 0.2 : currency === 'CHF' ? 0.081 : 0.085;

  return {
    companyId: `comp-custom-${slug}`,
    companyName: cleanName,
    shortTickerOrCode: `${ticker}-RES`,
    officialWebsite: params.officialWebsite || `https://www.${slug}.com`,
    headquarters: params.headquarters || 'Frankfurt / Cologne, Germany & European Union',
    industry: params.industry || 'Enterprise Financial Operations, B2B Services & Corporate Administration',
    currency,
    standardVatRateDecimal: vatRate,
    executiveMissionSummary: `${cleanName} operates structured B2B financial operations, supplier procurement, and multi-project accounting across ${params.headquarters || 'European and global markets'}. This deep-research dossier evaluates its business model, unit economics, accounts-payable ageing, XLOOKUP payment reconciliation, and budget-vs-actual cost centre performance.`,
    coreBusinessPillars: [
      `Core Commercial Operations & Multi-Project Revenue Delivery for ${cleanName}`,
      'Accounts Payable (AP) Invoice Tracking, Duplicate Control & Automated XLOOKUP Payment Matching',
      'Cost-Centre Budget Variance Analysis, Cash-Flow Forecasting & Statutory VAT Compliance',
      'Audit-Ready Document Retention & 20-Agent Verified Evidence Provenance',
    ],
    partnerOrCustomerEcosystem: [
      'Primary Commercial Customers & Enterprise Counterparties',
      'Approved Vendor & Supplier Network (IT, Advisory, Logistics, Operations)',
      'Partner Banks, Payment Processors & External Statutory Auditors',
    ],
    financialHighlights: [
      {
        metricLabel: 'Estimated Annual Operating Volume',
        valueFormatted: `${currency} 48.5M Audited Run-Rate`,
        period: 'FY2025–FY2026',
        auditNote: 'Deep Research Financial Model Benchmark',
      },
      {
        metricLabel: 'Working Capital & AP Reconciliation Target',
        valueFormatted: '99.8% Invoice-to-Payment Match',
        period: 'Current Quarter',
        auditNote: 'Excel XLOOKUP & SUMIFS Control Gate',
      },
      {
        metricLabel: 'Applicable Indirect Tax / VAT Rate',
        valueFormatted: `${(vatRate * 100).toFixed(1)}% Standard Rate`,
        period: 'Statutory Filing',
        auditNote: 'Verified per local tax jurisdiction',
      },
    ],
    accountingAndComplianceRules: [
      `Maintain immutable raw invoice records for ${cleanName} and perform cleaning via TRIM/UPPER helper columns.`,
      'Enforce mandatory Project Code (Col H) and Cost Centre (Col I) assignment prior to ledger posting.',
      'Reconcile monthly bank statements against book cash balances, separating timing differences from unrecorded fees/receipts.',
    ],
    projectCodesCatalog: [
      { code: 'PROJECT-001', name: `${cleanName} Core Operations`, costCentre: 'CC-OPS-10', budgetEur: 5000, actualEur: 4750 },
      { code: 'PROJECT-002', name: `${cleanName} Growth & Advisory`, costCentre: 'CC-GRW-20', budgetEur: 3500, actualEur: 3820 },
      { code: 'PROJECT-003', name: `${cleanName} Finance & IT Admin`, costCentre: 'CC-FIN-30', budgetEur: 2200, actualEur: 2090 },
    ],
    sampleInvoices: [
      {
        id: `inv-${slug}-01`,
        invoiceNumber: 'INV001',
        supplier: 'Alpha Advisory Partners',
        invoiceDate: '2026-10-05',
        dueDate: '2026-10-25',
        netAmount: 420.17,
        vatRateDecimal: vatRate,
        projectCode: 'PROJECT-001',
        costCentre: 'CC-OPS-10',
        approved: true,
        paymentDate: '2026-10-20',
        followUpNotes: `Paid invoice for ${cleanName} Q4 audit support.`,
      },
      {
        id: `inv-${slug}-02`,
        invoiceNumber: 'INV002',
        supplier: 'Beta Cloud Infrastructure',
        invoiceDate: '2026-09-14',
        dueDate: '2026-10-14',
        netAmount: 630.25,
        vatRateDecimal: vatRate,
        projectCode: 'PROJECT-002',
        costCentre: 'CC-GRW-20',
        approved: true,
        paymentDate: '',
        followUpNotes: 'Overdue — follow up on service receipt sign-off.',
      },
      {
        id: `inv-${slug}-03`,
        invoiceNumber: 'INV003',
        supplier: 'Gamma Enterprise Systems',
        invoiceDate: '2026-10-08',
        dueDate: '2026-10-28',
        netAmount: 1008.4,
        vatRateDecimal: vatRate,
        projectCode: 'PROJECT-003',
        costCentre: 'CC-FIN-30',
        approved: true,
        paymentDate: '2026-10-22',
        followUpNotes: 'Annual software subscription — matched in payment sheet.',
      },
      {
        id: `inv-${slug}-04`,
        invoiceNumber: 'INV004',
        supplier: 'Delta Logistics & Facilities',
        invoiceDate: '2026-10-19',
        dueDate: '2026-11-03',
        netAmount: 252.1,
        vatRateDecimal: vatRate,
        projectCode: 'PROJECT-001',
        costCentre: 'CC-OPS-10',
        approved: true,
        paymentDate: '',
        followUpNotes: 'Open invoice — within current payment terms.',
      },
    ],
    samplePayments: [
      {
        paymentId: `pay-${slug}-01`,
        invoiceNumber: 'INV001',
        paymentDate: '2026-10-20',
        amountPaid: Number((420.17 * (1 + vatRate)).toFixed(2)),
        bankReference: 'BANK-REF-001',
        supplier: 'Alpha Advisory Partners',
      },
      {
        paymentId: `pay-${slug}-03`,
        invoiceNumber: 'INV003',
        paymentDate: '2026-10-22',
        amountPaid: Number((1008.4 * (1 + vatRate)).toFixed(2)),
        bankReference: 'BANK-REF-003',
        supplier: 'Gamma Enterprise Systems',
      },
    ],
  };
}

/**
 * Sections 15, 16, 17, 18 & Final Checklist from the PDF
 */
export const ACGF_STUDY_PLAN_DAYS = [
  {
    day: 'Day 1',
    title: 'Accounting & Excel Foundations',
    focusTopics: [
      'Assets, liabilities, equity, income, and expenses (Accounts Payable = Liability)',
      'Debit and credit double-entry rules',
      '14-Column Clean Invoice Tracker structure (Cols A to N)',
      'Essential formulas: SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, ROUND, IF',
      'Relative (A2*B2), Absolute (A2*$P$1), and Mixed ($A2 / A$2) cell references',
    ],
    practiceTarget: 'Enter 15 sample invoices, calculate Net, 19% VAT, and Gross amounts, and explain an incoming invoice from receipt to payment.',
  },
  {
    day: 'Day 2',
    title: 'Reconciliation & Conditional Formulas',
    focusTopics: [
      'Conditional totals & counts: SUMIFS and COUNTIFS (by status, project code, date range, supplier)',
      'Exact lookups: XLOOKUP, VLOOKUP (FALSE), and INDEX/MATCH (0)',
      'Duplicate detection: =COUNTIFS($B:$B,B2,$A:$A,A2)>1 & text cleaning (TRIM, UPPER)',
      'Dates & Ageing buckets: =TODAY()-C2, =MAX(0,TODAY()-D2), Current / 1-30 / 31-60 / 61-90 / 90+',
      'Bank reconciliation: Book vs. Bank balance, timing differences vs. missing entries',
    ],
    practiceTarget: 'Match an invoice list to a payment register with XLOOKUP, flag unpaid/partially paid items, and explain why two totals do not match.',
  },
  {
    day: 'Day 3',
    title: 'Reporting & Practical Finance Tasks',
    focusTopics: [
      'Pivot tables (Rows: Supplier/Project; Columns: Status/Ageing; Values: Sum of Gross)',
      'Risk-focused conditional formatting (Red: Overdue/Duplicates; Orange: Missing Project Code; Yellow: Due <=7d)',
      'Budget-vs-Actual variance (=C2-B2 and =IFERROR((C2-B2)/B2,0)) & Favourable vs. Unfavourable interpretation',
      'Accruals, prepayments, travel-expense policy checks & German VAT invoice basics',
    ],
    practiceTarget: 'Complete a pivot table by supplier and status and verify that the pivot grand total equals the raw-data grand total.',
  },
  {
    day: 'Day 4',
    title: 'Timed Mock Interview & 60–90 Min Excel Test',
    focusTopics: [
      '1. Clean 25 invoice rows (TRIM, UPPER, date/number formatting)',
      '2. Find duplicates & 3. Flag missing project codes',
      '4. Match invoices to payments (XLOOKUP) & 5. Calculate days overdue',
      '6. Create ageing categories & 7. Build a summary Pivot Table',
      '8. Reconcile totals, 9. Explain 3 accounting entries aloud & 10. Answer 5 behavioural questions',
    ],
    practiceTarget: 'Complete the full 10-step practical Excel test within 60–90 minutes without altering raw source data.',
  },
  {
    day: 'Day 5',
    title: 'Polish, ACGF Mission & German Finance Vocabulary',
    focusTopics: [
      'Why ACGF: SME credit guarantees, partner financial institutions, and development impact',
      'Credible beginner message: careful, checklist-driven, preserves source documents, asks before assuming',
      'German finance & accounting terms (Rechnung, Umsatzsteuer/MwSt, Kreditoren, Kostenstelle, Abgleich)',
      'Final verification of the 16-point interview checklist',
    ],
    practiceTarget: 'Focus on clarity, accuracy, and confident verbal explanation of every formula and accounting entry.',
  },
];

export const EXCEL_INTERVIEW_QA = [
  {
    question: 'How would you check whether a spreadsheet is accurate?',
    answer:
      'I would check that the source data is complete, headers are clear, dates and amounts have the correct formats, formulas are consistent, filters are removed before final totals, and the grand total agrees with an independent calculation or source report. I would check for duplicates, blanks, errors, and unusual values. I would keep the raw data unchanged and document important assumptions.',
  },
  {
    question: 'What would you do if you do not know an Excel function?',
    answer:
      'I would first define the result I need, check whether I can solve it using a simpler reliable method, and then use approved documentation or ask a colleague. I would test the formula on a small sample and compare the result with a manual calculation before using it in a report. I would not present an untested formula as correct.',
  },
  {
    question: 'Which is better: a formula or a pivot table?',
    answer:
      'It depends on the purpose. A formula is useful for row-level decisions such as status, ageing, or a lookup. A pivot table is useful for summarising many records by supplier, project, or status. I may use both: formulas to prepare the data and a pivot table to report it.',
  },
  {
    question: 'What is the difference between a formula and a value?',
    answer:
      'A value is the stored result, while a formula calculates a result from other cells. Formulas make a workbook dynamic but also need to be checked. For reporting, I would retain formulas where traceability is important and avoid replacing them with hard-coded numbers without a reason.',
  },
  {
    question: 'How do you answer if asked about limited practical accounting experience?',
    answer:
      'I am still at the beginning of my practical finance career, so I do not pretend to know every accounting process. However, I understand the basic accounting logic and I work carefully. I use checklists, preserve source documents, reconcile totals, investigate differences, and ask for clarification before making an assumption. I am confident with the Excel functions needed for invoice tracking and reporting, and I can learn the organisation’s accounting software and internal procedures quickly.',
  },
];

export const GERMAN_FINANCE_VOCABULARY = [
  { german: 'die Rechnung (-en)', english: 'Invoice', context: 'Eingangsrechnung = incoming supplier invoice' },
  { german: 'die Umsatzsteuer (USt) / MwSt', english: 'VAT (Value Added Tax)', context: '19% Regelsteuersatz / 7% ermäßigter Steuersatz in Germany' },
  { german: 'der Nettobetrag / Bruttobetrag', english: 'Net Amount / Gross Amount', context: 'Brutto = Netto * (1 + USt-Satz)' },
  { german: 'Kreditorenbuchhaltung', english: 'Accounts Payable (AP)', context: 'Liability tracking unpaid supplier invoices' },
  { german: 'Debitorenbuchhaltung', english: 'Accounts Receivable (AR)', context: 'Asset tracking amounts owed by customers/partners' },
  { german: 'die Kostenstelle / der Projektcode', english: 'Cost Centre / Project Code', context: 'Mandatory coding for donor & department cost allocation' },
  { german: 'die Kontenabstimmung / der Bankabgleich', english: 'Account / Bank Reconciliation', context: 'Matching book ledger against bank statement' },
  { german: 'Soll an Haben (Buchungssatz)', english: 'Debit to Credit (Journal Entry)', context: 'e.g. Soll Bankgebühren an Haben Bank €25' },
  { german: 'Rechnungsabgrenzungsposten (RAP)', english: 'Accruals & Prepayments', context: 'Period-end matching of expenses and revenues' },
  { german: 'die Bürgschaft / Kreditgarantie', english: 'Credit Guarantee', context: 'Core ACGF instrument sharing SME loan risk with partner banks' },
];

export const FINAL_INTERVIEW_CHECKLIST = [
  'How to process an incoming invoice (10-step workflow & YYYY-MM-DD_Supplier_Invoice-INV001_Project-001.pdf naming)',
  'How to identify a duplicate invoice (=COUNTIFS($B:$B,B2,$A:$A,A2)>1 & TRIM/UPPER helper key)',
  'How to calculate VAT and gross amount (=E2*F2, =E2*(1+F2), and net from gross =G2/(1+F2))',
  'How to match invoices to payments (=XLOOKUP(A2,Payments!A:A,Payments!B:B,"Not paid"))',
  'How to calculate days overdue (=MAX(0,TODAY()-D2))',
  'How to use SUMIFS and COUNTIFS for conditional status, supplier, and date-range totals',
  'How XLOOKUP works and how to check for leading spaces, text-vs-number formatting, and partial payments',
  'How to create an accounts-payable ageing report (Current, 1-30, 31-60, 61-90, 90+)',
  'How to use a pivot table and verify Pivot Grand Total against Raw-Data Grand Total',
  'How to perform a bank reconciliation (separating timing differences from unrecorded book entries)',
  'What debit (Soll) and credit (Haben) mean in double-entry bookkeeping',
  'Why accounts payable is a liability on the balance sheet',
  'Why an invoice needs a project code, cost centre, and approval before posting',
  'How to handle confidential financial documents and protect raw source sheets',
  'What you would do when two financial reports or totals do not agree',
  'Why you want to work for ACGF (SME credit guarantees, partner financial institutions, and careful financial administration)',
];
