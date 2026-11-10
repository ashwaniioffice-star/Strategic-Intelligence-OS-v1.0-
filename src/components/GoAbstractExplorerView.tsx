import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Landmark,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Table,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ExecutiveCSuiteInputs,
  ExecutiveRoleId,
} from '../lib/goAbstractIntelligence';
import {
  clearPersistedCSuiteState,
  generateFinanceAndStrategyMarkdown,
  loadPersistedCSuiteState,
  parseFinanceAndStrategyMarkdown,
  savePersistedCSuiteState,
  UNIVERSAL_REPO_PRESETS,
  UniversalRepoStrategyBundle,
} from '../lib/universalRepoStrategyEngine';
import {
  ACGF_STUDY_PLAN_DAYS,
  buildCompanyDeepResearchProfile,
  buildInvoicePivotTable,
  DEEP_RESEARCH_COMPANIES,
  DeepResearchCompanyProfile,
  evaluateBudgetVarianceTable,
  evaluateInvoiceTracker,
  EXCEL_FINANCE_PDF_ASSET_PATH,
  EXCEL_INTERVIEW_QA,
  FINAL_INTERVIEW_CHECKLIST,
  GERMAN_FINANCE_VOCABULARY,
  RawInvoiceInput,
  runBankReconciliationExercise,
  runInvoicePaymentReconciliationExercise,
} from '../lib/excelFinanceEngine';
import { ProjectBundleData } from './DashboardView';

type StudioTabId =
  | 'COMPANY_DEEP_RESEARCH'
  | 'EXCEL_INVOICE_TRACKER'
  | 'RECONCILIATION_AND_PIVOT'
  | 'ACGF_STUDY_AND_PDF'
  | 'BIG_CALCULATOR'
  | 'MARKDOWN_FINANCE_STRATEGY';

interface GoAbstractExplorerViewProps {
  activeProjectId?: string;
  activeBundle?: ProjectBundleData | null;
  onSelectGoAbstractProject?: () => void;
  onRunCalculation?: (formulaId: string, params: Record<string, any>) => Promise<void>;
  onRunWorkflow?: (projectId: string) => Promise<void>;
  onBundleUpdated?: (bundle: ProjectBundleData) => void;
  onCreateCompanyProject?: (payload: {
    name: string;
    companyName: string;
    officialWebsite: string;
    geographicMarket: string;
    researchObjective: string;
    timePeriod: string;
    competitors: string;
    budgetLimitUsd: number;
    industry?: string;
    currency?: string;
  }) => Promise<void>;
}

export const GoAbstractExplorerView: React.FC<GoAbstractExplorerViewProps> = ({
  activeProjectId = 'proj-demo-goabstract',
  activeBundle,
  onRunWorkflow,
  onBundleUpdated,
  onCreateCompanyProject,
}) => {
  const [activeSection, setActiveSection] = useState<StudioTabId>('COMPANY_DEEP_RESEARCH');
  const [activeRole, setActiveRole] = useState<ExecutiveRoleId>('CEO');

  // 1. Company Deep Research State
  const [selectedCompanyProfile, setSelectedCompanyProfile] = useState<DeepResearchCompanyProfile>(
    () => DEEP_RESEARCH_COMPANIES[0]
  );
  const [searchCompanyQuery, setSearchCompanyQuery] = useState<string>('');
  const [searchIndustry, setSearchIndustry] = useState<string>(
    'SME Credit Guarantees, Banking & Financial Administration'
  );
  const [searchHeadquarters, setSearchHeadquarters] = useState<string>('Cologne / Frankfurt, Germany');
  const [searchCurrency, setSearchCurrency] = useState<'EUR' | 'USD' | 'GBP' | 'CHF'>('EUR');

  // 2. 14-Column Invoice Tracker State (initialized from selected company profile)
  const [invoices, setInvoices] = useState<RawInvoiceInput[]>(
    () => DEEP_RESEARCH_COMPANIES[0].sampleInvoices
  );
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<
    'ALL' | 'Open' | 'Overdue' | 'Paid' | 'MISSING_CODING' | 'DUPLICATES' | 'HIGH_VALUE'
  >('ALL');
  const [supplierFilter, setSupplierFilter] = useState<string>('ALL');
  const [projectFilter, setProjectFilter] = useState<string>('ALL');
  const [selectedFormulaInspect, setSelectedFormulaInspect] = useState<string>(
    '=IF(K2<>"","Paid",IF(D2<TODAY(),"Overdue","Open"))'
  );

  // Add New Invoice Form State
  const [newInvNumber, setNewInvNumber] = useState<string>('INV007');
  const [newInvSupplier, setNewInvSupplier] = useState<string>('Cologne Advisory Partners GmbH');
  const [newInvDate, setNewInvDate] = useState<string>('2026-10-20');
  const [newInvDueDate, setNewInvDueDate] = useState<string>('2026-11-10');
  const [newInvNet, setNewInvNet] = useState<number>(850);
  const [newInvVatRate, setNewInvVatRate] = useState<number>(0.19);
  const [newInvProjectCode, setNewInvProjectCode] = useState<string>('PROJECT-001');
  const [newInvCostCentre, setNewInvCostCentre] = useState<string>('CC-GUAR-10');

  // 3. Pivot Table & Bank Reconciliation State
  const [pivotGroupBy, setPivotGroupBy] = useState<'SUPPLIER' | 'PROJECT_CODE' | 'COST_CENTRE'>(
    'SUPPLIER'
  );
  const [bookBalanceInput, setBookBalanceInput] = useState<number>(10000);
  const [bankFeeInput, setBankFeeInput] = useState<number>(25);
  const [outstandingPaymentInput, setOutstandingPaymentInput] = useState<number>(500);
  const [customerReceiptInput, setCustomerReceiptInput] = useState<number>(800);

  // 4. Study Plan & Checklist Progress
  const [checkedChecklistItems, setCheckedChecklistItems] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: true,
    3: true,
  });

  // 5. Persistent C-Suite Calculator State
  const [strategyBundle, setStrategyBundle] = useState<UniversalRepoStrategyBundle>(() => {
    const initialProfile = UNIVERSAL_REPO_PRESETS[0];
    const persisted = loadPersistedCSuiteState(
      activeProjectId,
      initialProfile.csuiteDefaultInputs
    );
    const initialMd = generateFinanceAndStrategyMarkdown(
      initialProfile,
      persisted.record.csuiteInputs
    );
    return parseFinanceAndStrategyMarkdown(initialMd);
  });

  const [markdownDraft, setMarkdownDraft] = useState<string>(strategyBundle.markdownContent);
  const [csuiteInputs, setCsuiteInputs] = useState<ExecutiveCSuiteInputs>(
    strategyBundle.csuiteInputs
  );
  const [persistedRevision, setPersistedRevision] = useState<number>(() => {
    const p = loadPersistedCSuiteState(
      activeProjectId,
      UNIVERSAL_REPO_PRESETS[0].csuiteDefaultInputs
    );
    return p.record.revisionNumber;
  });
  const [isPersistedActive, setIsPersistedActive] = useState<boolean>(() => {
    return loadPersistedCSuiteState(
      activeProjectId,
      UNIVERSAL_REPO_PRESETS[0].csuiteDefaultInputs
    ).isPersisted;
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    const localPersisted = loadPersistedCSuiteState(
      activeProjectId,
      strategyBundle.csuiteInputs
    );
    if (localPersisted.isPersisted) {
      const mergedMd = generateFinanceAndStrategyMarkdown(
        strategyBundle.profile,
        localPersisted.record.csuiteInputs
      );
      const mergedBundle = parseFinanceAndStrategyMarkdown(mergedMd);
      setStrategyBundle(mergedBundle);
      setMarkdownDraft(mergedBundle.markdownContent);
      setCsuiteInputs(mergedBundle.csuiteInputs);
      setPersistedRevision(localPersisted.record.revisionNumber);
      setIsPersistedActive(true);
    }
  }, [activeProjectId]);

  // Evaluated 14-Column Invoice Tracker
  const trackerSummary = useMemo(
    () =>
      evaluateInvoiceTracker({
        invoices,
        payments: selectedCompanyProfile.samplePayments,
        referenceDateIso: '2026-10-28',
        currency: selectedCompanyProfile.currency,
      }),
    [invoices, selectedCompanyProfile]
  );

  const filteredInvoiceRows = useMemo(() => {
    return trackerSummary.rows.filter((r) => {
      if (invoiceStatusFilter === 'Open' && r.colJ_status !== 'Open') return false;
      if (invoiceStatusFilter === 'Overdue' && r.colJ_status !== 'Overdue') return false;
      if (invoiceStatusFilter === 'Paid' && r.colJ_status !== 'Paid') return false;
      if (
        invoiceStatusFilter === 'MISSING_CODING' &&
        r.codingStatusLabel !== 'Missing coding'
      )
        return false;
      if (
        invoiceStatusFilter === 'DUPLICATES' &&
        r.duplicateCheckLabel !== 'Possible duplicate'
      )
        return false;
      if (
        invoiceStatusFilter === 'HIGH_VALUE' &&
        r.reviewThresholdLabel !== 'Requires review'
      )
        return false;
      if (supplierFilter !== 'ALL' && r.colB_supplier !== supplierFilter) return false;
      if (projectFilter !== 'ALL' && r.colH_projectCode !== projectFilter) return false;
      return true;
    });
  }, [trackerSummary.rows, invoiceStatusFilter, supplierFilter, projectFilter]);

  const pivotSummary = useMemo(
    () => buildInvoicePivotTable(trackerSummary.rows, pivotGroupBy),
    [trackerSummary.rows, pivotGroupBy]
  );

  const section12Reconciliation = useMemo(
    () => runInvoicePaymentReconciliationExercise(),
    []
  );

  const bankReconciliation = useMemo(
    () =>
      runBankReconciliationExercise({
        bookBalanceEur: bookBalanceInput,
        unrecordedBankFeeEur: bankFeeInput,
        outstandingPaymentEur: outstandingPaymentInput,
        unrecordedCustomerReceiptEur: customerReceiptInput,
      }),
    [bookBalanceInput, bankFeeInput, outstandingPaymentInput, customerReceiptInput]
  );

  const budgetVarianceRows = useMemo(
    () =>
      evaluateBudgetVarianceTable(
        selectedCompanyProfile.projectCodesCatalog.map((p) => ({
          category: `${p.code} · ${p.name} (${p.costCentre})`,
          itemType: 'COST' as const,
          budgetEur: p.budgetEur,
          actualEur: p.actualEur,
        }))
      ),
    [selectedCompanyProfile]
  );

  const handleSelectPrebuiltCompany = (comp: DeepResearchCompanyProfile) => {
    setSelectedCompanyProfile(comp);
    setInvoices(comp.sampleInvoices);
    setSupplierFilter('ALL');
    setProjectFilter('ALL');
    setStatusBanner(
      `Loaded deep research dossier & 14-column Excel invoice register for ${comp.companyName}.`
    );
  };

  const handleRunCustomCompanySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCompanyQuery.trim()) return;
    const built = buildCompanyDeepResearchProfile({
      companyQuery: searchCompanyQuery,
      industry: searchIndustry,
      headquarters: searchHeadquarters,
      currency: searchCurrency,
    });
    setSelectedCompanyProfile(built);
    setInvoices(built.sampleInvoices);
    setSupplierFilter('ALL');
    setProjectFilter('ALL');
    setStatusBanner(
      `Generated Deep Research Dossier, Project Codes & 14-Column Invoice Register for "${built.companyName}".`
    );
  };

  const handleCleanDirtyInvoices = () => {
    // Clean extra spaces and standardize casing on suppliers and invoice numbers, and remove exact duplicate test row
    const seen = new Set<string>();
    const cleaned: RawInvoiceInput[] = [];
    for (const inv of invoices) {
      const cleanSupplier = inv.supplier
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      const cleanInvNo = inv.invoiceNumber.trim().toUpperCase();
      const key = `${cleanSupplier.toUpperCase()}|${cleanInvNo}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cleaned.push({
        ...inv,
        supplier: cleanSupplier,
        invoiceNumber: cleanInvNo,
        projectCode: inv.projectCode.trim() || 'PROJECT-001',
        approved: true,
      });
    }
    setInvoices(cleaned);
    setStatusBanner(
      'Executed TRIM(), UPPER(), duplicate resolution, and project-code completion across invoice rows.'
    );
  };

  const handleAddInvoiceRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvNumber.trim() || !newInvSupplier.trim()) return;
    const newRow: RawInvoiceInput = {
      id: `inv-custom-${Date.now()}`,
      invoiceNumber: newInvNumber.trim().toUpperCase(),
      supplier: newInvSupplier.trim(),
      invoiceDate: newInvDate,
      dueDate: newInvDueDate,
      netAmount: Number(newInvNet) || 0,
      vatRateDecimal: Number(newInvVatRate) || 0.19,
      projectCode: newInvProjectCode.trim(),
      costCentre: newInvCostCentre.trim(),
      approved: true,
      paymentDate: '',
      followUpNotes: 'Added via interactive 14-Column Invoice Tracker.',
    };
    setInvoices((prev) => [newRow, ...prev]);
    setNewInvNumber(`INV00${invoices.length + 2}`);
    setStatusBanner(`Added invoice ${newRow.invoiceNumber} (${newRow.supplier}) to tracker.`);
  };

  const handleUpdateCSuiteInput = <K extends keyof ExecutiveCSuiteInputs>(
    key: K,
    value: number
  ) => {
    const nextInputs: ExecutiveCSuiteInputs = {
      ...csuiteInputs,
      [key]: value,
    };
    setCsuiteInputs(nextInputs);

    const savedRecord = savePersistedCSuiteState({
      projectId: activeProjectId,
      csuiteInputs: nextInputs,
      companyOrProjectName: selectedCompanyProfile.companyName,
    });
    setPersistedRevision(savedRecord.revisionNumber);
    setIsPersistedActive(true);

    const regeneratedMd = generateFinanceAndStrategyMarkdown(
      strategyBundle.profile,
      nextInputs
    );
    setMarkdownDraft(regeneratedMd);
    const updatedBundle = parseFinanceAndStrategyMarkdown(regeneratedMd);
    setStrategyBundle(updatedBundle);

    fetch('/api/repo-strategy/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: activeProjectId,
        csuiteOverrides: nextInputs,
        markdownContent: regeneratedMd,
        syncToProjectId: activeProjectId,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.updatedProjectBundle && onBundleUpdated) {
          onBundleUpdated(data.updatedProjectBundle);
        }
      })
      .catch(() => {});
  };

  const handleResetCSuiteDefaults = () => {
    clearPersistedCSuiteState(activeProjectId);
    const defaults = strategyBundle.profile.csuiteDefaultInputs;
    setCsuiteInputs(defaults);
    setIsPersistedActive(false);
    setPersistedRevision(1);
    const regeneratedMd = generateFinanceAndStrategyMarkdown(
      strategyBundle.profile,
      defaults
    );
    setMarkdownDraft(regeneratedMd);
    setStrategyBundle(parseFinanceAndStrategyMarkdown(regeneratedMd));
    setStatusBanner('Reset C-Suite Calculator inputs (CEO, CFO, COO, CPO) to baseline defaults.');
  };

  const handleSaveMarkdownAndSync = async () => {
    setIsSyncing(true);
    try {
      const parsed = parseFinanceAndStrategyMarkdown(markdownDraft);
      const savedRecord = savePersistedCSuiteState({
        projectId: activeProjectId,
        csuiteInputs: parsed.csuiteInputs,
        companyOrProjectName: selectedCompanyProfile.companyName,
      });
      setPersistedRevision(savedRecord.revisionNumber);
      setIsPersistedActive(true);
      setStrategyBundle(parsed);
      setCsuiteInputs(parsed.csuiteInputs);

      const res = await fetch('/api/repo-strategy/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProjectId,
          markdownContent: markdownDraft,
          csuiteOverrides: parsed.csuiteInputs,
          syncToProjectId: activeProjectId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.updatedProjectBundle && onBundleUpdated) {
          onBundleUpdated(data.updatedProjectBundle);
        }
      }
      setStatusBanner(
        `Saved & synchronized FINANCE_AND_STRATEGY.md (Revision v${savedRecord.revisionNumber}) with the 20-Agent Calculation Engine.`
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const calc = strategyBundle.csuiteResult;
  const uniqueSuppliers = Array.from(new Set(trackerSummary.rows.map((r) => r.colB_supplier)));
  const uniqueProjects = Array.from(
    new Set(trackerSummary.rows.map((r) => r.colH_projectCode).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      {/* Top Executive Header Banner */}
      <div className="bg-slate-950 text-white border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>
                EXCEL & FINANCE ADMINISTRATION (ACGF) · DEEP COMPANY RESEARCH · C-SUITE STUDIO
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {selectedCompanyProfile.companyName}
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              {selectedCompanyProfile.executiveMissionSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={EXCEL_FINANCE_PDF_ASSET_PATH}
              target="_blank"
              rel="noreferrer"
              data-testid="open-excel-finance-pdf-link"
              className="px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>Open Attached ACGF Finance PDF (23 Pages)</span>
            </a>

            <button
              type="button"
              data-testid="sync-all-agents-btn"
              disabled={isSyncing}
              onClick={async () => {
                await handleSaveMarkdownAndSync();
                if (onRunWorkflow && activeBundle?.project.id) {
                  await onRunWorkflow(activeBundle.project.id);
                }
              }}
              className="px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {isSyncing
                  ? 'Synchronizing Research & Excel Engine...'
                  : 'Sync Research & Run 20 Agents'}
              </span>
            </button>
          </div>
        </div>

        {/* Company Quick Switcher + Live Deep Research Finder Bar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-end">
          <div className="xl:col-span-5 space-y-1.5">
            <div className="text-[11px] font-mono text-slate-400 uppercase">
              Pre-Built Deep Research Company Dossiers (1-Click Load):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DEEP_RESEARCH_COMPANIES.map((comp) => {
                const isSelected = comp.companyId === selectedCompanyProfile.companyId;
                return (
                  <button
                    key={comp.companyId}
                    type="button"
                    data-testid={`select-company-${comp.shortTickerOrCode.toLowerCase()}`}
                    onClick={() => handleSelectPrebuiltCompany(comp)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950 font-bold'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {comp.shortTickerOrCode} · {comp.companyName.split('—')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleRunCustomCompanySearch}
            className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <div className="sm:col-span-5">
              <label
                htmlFor="company-deep-research-input"
                className="block text-[11px] font-mono text-slate-400 mb-1"
              >
                Find & Research Any Company:
              </label>
              <input
                id="company-deep-research-input"
                data-testid="company-deep-research-input"
                type="text"
                value={searchCompanyQuery}
                onChange={(e) => setSearchCompanyQuery(e.target.value)}
                placeholder="e.g. Deutsche Bank SME, Allianz Trade, SAP SE..."
                className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-md text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="sm:col-span-4">
              <label
                htmlFor="company-industry-input"
                className="block text-[11px] font-mono text-slate-400 mb-1"
              >
                Sector / Focus:
              </label>
              <input
                id="company-industry-input"
                type="text"
                value={searchIndustry}
                onChange={(e) => setSearchIndustry(e.target.value)}
                placeholder="SME Credit Guarantees / FinTech"
                className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-md text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="sm:col-span-3 flex items-end">
              <button
                type="submit"
                data-testid="run-company-research-btn"
                className="w-full px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Research Company</span>
              </button>
            </div>
          </form>
        </div>

        {statusBanner && (
          <div
            role="status"
            data-testid="studio-status-banner"
            className="p-3 bg-emerald-950/70 border border-emerald-500/40 rounded-lg text-xs text-emerald-200 flex items-center justify-between"
          >
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-emerald-400 hover:text-white font-mono text-[11px] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Navigation Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(
            [
              {
                id: 'COMPANY_DEEP_RESEARCH',
                label: '1. Company Deep Research & ACGF Mission',
                icon: Building2,
              },
              {
                id: 'EXCEL_INVOICE_TRACKER',
                label: '2. 14-Col Invoice Tracker & Formulas (Cols A–N)',
                icon: Table,
              },
              {
                id: 'RECONCILIATION_AND_PIVOT',
                label: '3. XLOOKUP Reconciliation, Pivot & Bank Rec',
                icon: Landmark,
              },
              {
                id: 'ACGF_STUDY_AND_PDF',
                label: '4. 5-Day Study Plan, Q&A & PDF Notes',
                icon: BookOpen,
              },
              {
                id: 'BIG_CALCULATOR',
                label: '5. C-Suite Big Calculator (CEO · CFO · COO · CPO)',
                icon: Calculator,
              },
              {
                id: 'MARKDOWN_FINANCE_STRATEGY',
                label: '6. FINANCE_AND_STRATEGY.md',
                icon: FileText,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`studio-tab-${tab.id}`}
                onClick={() => setActiveSection(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          TAB 1: COMPANY DEEP RESEARCH & ACGF MISSION DOSSIER
         ===================================================================== */}
      {activeSection === 'COMPANY_DEEP_RESEARCH' && (
        <div data-testid="section-company-deep-research" className="space-y-6">
          {/* 4 Financial Highlights Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {selectedCompanyProfile.financialHighlights.map((hl, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5"
              >
                <div className="text-xs text-slate-500 font-medium">{hl.metricLabel}</div>
                <div className="text-lg font-bold font-mono text-slate-900 tabular-nums">
                  {hl.valueFormatted}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {hl.period} · {hl.auditNote}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Core Business Pillars & Partner Financial Institutions */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-mono text-blue-600 uppercase font-semibold">
                    INSTITUTIONAL DEEP RESEARCH PROFILE · {selectedCompanyProfile.shortTickerOrCode}
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-0.5">
                    {selectedCompanyProfile.companyName} — Business Model & Partner Ecosystem
                  </h2>
                </div>
                <span className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded font-mono text-xs">
                  HQ: {selectedCompanyProfile.headquarters}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Core Business & Financial Pillars
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                    {selectedCompanyProfile.coreBusinessPillars.map((p, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Partner Financial Institutions & Stakeholders
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                    {selectedCompanyProfile.partnerOrCustomerEcosystem.map((p, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Project Codes & Cost Centre Budget vs Actual Preview */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Active Project Codes (Col H), Cost Centres (Col I) & Budget Variance (=C2-B2)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveSection('EXCEL_INVOICE_TRACKER')}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Open 14-Column Invoice Tracker →
                  </button>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                        <th className="py-2.5 px-3">Project Code & Name</th>
                        <th className="py-2.5 px-3 text-right">Budget ({selectedCompanyProfile.currency})</th>
                        <th className="py-2.5 px-3 text-right">Actual ({selectedCompanyProfile.currency})</th>
                        <th className="py-2.5 px-3 text-right">Variance (=C2-B2)</th>
                        <th className="py-2.5 px-3">Audit Interpretation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {budgetVarianceRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-medium text-slate-900">{row.category}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {row.budgetEur.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {row.actualEur.toLocaleString()}
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums ${
                              row.varianceEur > 0 ? 'text-red-700' : 'text-emerald-700'
                            }`}
                          >
                            {row.varianceEur > 0 ? '+' : ''}
                            {row.varianceEur.toLocaleString()} ({row.variancePct > 0 ? '+' : ''}
                            {row.variancePct}%)
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                                row.interpretation === 'FAVOURABLE'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {row.interpretation}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* German Accounting, VAT & Audit Control Rules */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3">
                  <div className="text-xs font-mono text-emerald-700 font-semibold uppercase">
                    SECTION 10, 14 & 17 AUDIT RULES
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-0.5">
                    Accounting, German VAT & Document Retention Controls
                  </h2>
                </div>

                <ul className="space-y-3 text-xs text-slate-700 leading-relaxed">
                  {selectedCompanyProfile.accountingAndComplianceRules.map((rule, idx) => (
                    <li
                      key={idx}
                      className="p-2.5 bg-slate-50 border border-slate-200 rounded-md flex items-start gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="text-[11px] font-mono text-slate-500">
                  Standard Archive File Name Format (Section 14):
                </div>
                <div className="p-2 bg-slate-900 text-emerald-300 rounded font-mono text-[11px] break-all">
                  2026-10-05_Alpha_Invoice-INV001_Project-001.pdf
                </div>
                {onCreateCompanyProject && (
                  <button
                    type="button"
                    onClick={() =>
                      onCreateCompanyProject({
                        name: `${selectedCompanyProfile.companyName} — Deep Research & Finance Audit`,
                        companyName: selectedCompanyProfile.companyName,
                        officialWebsite: selectedCompanyProfile.officialWebsite,
                        geographicMarket: selectedCompanyProfile.headquarters,
                        researchObjective: selectedCompanyProfile.executiveMissionSummary,
                        timePeriod: 'FY2025–FY2028',
                        competitors: 'KfW DEG, EIF SME Guarantees, Regional Commercial Banks',
                        budgetLimitUsd: 5.0,
                        industry: selectedCompanyProfile.industry,
                        currency: selectedCompanyProfile.currency,
                      })
                    }
                    className="w-full mt-2 px-3 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-md cursor-pointer"
                  >
                    + Save Company to Main Research Registry
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: 14-COLUMN CLEAN INVOICE TRACKER & EXCEL FORMULA ENGINE (COLS A-N)
         ===================================================================== */}
      {activeSection === 'EXCEL_INVOICE_TRACKER' && (
        <div data-testid="section-excel-invoice-tracker" className="space-y-6">
          {/* Excel Formula Bar & Summary Totals (SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, SUMIFS, COUNTIFS) */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Section 1 & 4: 14-Column Clean Invoice Tracker (Columns A to N)
                </h2>
                <p className="text-xs text-slate-500">
                  Click any formula pill below to inspect how Excel calculates Net, 19% VAT, Gross, XLOOKUP Status, Days Overdue, Ageing, and Duplicate Checks.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="clean-dirty-invoices-btn"
                  onClick={handleCleanDirtyInvoices}
                  className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-md cursor-pointer"
                >
                  Run TRIM / UPPER & Resolve Duplicates
                </button>
                <button
                  type="button"
                  onClick={() => setInvoices(selectedCompanyProfile.sampleInvoices)}
                  className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer"
                >
                  Reset Sample Rows
                </button>
              </div>
            </div>

            {/* Interactive Formula Inspector Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 bg-slate-950 text-white rounded-lg font-mono text-xs">
              <span className="px-2 py-0.5 bg-emerald-500 text-slate-950 font-bold rounded">
                fx
              </span>
              <span className="text-emerald-300 break-all">{selectedFormulaInspect}</span>
              <div className="sm:ml-auto flex flex-wrap gap-1.5">
                {[
                  { label: 'Gross (4.1)', fn: '=ROUND(E2*(1+$P$1), 2)' },
                  { label: 'Status (4.4)', fn: '=IF(K2<>"","Paid",IF(D2<TODAY(),"Overdue","Open"))' },
                  { label: 'Days Overdue (4.3)', fn: '=MAX(0, TODAY()-D2)' },
                  {
                    label: 'Ageing (4.5)',
                    fn: '=IF(J2="Paid","Paid",IF(L2=0,"Current",IF(L2<=30,"1-30",IF(L2<=60,"31-60","61-90+"))))',
                  },
                  {
                    label: 'Duplicate (6.3)',
                    fn: '=IF(COUNTIFS($B:$B,B2,$A:$A,A2)>1,"Possible duplicate","Unique")',
                  },
                  {
                    label: 'Posting Gate (3.3)',
                    fn: '=IF(AND(H2<>"",I2<>"",J2="Approved"),"Ready for posting","Check details")',
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedFormulaInspect(item.fn)}
                    className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Essential Formulas & Conditional Totals Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
                <div className="font-mono text-[10px] text-slate-500">=SUM(G2:G100) Gross</div>
                <div
                  data-testid="tracker-sum-gross"
                  className="text-sm font-bold font-mono text-slate-900 mt-0.5 tabular-nums"
                >
                  {trackerSummary.currency} {trackerSummary.sumGrossAmount.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  Net: {trackerSummary.sumNetAmount.toLocaleString()} · VAT:{' '}
                  {trackerSummary.sumVatAmount.toLocaleString()}
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
                <div className="font-mono text-[10px] text-slate-500">=SUMIFS(G:G,J:J,"Open")</div>
                <div className="text-sm font-bold font-mono text-blue-700 mt-0.5 tabular-nums">
                  {trackerSummary.currency} {trackerSummary.totalOpenGross.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  COUNTIFS Open: {trackerSummary.countOpenInvoices}
                </div>
              </div>

              <div className="p-3 bg-red-50/60 border border-red-200 rounded-md">
                <div className="font-mono text-[10px] text-red-700">=SUMIFS(G:G,J:J,"Overdue")</div>
                <div className="text-sm font-bold font-mono text-red-700 mt-0.5 tabular-nums">
                  {trackerSummary.currency} {trackerSummary.totalOverdueGross.toLocaleString()}
                </div>
                <div className="text-[11px] text-red-600 font-mono">
                  COUNTIFS Overdue: {trackerSummary.countOverdueInvoices}
                </div>
              </div>

              <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-md">
                <div className="font-mono text-[10px] text-emerald-700">=SUMIFS(G:G,J:J,"Paid")</div>
                <div className="text-sm font-bold font-mono text-emerald-700 mt-0.5 tabular-nums">
                  {trackerSummary.currency} {trackerSummary.totalPaidGross.toLocaleString()}
                </div>
                <div className="text-[11px] text-emerald-600 font-mono">
                  COUNTIFS Paid: {trackerSummary.countPaidInvoices}
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
                <div className="font-mono text-[10px] text-slate-500">
                  =AVERAGE / MIN / MAX
                </div>
                <div className="text-sm font-bold font-mono text-slate-900 mt-0.5 tabular-nums">
                  Avg {trackerSummary.averageGrossAmount.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  Min {trackerSummary.minGrossAmount} · Max {trackerSummary.maxGrossAmount}
                </div>
              </div>

              <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-md">
                <div className="font-mono text-[10px] text-amber-800">
                  COUNTA / Control Flags
                </div>
                <div className="text-sm font-bold font-mono text-amber-900 mt-0.5 tabular-nums">
                  {trackerSummary.countaInvoiceRecords} Rows
                </div>
                <div className="text-[11px] text-amber-800 font-mono">
                  {trackerSummary.duplicateFlagCount} Dup · {trackerSummary.missingCodingCount} Uncoded
                </div>
              </div>
            </div>

            {/* Section 9.2 Useful Filters Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-slate-700 flex items-center gap-1 mr-1">
                  <Filter className="w-3.5 h-3.5" />
                  Section 9.2 Useful Filters:
                </span>
                {(
                  [
                    { id: 'ALL', label: `All (${trackerSummary.rows.length})` },
                    { id: 'Open', label: `Open Only (${trackerSummary.countOpenInvoices})` },
                    { id: 'Overdue', label: `Overdue Only (${trackerSummary.countOverdueInvoices})` },
                    { id: 'Paid', label: `Paid (${trackerSummary.countPaidInvoices})` },
                    {
                      id: 'MISSING_CODING',
                      label: `Missing Project Code (${trackerSummary.missingCodingCount})`,
                    },
                    {
                      id: 'DUPLICATES',
                      label: `Possible Duplicates (${trackerSummary.duplicateFlagCount})`,
                    },
                    { id: 'HIGH_VALUE', label: 'Above €1,000 Threshold' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    data-testid={`invoice-filter-${f.id.toLowerCase()}`}
                    onClick={() => setInvoiceStatusFilter(f.id)}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                      invoiceStatusFilter === f.id
                        ? 'bg-slate-900 text-white font-semibold'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter by Supplier"
                  value={supplierFilter}
                  onChange={(e) => setSupplierFilter(e.target.value)}
                  className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white font-mono"
                >
                  <option value="ALL">All Suppliers</option>
                  {uniqueSuppliers.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by Project Code"
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                  className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white font-mono"
                >
                  <option value="ALL">All Projects</option>
                  {uniqueProjects.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 14-Column Invoice Tracker Table (Columns A to N) */}
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white font-mono text-[11px]">
                    <th className="py-2.5 px-2.5">A: Inv No</th>
                    <th className="py-2.5 px-2.5">B: Supplier</th>
                    <th className="py-2.5 px-2.5">C: Inv Date</th>
                    <th className="py-2.5 px-2.5">D: Due Date</th>
                    <th className="py-2.5 px-2.5 text-right">E: Net</th>
                    <th className="py-2.5 px-2.5 text-right">F: VAT (19%)</th>
                    <th className="py-2.5 px-2.5 text-right">G: Gross</th>
                    <th className="py-2.5 px-2.5">H: Project</th>
                    <th className="py-2.5 px-2.5">I: Cost Ctr</th>
                    <th className="py-2.5 px-2.5">J: Status</th>
                    <th className="py-2.5 px-2.5">K: Paid Date</th>
                    <th className="py-2.5 px-2.5 text-right">L: Overdue</th>
                    <th className="py-2.5 px-2.5">M: Ageing</th>
                    <th className="py-2.5 px-2.5">N: Audit Controls & Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                  {filteredInvoiceRows.map((row) => {
                    const rowBg =
                      row.conditionalFormatRisk === 'RED_OVERDUE_OR_DUP'
                        ? 'bg-red-50/70'
                        : row.conditionalFormatRisk === 'ORANGE_MISSING_CODE'
                          ? 'bg-amber-50/70'
                          : row.conditionalFormatRisk === 'GREEN_PAID'
                            ? 'bg-emerald-50/30'
                            : 'bg-white';
                    return (
                      <tr key={row.id} className={`${rowBg} hover:bg-slate-50 transition-colors`}>
                        <td className="py-2.5 px-2.5 font-bold text-slate-900">
                          {row.colA_invoiceNumber}
                        </td>
                        <td className="py-2.5 px-2.5 font-sans font-medium text-slate-900">
                          {row.colB_supplier}
                        </td>
                        <td className="py-2.5 px-2.5 text-slate-600 tabular-nums">
                          {row.colC_invoiceDate}
                        </td>
                        <td className="py-2.5 px-2.5 text-slate-600 tabular-nums">
                          {row.colD_dueDate}
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums">
                          {row.colE_netAmount.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-slate-600 tabular-nums">
                          {row.colF_vatAmount.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-bold text-slate-900 tabular-nums">
                          {row.colG_grossAmount.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2.5">
                          {row.colH_projectCode ? (
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded">
                              {row.colH_projectCode}
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded font-semibold">
                              MISSING CODE
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 text-slate-700">{row.colI_costCentre}</td>
                        <td className="py-2.5 px-2.5">
                          <span
                            className={`px-1.5 py-0.5 rounded font-semibold ${
                              row.colJ_status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-900'
                                : row.colJ_status === 'Overdue'
                                  ? 'bg-red-100 text-red-900'
                                  : 'bg-blue-100 text-blue-900'
                            }`}
                          >
                            {row.colJ_status}
                          </span>
                        </td>
                        <td className="py-2.5 px-2.5 text-slate-600 tabular-nums">
                          {row.colK_paymentDate || 'Not paid'}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-bold tabular-nums">
                          {row.colL_daysOverdue > 0 ? `${row.colL_daysOverdue}d` : '0d'}
                        </td>
                        <td className="py-2.5 px-2.5">
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded">
                            {row.colM_ageingCategory}
                          </span>
                        </td>
                        <td className="py-2.5 px-2.5 font-sans text-xs space-y-1">
                          <div className="flex flex-wrap items-center gap-1">
                            {row.duplicateCheckLabel === 'Possible duplicate' && (
                              <span className="px-1.5 py-0.5 bg-red-600 text-white rounded font-mono text-[10px] font-bold">
                                POSSIBLE DUPLICATE
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded font-mono text-[10px]">
                              {row.postingReadinessLabel}
                            </span>
                            {row.reviewThresholdLabel === 'Requires review' && (
                              <span className="px-1.5 py-0.5 bg-purple-100 text-purple-900 rounded font-mono text-[10px]">
                                &gt;€1,000 Review
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-600">{row.colN_followUpNotes}</div>
                          <div className="font-mono text-[10px] text-slate-400">
                            File: {row.standardizedFileName}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Add Sample Invoice Row Form */}
            <form
              onSubmit={handleAddInvoiceRow}
              className="p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Col A: Invoice No
                </label>
                <input
                  type="text"
                  value={newInvNumber}
                  onChange={(e) => setNewInvNumber(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Col B: Supplier Name
                </label>
                <input
                  type="text"
                  value={newInvSupplier}
                  onChange={(e) => setNewInvSupplier(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Col D: Due Date
                </label>
                <input
                  type="date"
                  value={newInvDueDate}
                  onChange={(e) => setNewInvDueDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Col E: Net Amount (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newInvNet}
                  onChange={(e) => setNewInvNet(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Col H: Project Code
                </label>
                <input
                  type="text"
                  value={newInvProjectCode}
                  onChange={(e) => setNewInvProjectCode(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono"
                />
              </div>
              <div>
                <button
                  type="submit"
                  data-testid="add-invoice-row-btn"
                  className="w-full px-3 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Invoice Row</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: XLOOKUP RECONCILIATION, PIVOT TABLES & BANK RECONCILIATION
         ===================================================================== */}
      {activeSection === 'RECONCILIATION_AND_PIVOT' && (
        <div data-testid="section-reconciliation-and-pivot" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Section 12: Invoice-to-Payment XLOOKUP Reconciliation Exercise */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <div className="text-xs font-mono text-blue-600 font-semibold">
                  SECTION 7 & 12 · XLOOKUP & SUMIFS RECONCILIATION EXERCISE
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  Invoice Sheet vs. Payment Sheet Exact Lookup
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Formula: <code>=XLOOKUP(A2,Payments!A:A,Payments!B:B,"Not paid")</code> and Open Balance <code>=SUMIFS(C:C,E:E,"Open")</code>
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                      <th className="py-2 px-3">A: Invoice No</th>
                      <th className="py-2 px-3">B: Supplier</th>
                      <th className="py-2 px-3 text-right">C: Amount (€)</th>
                      <th className="py-2 px-3">D: XLOOKUP Payment Date</th>
                      <th className="py-2 px-3">E: Derived Status</th>
                      <th className="py-2 px-3 text-right">Open Balance (€)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    {section12Reconciliation.rows.map((r) => (
                      <tr key={r.invoiceNumber}>
                        <td className="py-2 px-3 font-bold text-slate-900">{r.invoiceNumber}</td>
                        <td className="py-2 px-3 font-sans text-slate-800">{r.supplier}</td>
                        <td className="py-2 px-3 text-right tabular-nums">
                          €{r.invoiceAmount.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-slate-600">{r.xlookupPaymentDate}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                              r.derivedStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {r.derivedStatus}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-slate-900 tabular-nums">
                          €{r.openBalance.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-900 text-white font-mono text-xs font-bold">
                      <td colSpan={2} className="py-2.5 px-3">
                        Expected Open Balance (=SUMIFS(C:C,E:E,&quot;Open&quot;))
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        €{section12Reconciliation.totalInvoiced.toLocaleString()}
                      </td>
                      <td colSpan={2} className="py-2.5 px-3 text-right text-emerald-300">
                        Paid: €{section12Reconciliation.totalPaid.toLocaleString()}
                      </td>
                      <td
                        data-testid="section12-open-balance"
                        className="py-2.5 px-3 text-right text-amber-300 tabular-nums"
                      >
                        €{section12Reconciliation.expectedOpenBalance.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-md text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-900">How to explain your work: </span>
                &ldquo;{section12Reconciliation.interviewExplanation}&rdquo;
              </div>
            </div>

            {/* Section 11: Interactive Pivot Table Summarizer */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-mono text-emerald-700 font-semibold">
                    SECTION 11 · PIVOT TABLE SUMMARISER
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-0.5">
                    Transaction Summary & Grand-Total Cross-Check
                  </h2>
                </div>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md text-xs">
                  {(
                    [
                      { id: 'SUPPLIER', label: 'By Supplier' },
                      { id: 'PROJECT_CODE', label: 'By Project' },
                      { id: 'COST_CENTRE', label: 'By Cost Centre' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setPivotGroupBy(g.id)}
                      className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        pivotGroupBy === g.id
                          ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                      <th className="py-2 px-3">Row Label ({pivotGroupBy})</th>
                      <th className="py-2 px-3 text-right">Open</th>
                      <th className="py-2 px-3 text-right">Overdue</th>
                      <th className="py-2 px-3 text-right">Paid</th>
                      <th className="py-2 px-3 text-right">Total Gross</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    {pivotSummary.rows.map((r) => (
                      <tr key={r.rowKey}>
                        <td className="py-2 px-3 font-sans font-medium text-slate-900">
                          {r.rowKey} ({r.invoiceCount})
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums">
                          {r.openGross.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-right text-red-700 tabular-nums">
                          {r.overdueGross.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-right text-emerald-700 tabular-nums">
                          {r.paidGross.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-slate-900 tabular-nums">
                          {r.totalGross.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-900 text-white font-mono text-xs font-bold">
                      <td className="py-2.5 px-3">Pivot Grand Total</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {pivotSummary.grandTotalOpen.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-red-300 tabular-nums">
                        {pivotSummary.grandTotalOverdue.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-300 tabular-nums">
                        {pivotSummary.grandTotalPaid.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-300 tabular-nums">
                        {pivotSummary.grandTotalGross.toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs">
                <span className="font-semibold text-emerald-900">
                  Raw-Data Grand Total Check: {pivotSummary.rawSheetGrandTotalGross.toFixed(2)}
                </span>
                <span className="font-mono font-bold text-emerald-800">
                  {pivotSummary.reconciledWithRawData
                    ? '100% RECONCILED (0 Omitted Rows)'
                    : 'VARIANCE DETECTED'}
                </span>
              </div>
            </div>
          </div>

          {/* Section 13: Interactive Bank Reconciliation Exercise & Double-Entry Accounting Entries */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-mono text-purple-700 font-semibold">
                  SECTION 13 · BANK RECONCILIATION & DOUBLE-ENTRY BOOKKEEPING (SOLL AN HABEN)
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  Book Balance vs. Bank Statement Reconciliation Schedule
                </h2>
              </div>
              <span
                data-testid="bank-rec-status-badge"
                className="px-3 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-md font-mono text-xs font-bold"
              >
                Adjusted Balance: €{bankReconciliation.adjustedBookBalanceEur.toLocaleString()} ·
                Variance: €{bankReconciliation.unresolvedDifferenceEur.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unadjusted Book Balance (€)
                </label>
                <input
                  type="number"
                  value={bookBalanceInput}
                  onChange={(e) => setBookBalanceInput(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded bg-white"
                />
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unrecorded Bank Fee (€)
                </label>
                <input
                  type="number"
                  value={bankFeeInput}
                  onChange={(e) => setBankFeeInput(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded bg-white"
                />
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Direct Customer Receipt (€)
                </label>
                <input
                  type="number"
                  value={customerReceiptInput}
                  onChange={(e) => setCustomerReceiptInput(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded bg-white"
                />
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Outstanding Payment Timing Diff (€)
                </label>
                <input
                  type="number"
                  value={outstandingPaymentInput}
                  onChange={(e) => setOutstandingPaymentInput(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  1. Timing Differences vs. Missing Accounting Entries
                </h3>
                <div className="space-y-2">
                  {bankReconciliation.itemsClassification.map((item, i) => (
                    <div
                      key={i}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{item.item}</span>
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                            item.classification === 'TIMING_DIFFERENCE'
                              ? 'bg-blue-100 text-blue-900'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {item.classification.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-slate-600">{item.actionRequired}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  2. Required Double-Entry Journal Entries (Debit / Credit)
                </h3>
                <div className="space-y-2.5">
                  {bankReconciliation.journalEntries.map((je, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-slate-950 text-white rounded-md font-mono text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-emerald-400 font-semibold">
                        <span>{je.event}</span>
                        <span>€{je.amountEur.toFixed(2)}</span>
                      </div>
                      <div className="text-white">{je.debitAccount}</div>
                      <div className="text-slate-300 pl-6">{je.creditAccount}</div>
                      <div className="text-[11px] font-sans text-slate-400 pt-1 border-t border-slate-800">
                        {je.explanation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: 5-DAY ACGF STUDY PLAN, INTERVIEW Q&A, GERMAN VOCAB & PDF
         ===================================================================== */}
      {activeSection === 'ACGF_STUDY_AND_PDF' && (
        <div data-testid="section-acgf-study-and-pdf" className="space-y-6">
          {/* 5-Day Study Plan Cards */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <div className="text-xs font-mono text-blue-600 font-semibold">
                SECTION 15 · FOUR-TO-FIVE-DAY PREPARATION PLAN FOR ACGF FINANCE & ADMINISTRATION
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                Structured Daily Study & Practical Excel Test Curriculum
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {ACGF_STUDY_PLAN_DAYS.map((d) => (
                <div
                  key={d.day}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <span className="px-2 py-0.5 bg-slate-900 text-white rounded font-mono text-[11px] font-bold">
                      {d.day}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{d.title}</h3>
                    <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                      {d.focusTopics.map((t, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-blue-600 font-bold">·</span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200 text-[11px] text-slate-700">
                    <span className="font-bold text-slate-900">Target: </span>
                    {d.practiceTarget}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Section 16 & 18: Interview Q&A Coach */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Section 16 & 18: Model Interview Answers & Beginner Message
                </h2>
                <p className="text-xs text-slate-500">
                  Verbal explanations demonstrating careful, checklist-driven accounting discipline.
                </p>
              </div>
              <div className="space-y-3">
                {EXCEL_INTERVIEW_QA.map((qa, i) => (
                  <div key={i} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                    <div className="text-xs font-bold text-slate-900">&ldquo;{qa.question}&rdquo;</div>
                    <p className="text-xs text-slate-700 leading-relaxed">&ldquo;{qa.answer}&rdquo;</p>
                  </div>
                ))}
              </div>
            </div>

            {/* German Finance Vocabulary & 16-Item Final Checklist */}
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="border-b border-slate-200 pb-3">
                  <h2 className="text-base font-bold text-slate-900">
                    German Finance & Accounting Vocabulary (Cologne HQ)
                  </h2>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                        <th className="py-2 px-3">German Term</th>
                        <th className="py-2 px-3">English Meaning</th>
                        <th className="py-2 px-3">Operational Context</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {GERMAN_FINANCE_VOCABULARY.map((v, idx) => (
                        <tr key={idx}>
                          <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                            {v.german}
                          </td>
                          <td className="py-2 px-3 font-medium text-blue-700">{v.english}</td>
                          <td className="py-2 px-3 text-slate-600">{v.context}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h2 className="text-base font-bold text-slate-900">
                    Final One-Page Readiness Checklist (16 Items)
                  </h2>
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    {Object.values(checkedChecklistItems).filter(Boolean).length} /{' '}
                    {FINAL_INTERVIEW_CHECKLIST.length} Verified
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {FINAL_INTERVIEW_CHECKLIST.map((item, idx) => (
                    <label
                      key={idx}
                      className="flex items-start gap-2.5 p-2 rounded bg-slate-50 border border-slate-200 text-xs text-slate-800 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checkedChecklistItems[idx])}
                        onChange={() =>
                          setCheckedChecklistItems((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        className="mt-0.5 rounded"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Embedded PDF Reference Document */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Attached Reference PDF: Excel and Finance Interview Notes (ACGF)
                </h2>
                <p className="text-xs text-slate-500">
                  Direct embedded viewer for <code>{EXCEL_FINANCE_PDF_ASSET_PATH}</code>
                </p>
              </div>
              <a
                href={EXCEL_FINANCE_PDF_ASSET_PATH}
                download="Excel_and_Finance_Interview_Notes_ACGF.pdf"
                className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </a>
            </div>
            <object
              data={EXCEL_FINANCE_PDF_ASSET_PATH}
              type="application/pdf"
              className="w-full h-[520px] border border-slate-200 rounded-lg bg-slate-100"
            >
              <div className="p-6 text-center text-xs text-slate-600">
                PDF preview is available at{' '}
                <a
                  href={EXCEL_FINANCE_PDF_ASSET_PATH}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  {EXCEL_FINANCE_PDF_ASSET_PATH}
                </a>
                .
              </div>
            </object>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 5: PERSISTENT C-SUITE BIG CALCULATOR (CEO · CFO · COO · CPO)
         ===================================================================== */}
      {activeSection === 'BIG_CALCULATOR' && (
        <div data-testid="section-big-calculator" className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  <span className="font-semibold text-slate-900">
                    PERSISTENT C-SUITE STRATEGY & FINANCIAL CALCULATOR
                  </span>
                  <span>·</span>
                  <span
                    data-testid="csuite-persistence-badge"
                    className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded font-semibold"
                  >
                    {isPersistedActive
                      ? `Persisted State Active (Rev v${persistedRevision})`
                      : `Baseline State (Rev v${persistedRevision})`}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1">
                  Executive Role Simulators (CEO · CFO · COO · CPO) — {selectedCompanyProfile.companyName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['CEO', 'CFO', 'COO', 'CPO'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    data-testid={`csuite-role-btn-${role}`}
                    onClick={() => setActiveRole(role)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                      activeRole === role
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {role} Simulator
                  </button>
                ))}
                <button
                  type="button"
                  data-testid="csuite-reset-btn"
                  onClick={handleResetCSuiteDefaults}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>
            </div>

            {/* 4 Executive Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs font-mono text-slate-500">CEO · 3-Year CAGR & Valuation</div>
                <div
                  data-testid="csuite-ceo-cagr"
                  className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums"
                >
                  {calc.ceo.threeYearCagrPct}% CAGR
                </div>
                <div className="text-xs font-mono text-emerald-700 mt-0.5">
                  Implied Valuation: ${calc.ceo.impliedEnterpriseValuationUsdB}B
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs font-mono text-slate-500">CFO · Gross Margin & LTV/CAC</div>
                <div
                  data-testid="csuite-cfo-margin"
                  className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums"
                >
                  {calc.cfo.grossMarginPct}% Gross Margin
                </div>
                <div className="text-xs font-mono text-blue-700 mt-0.5">
                  LTV/CAC: {calc.cfo.ltvToCacRatio}x · EBITDA: ${calc.cfo.ebitdaUsdM}M
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs font-mono text-slate-500">
                  COO · Operational Efficiency Savings
                </div>
                <div
                  data-testid="csuite-coo-savings"
                  className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums"
                >
                  ${calc.coo.annualOperationalProductivitySavingsUsdM}M / yr
                </div>
                <div className="text-xs font-mono text-emerald-700 mt-0.5">
                  {calc.coo.annualHoursSavedHandoff.toLocaleString()} Finance Hours Saved
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs font-mono text-slate-500">
                  CPO · Product & Control Adoption
                </div>
                <div
                  data-testid="csuite-cpo-expansion"
                  className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums"
                >
                  {calc.cpo.sdkAdoptionCompletenessPct}% Adoption
                </div>
                <div className="text-xs font-mono text-purple-700 mt-0.5">
                  Net Retention Lift: +{calc.cpo.predictedProductNetRetentionLiftBps} bps
                </div>
              </div>
            </div>

            {/* Role-Specific Interactive Sliders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <div className="space-y-4 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <h3 className="text-sm font-bold text-slate-900">
                  {activeRole} Strategic Input Controls (Persisted Automatically)
                </h3>

                {activeRole === 'CEO' && (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-mono mb-1">
                        <span>Starting Portfolio / ARR ($M)</span>
                        <span className="font-bold">${csuiteInputs.startingArrUsdM}M</span>
                      </div>
                      <input
                        data-testid="slider-ceo-starting-arr"
                        type="range"
                        min={10}
                        max={500}
                        value={csuiteInputs.startingArrUsdM}
                        onChange={(e) =>
                          handleUpdateCSuiteInput('startingArrUsdM', Number(e.target.value))
                        }
                        className="w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between font-mono mb-1">
                        <span>Projected 3-Year Target Volume / ARR ($M)</span>
                        <span className="font-bold">${csuiteInputs.projectedArr3YrUsdM}M</span>
                      </div>
                      <input
                        data-testid="slider-ceo-projected-arr"
                        type="range"
                        min={25}
                        max={1200}
                        value={csuiteInputs.projectedArr3YrUsdM}
                        onChange={(e) =>
                          handleUpdateCSuiteInput('projectedArr3YrUsdM', Number(e.target.value))
                        }
                        className="w-full"
                      />
                    </div>
                  </div>
                )}

                {activeRole === 'CFO' && (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-mono mb-1">
                        <span>Annual Operating Revenue ($M)</span>
                        <span className="font-bold">${csuiteInputs.annualRevenueUsdM}M</span>
                      </div>
                      <input
                        data-testid="slider-cfo-revenue"
                        type="range"
                        min={20}
                        max={600}
                        value={csuiteInputs.annualRevenueUsdM}
                        onChange={(e) =>
                          handleUpdateCSuiteInput('annualRevenueUsdM', Number(e.target.value))
                        }
                        className="w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between font-mono mb-1">
                        <span>Direct Infrastructure & Operations Cost ($M)</span>
                        <span className="font-bold">${csuiteInputs.cloudGitStorageCogsUsdM}M</span>
                      </div>
                      <input
                        data-testid="slider-cfo-cogs"
                        type="range"
                        min={2}
                        max={150}
                        value={csuiteInputs.cloudGitStorageCogsUsdM}
                        onChange={(e) =>
                          handleUpdateCSuiteInput('cloudGitStorageCogsUsdM', Number(e.target.value))
                        }
                        className="w-full"
                      />
                    </div>
                  </div>
                )}

                {activeRole === 'COO' && (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-mono mb-1">
                        <span>Automated Excel & Reconciliation Coverage (%)</span>
                        <span className="font-bold">{csuiteInputs.automatedAgentCoveragePct}%</span>
                      </div>
                      <input
                        data-testid="slider-coo-coverage"
                        type="range"
                        min={20}
                        max={100}
                        value={csuiteInputs.automatedAgentCoveragePct}
                        onChange={(e) =>
                          handleUpdateCSuiteInput(
                            'automatedAgentCoveragePct',
                            Number(e.target.value)
                          )
                        }
                        className="w-full"
                      />
                    </div>
                  </div>
                )}

                {activeRole === 'CPO' && (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-mono mb-1">
                        <span>Standardized Workflow Modules Adopted (1–25)</span>
                        <span className="font-bold">{csuiteInputs.sdkEndpointsAdoptedCount}</span>
                      </div>
                      <input
                        data-testid="slider-cpo-endpoints"
                        type="range"
                        min={1}
                        max={25}
                        value={csuiteInputs.sdkEndpointsAdoptedCount}
                        onChange={(e) =>
                          handleUpdateCSuiteInput(
                            'sdkEndpointsAdoptedCount',
                            Number(e.target.value)
                          )
                        }
                        className="w-full"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="h-[220px] p-4 bg-white border border-slate-200 rounded-lg">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={calc.ceo.yearlyTrajectory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="arrUsdM" name="Projected Volume ($M)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="somCapturedUsdM" name="SOM Captured ($M)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 6: FINANCE_AND_STRATEGY.md LIVE EDITOR
         ===================================================================== */}
      {activeSection === 'MARKDOWN_FINANCE_STRATEGY' && (
        <div data-testid="section-markdown-finance-strategy" className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                FINANCE_AND_STRATEGY.md — Live Specification & Strategy Sync
              </h2>
              <p className="text-xs text-slate-500">
                Edit financial and strategic parameters in Markdown and synchronize directly with the 20-Agent calculation engine.
              </p>
            </div>
            <button
              type="button"
              data-testid="save-markdown-sync-btn"
              onClick={handleSaveMarkdownAndSync}
              className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
            >
              Save & Sync Strategy Markdown
            </button>
          </div>
          <textarea
            aria-label="FINANCE_AND_STRATEGY.md Editor"
            rows={16}
            value={markdownDraft}
            onChange={(e) => setMarkdownDraft(e.target.value)}
            className="w-full p-4 font-mono text-xs bg-slate-950 text-emerald-300 border border-slate-800 rounded-lg focus:outline-none"
          />
        </div>
      )}
    </div>
  );
};
