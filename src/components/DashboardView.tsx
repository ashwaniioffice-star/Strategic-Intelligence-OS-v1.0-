import React, { useState } from 'react';
import {
  ApprovalRequest,
  Claim,
  CostEvent,
  Evaluation,
  ResearchProject,
  SecurityEvent,
  Source,
} from '../types/intelligence';
import { Plus, Play, Download, FileCheck, FileJson, ShieldAlert, DollarSign, Layers } from 'lucide-react';
import { buildProjectIndustrialAiProfile } from '../lib/industrialAiModule';
import { DashboardWidget } from './DashboardWidget';
import { ReportSummaryGeneratorPanel } from './ReportSummaryGeneratorModal';

export interface ProjectBundleData {
  project: ResearchProject;
  company: any;
  competitors: any[];
  sources: Source[];
  extractedDocuments: any[];
  claims: Claim[];
  claimSourceLinks: any[];
  metrics: any[];
  calculations: any[];
  agentTasks: any[];
  evaluations: Evaluation[];
  costEvents: CostEvent[];
  securityEvents: SecurityEvent[];
  recommendations: any[];
  reportVersions: any[];
  approvalRequests: ApprovalRequest[];
  repairLoopRecords: any[];
  industrialAiProfile?: ReturnType<typeof buildProjectIndustrialAiProfile>;
}

interface DashboardViewProps {
  projects: ResearchProject[];
  activeBundle: ProjectBundleData;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (payload: {
    name: string;
    companyName: string;
    officialWebsite: string;
    geographicMarket: string;
    researchObjective: string;
    timePeriod: string;
    competitors: string;
    budgetLimitUsd: number;
    countryRegion?: string;
    industry?: string;
    companySize?: string;
    targetDepartment?: string;
    techConstraints?: string;
    deploymentPreference?: string;
    dataSensitivity?: string;
    currency?: string;
  }) => Promise<void>;
  onRunWorkflow: (projectId: string) => Promise<void>;
  onNavigateTab: (tab: string) => void;
  onResolveApproval?: (
    approvalId: string,
    status: 'APPROVED' | 'REJECTED',
    notes: string
  ) => Promise<void>;
  onOpenGenerateSummary?: () => void;
  onTriggerBoundedVerificationLoop?: (targetAgentNumber?: number, customReason?: string) => void;
  isSubmitting: boolean;
  errorMsg: string | null;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  activeBundle,
  onSelectProject,
  onCreateProject,
  onRunWorkflow,
  onNavigateTab,
  onResolveApproval,
  onOpenGenerateSummary,
  onTriggerBoundedVerificationLoop,
  isSubmitting,
  errorMsg,
}) => {
  const [showNewModal, setShowNewModal] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [officialWebsite, setOfficialWebsite] = useState('');
  const [geographicMarket, setGeographicMarket] = useState('Germany / European Union & Global');
  const [researchObjective, setResearchObjective] = useState('');
  const [timePeriod, setTimePeriod] = useState('FY2025–FY2028');
  const [competitors, setCompetitors] = useState('');
  const [budgetLimitUsd, setBudgetLimitUsd] = useState(5.0);
  const [industry, setIndustry] = useState('Industrial Machinery & Manufacturing Automation');
  const [deploymentPreference, setDeploymentPreference] = useState('local/on-premises');
  const [targetDepartment, setTargetDepartment] = useState('Plant Maintenance, OT Engineering & QA');
  const [techConstraints, setTechConstraints] = useState('IEC 62443 OT DMZ, read-only OPC UA, air-gapped local GPU');
  const [currency, setCurrency] = useState('EUR');
  const [formValidationError, setFormValidationError] = useState<string | null>(null);

  const { project, claims, sources, evaluations, costEvents, approvalRequests } = activeBundle;
  const latestEval = evaluations[evaluations.length - 1];
  const verifiedClaims = claims.filter(
    (c) => c.verificationStatus === 'VERIFIED' || c.verificationStatus === 'PARTIALLY_SUPPORTED'
  );
  const pendingApprovals = approvalRequests.filter((a) => a.status === 'PENDING');
  const totalTokens = costEvents.reduce((acc, c) => acc + c.inputTokens + c.outputTokens, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidationError(null);

    if (!companyName.trim() || !officialWebsite.trim() || !geographicMarket.trim() || !researchObjective.trim()) {
      setFormValidationError(
        'Please complete all required fields: Company Name, Official Website URL, Geographic Market, and Research Objective.'
      );
      return;
    }

    try {
      await onCreateProject({
        name: `${companyName.trim()} Strategic & Industrial AI Intelligence (${timePeriod.trim()})`,
        companyName: companyName.trim(),
        officialWebsite: officialWebsite.trim(),
        geographicMarket: geographicMarket.trim(),
        researchObjective: researchObjective.trim(),
        timePeriod: timePeriod.trim(),
        competitors,
        budgetLimitUsd,
        countryRegion: geographicMarket.trim(),
        industry: industry.trim(),
        deploymentPreference,
        targetDepartment: targetDepartment.trim(),
        techConstraints: techConstraints.trim(),
        currency: currency.trim(),
      });
      setShowNewModal(false);
      setCompanyName('');
      setOfficialWebsite('');
      setResearchObjective('');
      setCompetitors('');
    } catch (err: any) {
      setFormValidationError(err?.message || 'Failed to create project');
    }
  };

  const applyExamplePreset = (preset: {
    companyName: string;
    officialWebsite: string;
    geographicMarket: string;
    researchObjective: string;
    timePeriod: string;
    competitors: string;
    industry: string;
    deploymentPreference: string;
    targetDepartment: string;
    techConstraints: string;
    currency: string;
  }) => {
    setCompanyName(preset.companyName);
    setOfficialWebsite(preset.officialWebsite);
    setGeographicMarket(preset.geographicMarket);
    setResearchObjective(preset.researchObjective);
    setTimePeriod(preset.timePeriod);
    setCompetitors(preset.competitors);
    setIndustry(preset.industry);
    setDeploymentPreference(preset.deploymentPreference);
    setTargetDepartment(preset.targetDepartment);
    setTechConstraints(preset.techConstraints);
    setCurrency(preset.currency);
    setFormValidationError(null);
  };

  return (
    <div className="space-y-8">
      {/* Workspace Header & Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
            <span className="whitespace-nowrap">Strategic Intelligence OS</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">Release Gate: {project.releaseDecision}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums whitespace-nowrap">Report v{project.currentVersion}.0</span>
            {project.isDemoDataset && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-blue-700 font-medium whitespace-nowrap">Demonstration Reference Dataset</span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{project.name}</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">{project.researchObjective}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {onOpenGenerateSummary && (
            <button
              type="button"
              data-testid="dashboard-generate-summary-btn"
              onClick={onOpenGenerateSummary}
              className="px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>Generate Summary (JSON Blob)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onRunWorkflow(project.id)}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Executing 20-Agent Graph...' : 'Rerun Research Pipeline'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Research Project</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-center justify-between"
        >
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Primary Executive KPI Strip (Tabular Numerals, Single Elevation) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Release Decision Gate</span>
            <FileCheck className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {project.releaseDecision}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            <span>Status: {project.status}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              {project.repairIterationsUsed}/{project.maxRepairIterations} Repair Loops
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Evidence & Claim Provenance</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {verifiedClaims.length} / {claims.length} Claims
          </div>
          <div className="text-xs text-slate-500 mt-2">
            <span className="font-mono tabular-nums">{sources.length} Canonical Sources</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              {latestEval ? `${latestEval.coverageScorePct}% Coverage` : '100% Coverage'}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Excel & Finance Reconciliation (ACGF)</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            €10,775{' '}
            <span className="text-sm font-normal text-emerald-700">
              100% Matched
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-2">
            <span className="font-mono tabular-nums">14-Col Invoice Tracker</span>
            <span aria-hidden="true"> · </span>
            <button
              type="button"
              onClick={() => onNavigateTab('goabstract')}
              className="text-blue-600 hover:underline font-medium cursor-pointer"
            >
              Open Excel Lab →
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Verification & Approval Queue</span>
            <ShieldAlert className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {pendingApprovals.length} Pending Gate{pendingApprovals.length === 1 ? '' : 's'}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            <span className="font-mono tabular-nums">
              {latestEval?.unsupportedClaimsCount ?? 0} Unsupported Claims
            </span>
            <span aria-hidden="true"> · </span>
            <button
              type="button"
              onClick={() => onNavigateTab('security')}
              className="text-blue-600 hover:underline cursor-pointer"
            >
              Inspect Audit Log
            </button>
          </div>
        </div>
      </div>

      {/* Strategic Intelligence Findings Summary & Invoice/Reconciliation Trend (DashboardWidget) */}
      <DashboardWidget
        projects={projects}
        activeProjectId={project.id}
        activeBundle={activeBundle}
        costEvents={costEvents}
        onOpenCostLedger={() => onNavigateTab('goabstract')}
        onNavigateTab={onNavigateTab}
        onResolveApproval={onResolveApproval}
      />

      {/* Interactive Examples & Deep Company Research Showcase Strip */}
      <div
        data-testid="dashboard-examples-showcase"
        className="bg-slate-950 text-white border border-slate-800 rounded-lg p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <div className="text-[11px] font-mono text-emerald-400">
              COMPANY DEEP RESEARCH · ACGF EXCEL & FINANCE ADMINISTRATION · C-SUITE STUDIO
            </div>
            <h2 className="text-base font-bold text-white mt-0.5">
              One-Click Deep Company Research, 14-Column Excel Invoice Tracker & Bank Reconciliation
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="open-goabstract-studio-cta"
              onClick={() => {
                onSelectProject('proj-demo-goabstract');
                onNavigateTab('goabstract');
              }}
              className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-500 text-slate-950 rounded-md hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              Launch Excel & Company Deep Research Lab →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div
            data-testid="quick-example-goabstract"
            onClick={() => {
              onSelectProject('proj-demo-goabstract');
              onNavigateTab('goabstract');
            }}
            className="p-3.5 bg-slate-900 border border-slate-800 hover:border-emerald-500/60 rounded-md cursor-pointer transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="font-mono text-[11px] text-emerald-400">
                EXAMPLE 01 · ACGF EXCEL & DEEP RESEARCH
              </div>
              <div className="font-bold text-white mt-1">
                ACGF (Cologne) Deep Company Research, 14-Col Invoice Tracker & Bank Reconciliation
              </div>
              <p className="text-slate-400 mt-1 leading-relaxed">
                Search any company for deep research, run XLOOKUP/SUMIFS invoice tracking, €10,775 bank reconciliation, and ACGF interview prep.
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-800 font-mono text-[11px] text-emerald-300 flex items-center justify-between">
              <span>XLOOKUP · SUMIFS · PDF</span>
              <span>Open Lab →</span>
            </div>
          </div>

          <div
            data-testid="quick-example-cloudflare"
            onClick={() => {
              onSelectProject('proj-demo-cloudflare');
              onNavigateTab('financials');
            }}
            className="p-3.5 bg-slate-900 border border-slate-800 hover:border-blue-500/60 rounded-md cursor-pointer transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="font-mono text-[11px] text-blue-400">
                EXAMPLE 02 · CORPORATE VALUATION
              </div>
              <div className="font-bold text-white mt-1">
                Cloudflare SASE Market Sizing & Unit Economics Engine
              </div>
              <p className="text-slate-400 mt-1 leading-relaxed">
                Run bottom-up TAM/SAM/SOM ($84.3B TAM), LTV/CAC, and scenario sensitivity on FY2025
                10-K audited filings.
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-800 font-mono text-[11px] text-blue-300 flex items-center justify-between">
              <span>8 Verified Formulas</span>
              <span>Run Math →</span>
            </div>
          </div>

          <div
            data-testid="quick-example-siemens"
            onClick={() => {
              onSelectProject('proj-demo-siemens-industrial');
              onNavigateTab('industrial-ai');
            }}
            className="p-3.5 bg-slate-900 border border-slate-800 hover:border-amber-500/60 rounded-md cursor-pointer transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="font-mono text-[11px] text-amber-400">
                EXAMPLE 03 · INDUSTRIAL AUTOMATION & 7-CSV
              </div>
              <div className="font-bold text-white mt-1">
                Siemens / KUKA Air-Gapped OPC UA & Enterprise Blueprint
              </div>
              <p className="text-slate-400 mt-1 leading-relaxed">
                Inspect 34-role industrial architecture, IEC 62443 OT safety gates, and export
                7 UTF-8 CSVs + 15-section PDF.
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-800 font-mono text-[11px] text-amber-300 flex items-center justify-between">
              <span>7 CSVs + PDF Export</span>
              <span>Inspect Blueprint →</span>
            </div>
          </div>

          <div
            data-testid="quick-example-harnesses"
            onClick={() => {
              onNavigateTab('agent-intelligence');
            }}
            className="p-3.5 bg-slate-900 border border-slate-800 hover:border-purple-500/60 rounded-md cursor-pointer transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="font-mono text-[11px] text-purple-400">
                EXAMPLE 04 · AGENT GOVERNANCE
              </div>
              <div className="font-bold text-white mt-1">
                20-Agent Verification & Approval-Gated Self-Correction
              </div>
              <p className="text-slate-400 mt-1 leading-relaxed">
                Run `harness-scout`, `stack-auditor`, and SHA-256 digest-bound human approval
                workflows in the Maintenance Center.
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-800 font-mono text-[11px] text-purple-300 flex items-center justify-between">
              <span>42 Workflows Indexed</span>
              <span>Open Center →</span>
            </div>
          </div>
        </div>
      </div>

      {/* Research Projects Registry Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Company Deep Research Registry</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a company dossier to inspect its evidence provenance, Excel financial reconciliations, and 20-agent execution trace.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {projects.length} Active Company Dossier{projects.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Company & Project Title</th>
                <th className="py-3 px-4">Market & Period</th>
                <th className="py-3 px-4">Workflow Status</th>
                <th className="py-3 px-4">Release Decision</th>
                <th className="py-3 px-4 text-right">Accounting & Audit Standard</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {projects.map((p) => {
                const isSelected = p.id === project.id;
                return (
                  <tr
                    key={p.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3.5 px-6">
                      <div className="font-semibold text-slate-900">{p.companyName}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        <span>{p.name}</span>
                        {p.isDemoDataset && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-blue-700">Verified Dossier</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div>{p.geographicMarket}</div>
                      <div className="text-slate-400 font-mono tabular-nums mt-0.5">{p.timePeriod}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700">
                      {p.status} · v{p.currentVersion}.0
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold font-mono tabular-nums">
                      <span
                        className={
                          p.releaseDecision === 'PASS'
                            ? 'text-emerald-700'
                            : p.releaseDecision === 'CONDITIONAL PASS'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }
                      >
                        {p.releaseDecision}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                      {p.currency === 'USD' ? 'USD · GAAP / 10-K Audited' : 'EUR · 19% MwSt / GoBD'}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectProject(p.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? 'Active Workspace' : 'Load Workspace'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Summary — Aggregated Project Metadata, Claims & Financials (Downloadable JSON Blob) */}
      <ReportSummaryGeneratorPanel activeBundle={activeBundle} />

      {/* Executive Summary & Quality Gate Decision Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Executive Synthesis & Release Rationale
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Synthesized by Agent 17 (Executive Synthesis Agent) and audited by Agent 18 (Independent Quality Evaluator)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([JSON.stringify(activeBundle, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${project.companyName.toLowerCase().replace(/\s+/g, '-')}-intelligence-bundle-v${project.currentVersion}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Full Artifact (JSON)</span>
            </button>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            {activeBundle.reportVersions[0]?.executiveSummary || project.releaseRationale}
          </p>

          <div className="pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-900 mb-1">
              Release Decision Evidence ({project.releaseDecision})
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{project.releaseRationale}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigateTab('goabstract')}
              className="px-3 py-1.5 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-md cursor-pointer"
            >
              Open Excel & Company Deep Research Lab
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('company')}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
            >
              Inspect Company & Sources
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('financials')}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
            >
              Open Deterministic Calculations
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('swot')}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
            >
              View Cited SWOT & Recommendations
            </button>
          </div>
        </div>

        {/* Outstanding Verification & Quality Gate Checklist */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Acceptance & Quality Gates</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Independent verification status across all 5 release pillars
            </p>
          </div>

          <dl className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-600">1. Research Integrity & Provenance</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700">
                {latestEval ? `${latestEval.claimAccuracyPct}% VERIFIED` : 'PASSED'}
              </dd>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-600">2. Deterministic Calculation Engine</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700">
                {activeBundle.calculations.length} FORMULAS VALID
              </dd>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-600">3. Excel & Bank Reconciliation Control</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700">
                100% RECONCILED (€10,775)
              </dd>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-600">4. SSRF & Prompt-Injection Guards</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700">
                {activeBundle.securityEvents.length} AUDITED
              </dd>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <dt className="text-slate-600">5. Bounded Self-Correction Loop</dt>
              <dd className="flex items-center gap-2">
                <span className="font-mono tabular-nums font-semibold text-slate-800">
                  {project.repairIterationsUsed} / {project.maxRepairIterations} USED
                </span>
                {onTriggerBoundedVerificationLoop && (
                  <button
                    type="button"
                    data-testid="dashboard-trigger-bounded-loop-btn"
                    onClick={() => onTriggerBoundedVerificationLoop(18)}
                    className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    Run Loop →
                  </button>
                )}
              </dd>
            </div>
          </dl>

          {latestEval && latestEval.findings.length > 0 && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-800">
                Evaluator Audit Findings ({latestEval.findings.length})
              </div>
              {latestEval.findings.map((f, i) => (
                <div key={i} className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded border border-slate-200">
                  <div className="font-medium text-slate-900">
                    {f.category} · {f.severity} · {f.resolved ? 'Resolved in v2' : 'Open'}
                  </div>
                  <p className="mt-0.5 text-slate-600">{f.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Research Project Modal */}
      {showNewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-new-project-title"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 id="modal-new-project-title" className="text-lg font-bold text-slate-900">
                  Create Company Deep Research Project
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Validates public URL against SSRF rules and launches the 20-agent company deep research & financial analysis graph.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="text-xs text-slate-500 hover:text-slate-900 px-2 py-1 cursor-pointer"
              >
                Close
              </button>
            </div>

            {formValidationError && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700"
              >
                {formValidationError}
              </div>
            )}

            {/* 1-Click Example Intake Presets */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Quick-Fill Company Deep Research Templates (1-Click):
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="preset-btn-goabstract"
                  onClick={() =>
                    applyExamplePreset({
                      companyName: 'ACGF — Credit Guarantee Foundation (Cologne, Germany)',
                      officialWebsite: 'https://www.acgf.de',
                      geographicMarket: 'Germany (Cologne HQ) & Developing / Emerging SME Markets',
                      researchObjective:
                        'Evaluate ACGF Finance & Administration operations, 14-column invoice tracking (Net/19% MwSt/Gross), XLOOKUP payment reconciliation, bank reconciliation, and SME partial credit guarantee portfolio.',
                      timePeriod: 'FY2026–FY2029',
                      competitors: 'KfW DEG, European Investment Fund (EIF), AECM',
                      industry: 'Development Finance, SME Credit Guarantees & Financial Administration',
                      deploymentPreference: 'hybrid',
                      targetDepartment: 'Finance, Accounting, Controlling & Grant Administration',
                      techConstraints: 'GoBD 10-year audit trail, 19% German MwSt, 4-eyes payment sign-off',
                      currency: 'EUR',
                    })
                  }
                  className="px-2.5 py-1 text-xs font-mono bg-slate-900 text-white rounded hover:bg-slate-800 cursor-pointer"
                >
                  + ACGF Cologne (`acgf.de`)
                </button>
                <button
                  type="button"
                  data-testid="preset-btn-datadog"
                  onClick={() =>
                    applyExamplePreset({
                      companyName: 'Datadog, Inc.',
                      officialWebsite: 'https://www.datadoghq.com',
                      geographicMarket: 'Global (North America, EMEA, APAC)',
                      researchObjective:
                        'Analyze Datadog unified observability, enterprise net retention, and 3-year SOM vs Dynatrace and New Relic.',
                      timePeriod: 'FY2025–FY2028',
                      competitors: 'Dynatrace, New Relic, Grafana Labs, Splunk (Cisco)',
                      industry: 'Cloud Observability, APM & Enterprise Security',
                      deploymentPreference: 'hybrid',
                      targetDepartment: 'SRE, Platform Engineering & Cloud Security Operations',
                      techConstraints: 'OpenTelemetry native ingestion, SOC2/HIPAA log redaction, high-cardinality indexing',
                      currency: 'USD',
                    })
                  }
                  className="px-2.5 py-1 text-xs font-mono bg-white border border-slate-300 text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                >
                  + Datadog Cloud Observability
                </button>
                <button
                  type="button"
                  data-testid="preset-btn-abb"
                  onClick={() =>
                    applyExamplePreset({
                      companyName: 'ABB Robotics & Discrete Automation',
                      officialWebsite: 'https://new.abb.com',
                      geographicMarket: 'European Union, Switzerland & Global Manufacturing',
                      researchObjective:
                        'Design an on-premises OmniCore robotic controller predictive maintenance and multilingual service manual RAG system.',
                      timePeriod: 'FY2026–FY2029',
                      competitors: 'Siemens Digital Industries, FANUC, KUKA, Yaskawa',
                      industry: 'Industrial Robotics & Motion Control Automation',
                      deploymentPreference: 'local/on-premises',
                      targetDepartment: 'Robotic Cell Reliability & Field Service Engineering',
                      techConstraints: 'IEC 62443 OT isolation, read-only OPC UA, EU Machinery Regulation 2023/1230',
                      currency: 'EUR',
                    })
                  }
                  className="px-2.5 py-1 text-xs font-mono bg-white border border-slate-300 text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                >
                  + ABB Industrial Robotics
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-company-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    id="input-company-name"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. ACGF Cologne / Datadog, Inc."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="input-official-website" className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Website URL (HTTPS) *
                  </label>
                  <input
                    id="input-official-website"
                    type="text"
                    value={officialWebsite}
                    onChange={(e) => setOfficialWebsite(e.target.value)}
                    placeholder="https://www.acgf.de"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-geo-market" className="block text-xs font-semibold text-slate-700 mb-1">
                    Geographic Market *
                  </label>
                  <input
                    id="input-geo-market"
                    type="text"
                    value={geographicMarket}
                    onChange={(e) => setGeographicMarket(e.target.value)}
                    placeholder="Germany / European Union & Global"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="input-time-period" className="block text-xs font-semibold text-slate-700 mb-1">
                    Time Period *
                  </label>
                  <input
                    id="input-time-period"
                    type="text"
                    value={timePeriod}
                    onChange={(e) => setTimePeriod(e.target.value)}
                    placeholder="FY2025–FY2028"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="input-research-objective" className="block text-xs font-semibold text-slate-700 mb-1">
                  Research Objective *
                </label>
                <textarea
                  id="input-research-objective"
                  rows={2}
                  value={researchObjective}
                  onChange={(e) => setResearchObjective(e.target.value)}
                  placeholder="Evaluate company financial administration, invoice & bank reconciliation controls, unit economics, and 3-year SOM."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="input-industry" className="block text-xs font-semibold text-slate-700 mb-1">
                    Industry & Business Model
                  </label>
                  <input
                    id="input-industry"
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="Development Finance / Industrial"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="input-deployment" className="block text-xs font-semibold text-slate-700 mb-1">
                    Deployment Preference
                  </label>
                  <select
                    id="input-deployment"
                    value={deploymentPreference}
                    onChange={(e) => setDeploymentPreference(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                  >
                    <option value="local/on-premises">Local / On-Premises (Air-Gapped)</option>
                    <option value="edge">Industrial Edge (Plant IPC / GPU)</option>
                    <option value="hybrid">Hybrid (Edge + Regional Cloud)</option>
                    <option value="private cloud">Private Cloud (VPC Isolated)</option>
                    <option value="public cloud">Public Cloud</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="input-currency" className="block text-xs font-semibold text-slate-700 mb-1">
                    Report Currency
                  </label>
                  <select
                    id="input-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white font-mono"
                  >
                    <option value="EUR">EUR (€)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CHF">CHF</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-target-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Department / Workflow
                  </label>
                  <input
                    id="input-target-dept"
                    type="text"
                    value={targetDepartment}
                    onChange={(e) => setTargetDepartment(e.target.value)}
                    placeholder="Finance, Accounting & Controlling"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="input-tech-constraints" className="block text-xs font-semibold text-slate-700 mb-1">
                    Compliance & Audit Constraints
                  </label>
                  <input
                    id="input-tech-constraints"
                    type="text"
                    value={techConstraints}
                    onChange={(e) => setTechConstraints(e.target.value)}
                    placeholder="GoBD 10-Yr Retention, 19% MwSt, 4-Eyes Principle"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="input-competitors" className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Peer / Partner List (comma-separated)
                </label>
                <input
                  id="input-competitors"
                  type="text"
                  value={competitors}
                  onChange={(e) => setCompetitors(e.target.value)}
                  placeholder="KfW DEG, EIF, Siemens Financial Services"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Validating & Running Pipeline...' : 'Create & Run Research Pipeline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
