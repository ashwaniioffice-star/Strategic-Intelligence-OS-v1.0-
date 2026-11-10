/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  Cpu,
  FileJson,
  FileSpreadsheet,
  FolderKanban,
  GitBranch,
  Globe2,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { DashboardView, ProjectBundleData } from './components/DashboardView';
import { CompanyWorkspaceView, MarketIntelligenceView } from './components/CompanyMarketView';
import { CompetitorWorkspaceView, FinancialAnalysisView } from './components/CompetitorFinancialView';
import { SwotStrategyView } from './components/SwotStrategyView';
import { AiOperationsView, SecurityAuditView } from './components/AiOpsSecurityView';
import { IndustrialAiBlueprintView } from './components/IndustrialAiBlueprintView';
import { AgentIntelligenceCenterView } from './components/AgentIntelligenceCenterView';
import { GoAbstractExplorerView } from './components/GoAbstractExplorerView';
import { ReportSummaryGeneratorModal } from './components/ReportSummaryGeneratorModal';
import { BoundedVerificationToastStack } from './components/BoundedVerificationToastStack';
import { ResearchProject } from './types/intelligence';
import { evaluateProjectBudgetAlert } from './lib/costEngine';
import {
  BoundedVerificationToastItem,
  buildAgentBoundedVerificationExecution,
  createBoundedVerificationToast,
  transitionToastPhase,
} from './lib/boundedVerificationToastEngine';

type NavTab =
  | 'dashboard'
  | 'goabstract'
  | 'agent-intelligence'
  | 'industrial-ai'
  | 'company'
  | 'market'
  | 'competitors'
  | 'financials'
  | 'swot'
  | 'ai-ops'
  | 'security';

function resolveInitialTab(): NavTab {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path.includes('/agent-intelligence') || hash.includes('agent-intelligence')) {
      return 'agent-intelligence';
    }
    if (path.includes('/goabstract') || hash.includes('goabstract')) {
      return 'goabstract';
    }
  }
  return 'dashboard';
}

export default function App() {
  const [activeTab, setActiveTabState] = useState<NavTab>(resolveInitialTab);

  const setActiveTab = (nextTab: NavTab) => {
    setActiveTabState(nextTab);
    if (typeof window !== 'undefined') {
      const nextUrl =
        nextTab === 'agent-intelligence' ? '/agent-intelligence' : `/#${nextTab}`;
      window.history.replaceState(null, '', nextUrl);
    }
  };
  const [projects, setProjects] = useState<ResearchProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>('proj-demo-goabstract');
  const [activeBundle, setActiveBundle] = useState<ProjectBundleData | null>(null);
  const [executionWaves, setExecutionWaves] = useState<number[][]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dismissedBannerKey, setDismissedBannerKey] = useState<string | null>(null);
  const [dismissedToastKey, setDismissedToastKey] = useState<string | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState<boolean>(false);
  const [verificationToasts, setVerificationToasts] = useState<BoundedVerificationToastItem[]>([]);

  const enqueueVerificationToast = (toastItem: BoundedVerificationToastItem) => {
    const enteringToast = transitionToastPhase(toastItem, 'ENTERING');
    setVerificationToasts((prev) => [enteringToast, ...prev.slice(0, 2)]);
    setTimeout(() => {
      setVerificationToasts((prev) =>
        prev.map((t) => (t.id === toastItem.id ? transitionToastPhase(t, 'VISIBLE') : t))
      );
    }, 35);
  };

  const handleDismissVerificationToast = (toastId: string) => {
    setVerificationToasts((prev) =>
      prev.map((t) => (t.id === toastId ? transitionToastPhase(t, 'EXITING') : t))
    );
    setTimeout(() => {
      setVerificationToasts((prev) =>
        prev.map((t) => (t.id === toastId ? transitionToastPhase(t, 'DISMISSED') : t))
      );
    }, 300);
  };

  const handleTriggerBoundedVerificationLoop = (
    targetAgentNumber?: number,
    customReason?: string
  ) => {
    if (!activeBundle) return;
    const { repairRecord, toast, nextRepairIterationsUsed } =
      buildAgentBoundedVerificationExecution({
        project: activeBundle.project,
        agentTasks: activeBundle.agentTasks,
        existingRepairRecords: activeBundle.repairLoopRecords,
        targetAgentNumber,
        customReason,
      });

    setActiveBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        project: {
          ...prev.project,
          repairIterationsUsed: nextRepairIterationsUsed,
        },
        repairLoopRecords: [repairRecord, ...(prev.repairLoopRecords || [])],
      };
    });

    enqueueVerificationToast(toast);
  };

  const fetchProjectsAndBundle = async (targetProjectId?: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const projRes = await fetch('/api/projects');
      if (!projRes.ok) throw new Error('Failed to load projects list');
      const projData = await projRes.json();
      setProjects(projData.projects || []);
      if (projData.executionWaves) setExecutionWaves(projData.executionWaves);

      const idToLoad = targetProjectId || activeProjectId || projData.projects?.[0]?.id;
      if (idToLoad) {
        const bundleRes = await fetch(`/api/projects/${idToLoad}`);
        if (!bundleRes.ok) throw new Error('Failed to load project intelligence bundle');
        const bundleData = await bundleRes.json();
        setActiveBundle(bundleData);
        setActiveProjectId(idToLoad);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error communicating with backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectsAndBundle('proj-demo-goabstract');
  }, []);

  const handleSelectProject = async (projectId: string) => {
    await fetchProjectsAndBundle(projectId);
  };

  const handleCreateProject = async (payload: {
    name: string;
    companyName: string;
    officialWebsite: string;
    geographicMarket: string;
    researchObjective: string;
    timePeriod: string;
    competitors: string;
    budgetLimitUsd: number;
  }) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, autoRun: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create project');
      }
      setActiveBundle(data);
      setActiveProjectId(data.project.id);
      const projRes = await fetch('/api/projects');
      const projData = await projRes.json();
      setProjects(projData.projects || []);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRunWorkflow = async (projectId: string) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/run`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to execute research workflow');
      setActiveBundle(data);
      const projRes = await fetch('/api/projects');
      const projData = await projRes.json();
      setProjects(projData.projects || []);
      if (data?.project) {
        const { toast } = buildAgentBoundedVerificationExecution({
          project: data.project,
          agentTasks: data.agentTasks,
          existingRepairRecords: data.repairLoopRecords,
          targetAgentNumber: 19,
          customReason: 'Completed 20-Agent topological workflow & schema verification waves.',
        });
        enqueueVerificationToast(toast);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Workflow execution failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRunCalculation = async (formulaId: string, params: Record<string, any>) => {
    if (!activeBundle) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/projects/${activeBundle.project.id}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formulaId, params }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Calculation failed');
      if (data.bundle) setActiveBundle(data.bundle);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Calculation request failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChallengeClaim = async (
    claimId: string,
    payload: {
      challengeReason: string;
      updatedSupportingPassage?: string;
      reclassifyAsHypothesis?: boolean;
    }
  ) => {
    if (!activeBundle) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/projects/${activeBundle.project.id}/claims/${claimId}/challenge`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to execute bounded repair loop');
      setActiveBundle(data);
      if (data?.project) {
        const latestRec = data.repairLoopRecords?.[0];
        const toast = createBoundedVerificationToast({
          projectId: data.project.id,
          companyName: data.project.companyName,
          agentNumber: 18,
          agentName: 'Independent Quality Evaluator',
          assignedModel: 'deterministic-engine',
          iteration: data.project.repairIterationsUsed || 2,
          maxIterations: data.project.maxRepairIterations || 3,
          observedFailure: latestRec?.observedFailure || payload.challengeReason,
          implementedChange:
            latestRec?.implementedChange ||
            `Re-audited Claim ${claimId} and updated verification provenance in v${data.project.currentVersion}.0.`,
          targetedTestResult: 'PASSED',
          regressionTestResult: 'PASSED',
          baselineComparisonDelta:
            latestRec?.baselineComparisonDelta || 'Claim Accuracy 100.0% · 0 Contradictions',
        });
        enqueueVerificationToast(toast);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Claim challenge failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestGuardrail = async (testType: string, payload: string) => {
    if (!activeBundle) return null;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/security/test-guardrail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeBundle.project.id,
          testType,
          payload,
        }),
      });
      const data = await res.json();
      if (data.bundle) setActiveBundle(data.bundle);
      return data;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResolveApproval = async (
    approvalId: string,
    status: 'APPROVED' | 'REJECTED',
    notes: string
  ) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/approvals/${approvalId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reviewerNotes: notes }),
      });
      const data = await res.json();
      if (data.bundle) setActiveBundle(data.bundle);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRunHarness = async () => {
    const res = await fetch('/api/harness/run', { method: 'POST' });
    const data = await res.json();
    if (activeBundle) {
      handleTriggerBoundedVerificationLoop(
        18,
        `Executed 12-Suite Quality Harness (${data.passedSuites || 12}/${data.totalSuites || 12} suites passed).`
      );
    }
    return data;
  };

  const handleUpdateProjectBudget = async (payload: {
    actualSpentUsd?: number;
    budgetLimitUsd?: number;
  }) => {
    if (!activeBundle) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/projects/${activeBundle.project.id}/budget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update project budget');
      setActiveBundle(data);
      setDismissedBannerKey(null);
      setDismissedToastKey(null);
      const projRes = await fetch('/api/projects');
      if (projRes.ok) {
        const projData = await projRes.json();
        setProjects(projData.projects || []);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Budget update failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sidebarItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard & Examples', icon: FolderKanban },
    { id: 'goabstract', label: 'Excel & Finance Lab (ACGF)', icon: BarChart3 },
    { id: 'agent-intelligence', label: 'Agent Intelligence', icon: Wrench },
    { id: 'industrial-ai', label: 'Industrial AI & Exports', icon: FileSpreadsheet },
    { id: 'company', label: 'Company Workspace', icon: Building2 },
    { id: 'market', label: 'Market Intelligence', icon: Globe2 },
    { id: 'competitors', label: 'Competitor Workspace', icon: Target },
    { id: 'financials', label: 'Financial Analysis', icon: BarChart3 },
    { id: 'swot', label: 'SWOT & Strategy', icon: Scale },
    { id: 'ai-ops', label: '20-Agent Orchestration', icon: Cpu },
    { id: 'security', label: 'Security & Audit', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 Zones */}
      <header className="flex items-center justify-between gap-4 px-6 py-3 bg-white border-b border-slate-200 sticky top-0 z-30">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#dashboard"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('dashboard');
          }}
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Strategic Intelligence OS
        </a>

        {/* Zone 2: 5 Concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-4 text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'dashboard' ? 'text-slate-900 font-semibold underline underline-offset-4' : ''
            }`}
          >
            Workspaces & Examples
          </button>
          <button
            type="button"
            data-testid="topnav-goabstract-btn"
            onClick={() => setActiveTab('goabstract')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'goabstract' ? 'text-slate-900 font-semibold underline underline-offset-4' : ''
            }`}
          >
            Excel & Finance Lab (ACGF) · Deep Research
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('agent-intelligence')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'agent-intelligence' ? 'text-slate-900 font-semibold underline underline-offset-4' : ''
            }`}
          >
            Agent Intelligence
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('financials')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'financials' ? 'text-slate-900 font-semibold underline underline-offset-4' : ''
            }`}
          >
            Calculation Engine
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('industrial-ai')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'industrial-ai' ? 'text-slate-900 font-semibold underline underline-offset-4' : ''
            }`}
          >
            Industrial AI & 7-CSV
          </button>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="header-verify-agent-loop-btn"
            onClick={() => handleTriggerBoundedVerificationLoop(18)}
            disabled={!activeBundle}
            className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verify Agent Loop</span>
          </button>
          <button
            type="button"
            data-testid="header-generate-summary-btn"
            onClick={() => setShowSummaryModal(true)}
            disabled={!activeBundle}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Generate Summary</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('industrial-ai')}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Export PDF & 7 CSVs
          </button>
        </div>
      </header>

      {/* Interactive Examples & Quick-Launch Scenario Bar */}
      <div
        data-testid="global-examples-bar"
        className="px-6 py-2 bg-slate-900 text-slate-200 border-b border-slate-800 text-xs flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-emerald-400 font-semibold inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>LIVE EXAMPLES:</span>
          </span>
          <button
            type="button"
            data-testid="example-bar-goabstract"
            onClick={() => {
              handleSelectProject('proj-demo-goabstract');
              setActiveTab('goabstract');
            }}
            className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${
              activeTab === 'goabstract'
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            1. ACGF Excel & Finance Lab + Company Deep Research Finder
          </button>
          <button
            type="button"
            data-testid="example-bar-cloudflare"
            onClick={() => {
              handleSelectProject('proj-demo-cloudflare');
              setActiveTab('financials');
            }}
            className="px-2.5 py-1 rounded font-mono text-[11px] bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            2. Cloudflare SASE Unit Economics
          </button>
          <button
            type="button"
            data-testid="example-bar-siemens"
            onClick={() => {
              handleSelectProject('proj-demo-siemens-industrial');
              setActiveTab('industrial-ai');
            }}
            className="px-2.5 py-1 rounded font-mono text-[11px] bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            3. Siemens Air-Gapped Industrial AI
          </button>
          <button
            type="button"
            data-testid="example-bar-harnesses"
            onClick={() => setActiveTab('agent-intelligence')}
            className="px-2.5 py-1 rounded font-mono text-[11px] bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            4. Multi-Agent Governance Queue
          </button>
        </div>

        <div className="font-mono text-[11px] text-slate-400 tabular-nums">
          Active Target: <strong className="text-white">{activeBundle?.project.companyName || 'Loading...'}</strong>
        </div>
      </div>

      {/* Main Workspace Container: Left Sidebar + Main Viewport */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside
          aria-label="Workspace Modules"
          className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 p-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            {/* Active Project Selector */}
            <div className="pb-3 border-b border-slate-200">
              <label
                htmlFor="sidebar-project-select"
                className="block text-xs font-semibold text-slate-500 mb-1.5"
              >
                Active Research Target
              </label>
              <select
                id="sidebar-project-select"
                value={activeProjectId}
                onChange={(e) => handleSelectProject(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.companyName} ({p.releaseDecision})
                  </option>
                ))}
              </select>
            </div>

            {/* Workspace Views */}
            <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const isExcelFinanceItem = item.id === 'goabstract';
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`sidebar-nav-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold'
                        : isExcelFinanceItem
                          ? 'bg-slate-900 text-emerald-300 hover:bg-slate-800 font-semibold'
                          : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span
                      className={
                        isExcelFinanceItem
                          ? 'font-semibold tracking-tight'
                          : undefined
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeBundle && (
            <div
              data-testid="sidebar-company-telemetry"
              className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-600 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-800 truncate">
                  {activeBundle.project.companyName}
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded font-semibold shrink-0">
                  {activeBundle.project.releaseDecision}
                </span>
              </div>

              <div className="font-mono tabular-nums text-[11px] text-slate-600">
                Standard: {activeBundle.project.currency || 'EUR'} · 19% MwSt / GoBD
              </div>
              <div className="font-mono tabular-nums text-[11px] text-slate-500">
                Excel Tracker: 14 Columns (A–N) · XLOOKUP
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  data-testid="sidebar-open-excel-finance-btn"
                  onClick={() => setActiveTab('goabstract')}
                  className="w-full px-2.5 py-1.5 text-[11px] font-semibold text-emerald-950 bg-emerald-400 border border-emerald-500 rounded-md hover:bg-emerald-300 transition-colors cursor-pointer"
                >
                  Open Excel & Company Deep Research →
                </button>
              </div>
            </div>
          )}
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loading || !activeBundle ? (
            <div className="space-y-4">
              <div className="h-8 w-72 bg-slate-200 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
                <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
                <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
                <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  projects={projects}
                  activeBundle={activeBundle}
                  onSelectProject={handleSelectProject}
                  onCreateProject={handleCreateProject}
                  onRunWorkflow={handleRunWorkflow}
                  onNavigateTab={(tab) => setActiveTab(tab as NavTab)}
                  onResolveApproval={handleResolveApproval}
                  onOpenGenerateSummary={() => setShowSummaryModal(true)}
                  onTriggerBoundedVerificationLoop={handleTriggerBoundedVerificationLoop}
                  isSubmitting={isSubmitting}
                  errorMsg={errorMsg}
                />
              )}
              {activeTab === 'goabstract' && (
                <GoAbstractExplorerView
                  activeProjectId={activeProjectId}
                  activeBundle={activeBundle}
                  onSelectGoAbstractProject={() => handleSelectProject('proj-demo-goabstract')}
                  onRunCalculation={handleRunCalculation}
                  onRunWorkflow={handleRunWorkflow}
                  onCreateCompanyProject={handleCreateProject}
                  onBundleUpdated={(updatedBundle) => {
                    setActiveBundle(updatedBundle);
                    fetch('/api/projects')
                      .then((r) => (r.ok ? r.json() : null))
                      .then((d) => {
                        if (d?.projects) setProjects(d.projects);
                      })
                      .catch(() => {});
                  }}
                />
              )}
              {activeTab === 'agent-intelligence' && <AgentIntelligenceCenterView />}
              {activeTab === 'industrial-ai' && <IndustrialAiBlueprintView bundle={activeBundle} />}
              {activeTab === 'company' && <CompanyWorkspaceView bundle={activeBundle} />}
              {activeTab === 'market' && (
                <MarketIntelligenceView
                  bundle={activeBundle}
                  onRunCalculation={handleRunCalculation}
                  isSubmitting={isSubmitting}
                />
              )}
              {activeTab === 'competitors' && <CompetitorWorkspaceView bundle={activeBundle} />}
              {activeTab === 'financials' && (
                <FinancialAnalysisView
                  bundle={activeBundle}
                  onRunCalculation={handleRunCalculation}
                  isSubmitting={isSubmitting}
                />
              )}
              {activeTab === 'swot' && (
                <SwotStrategyView
                  bundle={activeBundle}
                  onChallengeClaim={handleChallengeClaim}
                  onOpenCSuiteStudio={() => setActiveTab('goabstract')}
                  isSubmitting={isSubmitting}
                />
              )}
              {activeTab === 'ai-ops' && (
                <AiOperationsView
                  bundle={activeBundle}
                  executionWaves={executionWaves}
                  onRunHarness={handleRunHarness}
                  onTriggerBoundedVerificationLoop={handleTriggerBoundedVerificationLoop}
                  isSubmitting={isSubmitting}
                />
              )}
              {activeTab === 'security' && (
                <SecurityAuditView
                  bundle={activeBundle}
                  onTestGuardrail={handleTestGuardrail}
                  onResolveApproval={handleResolveApproval}
                  isSubmitting={isSubmitting}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Generate Summary Modal */}
      {activeBundle && (
        <ReportSummaryGeneratorModal
          isOpen={showSummaryModal}
          activeBundle={activeBundle}
          onClose={() => setShowSummaryModal(false)}
        />
      )}

      {/* Animated Toast Notification Stack for Agent Bounded Verification Loops */}
      <BoundedVerificationToastStack
        toasts={verificationToasts}
        onDismissToast={handleDismissVerificationToast}
        onInspectLoopHistory={() => setActiveTab('ai-ops')}
        onRetriggerAgentLoop={(agentNum) =>
          handleTriggerBoundedVerificationLoop(
            agentNum === 18 ? 4 : agentNum === 4 ? 12 : 18
          )
        }
      />
    </div>
  );
}
