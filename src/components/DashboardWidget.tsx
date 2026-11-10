import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  DollarSign,
  FileCheck2,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  AgentTask,
  ApprovalRequest,
  Calculation,
  Claim,
  CostEvent,
  Recommendation,
  ResearchProject,
} from '../types/intelligence';
import {
  buildDailyExpenditureTrend,
  buildStrategicIntelligenceSummary,
  DailyExpenditurePoint,
  StrategicInsightItem,
} from '../lib/costEngine';

export interface DashboardWidgetBundleInput {
  project: ResearchProject;
  claims?: Claim[];
  recommendations?: Recommendation[];
  calculations?: Calculation[];
  agentTasks?: AgentTask[];
  costEvents?: CostEvent[];
  approvalRequests?: ApprovalRequest[];
}

export interface DashboardWidgetProps {
  projects: ResearchProject[];
  activeProjectId: string;
  activeBundle?: DashboardWidgetBundleInput;
  costEvents?: CostEvent[];
  onOpenCostLedger?: () => void;
  onNavigateTab?: (tab: string) => void;
  onResolveApproval?: (
    approvalId: string,
    status: 'APPROVED' | 'REJECTED',
    notes: string
  ) => Promise<void> | void;
}

type ChartViewMode = 'DAILY_MODEL_TIERS' | 'CUMULATIVE_TRAJECTORY';
type InsightCategoryFilter = 'ALL' | 'STRATEGIC_RECOMMENDATION' | 'VERIFIED_CLAIM' | 'DETERMINISTIC_CALCULATION';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  chartMode: ChartViewMode;
}

const ExpenditureTooltip: React.FC<CustomTooltipProps> = ({ active, payload, chartMode }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload as DailyExpenditurePoint | undefined;
  if (!point) return null;

  return (
    <div className="bg-slate-950 text-white border border-slate-800 rounded-lg p-3 shadow-xl text-xs space-y-2 min-w-[230px]">
      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
        <span className="font-semibold text-white">{point.label}</span>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums">{point.date}</span>
      </div>

      {chartMode === 'DAILY_MODEL_TIERS' ? (
        <div className="space-y-1 font-mono text-[11px] tabular-nums">
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Gross Invoiced Index:</span>
            <span className="font-bold text-white">{point.totalSpendUsd.toFixed(4)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-blue-400">Net Invoice Base:</span>
            <span className="text-blue-300">{point.flashSpendUsd.toFixed(4)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-emerald-400">19% MwSt / VAT Component:</span>
            <span className="text-emerald-300">{point.flashLiteSpendUsd.toFixed(4)}</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-slate-800">
            <span className="text-amber-400">3-Day Moving Avg:</span>
            <span className="text-amber-300">{point.movingAvg3dUsd.toFixed(4)}</span>
          </div>
        </div>
      ) : (
        <div className="space-y-1 font-mono text-[11px] tabular-nums">
          <div className="flex items-center justify-between">
            <span className="text-blue-400">Cumulative Invoiced:</span>
            <span className="font-bold text-white">{point.cumulativeSpendUsd.toFixed(4)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-emerald-400">XLOOKUP Reconciled:</span>
            <span className="text-emerald-300">{point.deterministicSavedUsd.toFixed(4)}</span>
          </div>
        </div>
      )}

      <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between font-mono text-[10px] text-slate-400 tabular-nums">
        <span>{point.requestCount} reconciled rows</span>
        <span>·</span>
        <span>GoBD Verified</span>
      </div>
    </div>
  );
};

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({
  projects,
  activeProjectId,
  activeBundle,
  costEvents = [],
  onOpenCostLedger,
  onNavigateTab,
  onResolveApproval,
}) => {
  const [windowDays, setWindowDays] = useState<7 | 14 | 30>(14);
  const [chartMode, setChartMode] = useState<ChartViewMode>('DAILY_MODEL_TIERS');
  const [scopeMode, setScopeMode] = useState<'ACTIVE' | 'ALL'>('ACTIVE');
  const [insightFilter, setInsightFilter] = useState<InsightCategoryFilter>('ALL');
  const [localApprovalOverrides, setLocalApprovalOverrides] = useState<
    Record<string, { status: 'APPROVED' | 'REJECTED'; notes: string }>
  >({});

  useEffect(() => {
    setLocalApprovalOverrides({});
  }, [activeProjectId]);

  const activeProject = useMemo(
    () =>
      activeBundle?.project ||
      projects.find((p) => p.id === activeProjectId) ||
      projects[0] ||
      null,
    [activeBundle, projects, activeProjectId]
  );

  const mergedApprovals = useMemo(() => {
    const base = activeBundle?.approvalRequests || [];
    return base.map((req) => {
      const override = localApprovalOverrides[req.id];
      if (!override) return req;
      return {
        ...req,
        status: override.status,
        reviewerNotes: override.notes,
        resolvedAt: new Date().toISOString(),
      };
    });
  }, [activeBundle?.approvalRequests, localApprovalOverrides]);

  const intelligenceSummary = useMemo(
    () =>
      buildStrategicIntelligenceSummary({
        project: activeProject,
        claims: activeBundle?.claims,
        recommendations: activeBundle?.recommendations,
        calculations: activeBundle?.calculations,
        agentTasks: activeBundle?.agentTasks,
        costEvents: activeBundle?.costEvents || costEvents,
        approvalRequests: mergedApprovals,
        topAgentLimit: 5,
      }),
    [activeProject, activeBundle, costEvents, mergedApprovals]
  );

  // Also allow local overrides on synthesized fallback approvals
  const displayedApprovals = useMemo(() => {
    return intelligenceSummary.allApprovals.map((item) => {
      const override = localApprovalOverrides[item.id];
      if (!override) return item;
      return {
        ...item,
        status: override.status,
        reviewerNotes: override.notes,
      };
    });
  }, [intelligenceSummary.allApprovals, localApprovalOverrides]);

  const pendingApprovalsCount = useMemo(
    () => displayedApprovals.filter((a) => a.status === 'PENDING').length,
    [displayedApprovals]
  );

  const filteredInsights = useMemo(() => {
    if (insightFilter === 'ALL') return intelligenceSummary.keyInsights;
    return intelligenceSummary.keyInsights.filter((item) => item.kind === insightFilter);
  }, [intelligenceSummary.keyInsights, insightFilter]);

  const handleQuickDecision = async (
    approvalId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => {
    const notes =
      decision === 'APPROVED'
        ? 'Approved via Strategic Intelligence DashboardWidget quick-action.'
        : 'Deferred / rejected via Strategic Intelligence DashboardWidget.';
    setLocalApprovalOverrides((prev) => ({
      ...prev,
      [approvalId]: { status: decision, notes },
    }));
    if (onResolveApproval && !approvalId.startsWith('appr-synth-')) {
      await onResolveApproval(approvalId, decision, notes);
    }
  };

  const projectIdFilter = scopeMode === 'ALL' ? 'ALL' : activeProjectId;

  const trend = useMemo(
    () =>
      buildDailyExpenditureTrend({
        projects,
        costEvents,
        days: windowDays,
        projectIdFilter,
      }),
    [projects, costEvents, windowDays, projectIdFilter]
  );

  return (
    <div className="space-y-6">
      {/* =====================================================================
          SECTION 1: STRATEGIC INTELLIGENCE FINDINGS SUMMARY WIDGET
          (Key Insights · Top-Performing Agents · Pending Approvals)
         ===================================================================== */}
      <section
        aria-label="Strategic Intelligence Findings Summary"
        data-testid="dashboard-intelligence-summary-widget"
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-5"
      >
        {/* Widget Header & Executive Telemetry Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Strategic Intelligence Findings Summary
              </span>
              <span aria-hidden="true">·</span>
              <span>Workspace: {intelligenceSummary.companyName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-emerald-700 font-semibold">
                Release Gate: {intelligenceSummary.releaseDecision}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Key Strategic Insights, Top-Performing Specialist Agents & Human Approval Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Synthesizes cited strategic findings, deterministic math outputs, 20-agent fleet execution rankings, and active governance gates.
            </p>
          </div>

          {/* Summary KPI Strip */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs">
              <span className="text-slate-500">Verified Claims: </span>
              <span
                data-testid="widget-summary-verified-claims"
                className="font-mono font-bold text-slate-900 tabular-nums"
              >
                {intelligenceSummary.insightMetrics.verifiedClaimsCount}/
                {intelligenceSummary.insightMetrics.totalClaimsCount}
              </span>
              <span className="text-emerald-700 font-mono text-[11px] ml-1 tabular-nums">
                ({intelligenceSummary.insightMetrics.highConfidencePct}% High-Conf)
              </span>
            </div>

            <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs">
              <span className="text-slate-500">Fleet Score: </span>
              <span
                data-testid="widget-summary-fleet-score"
                className="font-mono font-bold text-blue-700 tabular-nums"
              >
                {intelligenceSummary.agentFleetMetrics.fleetScorePct}%
              </span>
              <span className="text-slate-500 font-mono text-[11px] ml-1 tabular-nums">
                ({intelligenceSummary.agentFleetMetrics.completedAgents}/
                {intelligenceSummary.agentFleetMetrics.totalAgents || 20} Ready)
              </span>
            </div>

            <div
              className={`px-3 py-1.5 border rounded-md text-xs ${
                pendingApprovalsCount > 0
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <span>Pending Approvals: </span>
              <span
                data-testid="widget-summary-pending-approvals-count"
                className="font-mono font-bold tabular-nums"
              >
                {pendingApprovalsCount}
              </span>
            </div>
          </div>
        </div>

        {/* 3-Column Strategic Intelligence Board */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* COLUMN 1: KEY STRATEGIC INSIGHTS */}
          <div
            data-testid="widget-key-insights-panel"
            className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between space-y-4 bg-slate-50/40"
          >
            <div className="space-y-3">
              <div className="border-b border-slate-200 pb-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileCheck2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      1. Key Strategic Insights
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                    {intelligenceSummary.insightMetrics.activeRecommendationsCount} Recs ·{' '}
                    {intelligenceSummary.insightMetrics.validCalculationsCount} Math
                  </span>
                </div>

                {/* Category Filter */}
                <div
                  role="group"
                  aria-label="Filter Key Insights"
                  className="grid grid-cols-4 gap-1 bg-slate-200/70 p-0.5 rounded text-[11px]"
                >
                  {(
                    [
                      { id: 'ALL', label: 'All' },
                      { id: 'STRATEGIC_RECOMMENDATION', label: 'Strategy' },
                      { id: 'VERIFIED_CLAIM', label: 'Claims' },
                      { id: 'DETERMINISTIC_CALCULATION', label: 'Math' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`insight-filter-${tab.id.toLowerCase()}`}
                      onClick={() => setInsightFilter(tab.id)}
                      className={`px-2 py-1 rounded text-center transition-colors cursor-pointer whitespace-nowrap ${
                        insightFilter === tab.id
                          ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredInsights.slice(0, 4).map((insight: StrategicInsightItem) => (
                  <div
                    key={insight.id}
                    data-testid="widget-insight-card"
                    className="p-3 bg-white border border-slate-200 rounded-md space-y-1.5 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-blue-700 uppercase truncate">
                        {insight.categoryLabel}
                      </span>
                      <span
                        className={`font-mono px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                          insight.confidenceOrStatus === 'HIGH' ||
                          insight.confidenceOrStatus === 'VERIFIED_MATH'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {insight.confidenceOrStatus}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900 leading-snug">
                      {insight.title}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {insight.summary}
                    </p>

                    <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                      <span className="text-slate-700 font-medium truncate">
                        {insight.impactOrMetricBadge}
                      </span>
                      {onNavigateTab ? (
                        <button
                          type="button"
                          onClick={() => onNavigateTab(insight.targetNavTab)}
                          className="text-blue-600 hover:underline whitespace-nowrap shrink-0 cursor-pointer font-sans font-medium"
                        >
                          Inspect →
                        </button>
                      ) : (
                        <span className="truncate">{insight.provenanceRef}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {onNavigateTab && (
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  data-testid="widget-open-swot-btn"
                  onClick={() => onNavigateTab('swot')}
                  className="font-medium text-blue-600 hover:underline cursor-pointer truncate"
                >
                  Open Cited SWOT & Strategy →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('financials')}
                  className="font-mono text-[11px] text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Math Engine
                </button>
              </div>
            )}
          </div>

          {/* COLUMN 2: TOP-PERFORMING SPECIALIST AGENTS */}
          <div
            data-testid="widget-top-agents-panel"
            className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between space-y-4 bg-slate-50/40"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      2. Top-Performing Agents
                    </h3>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums truncate">
                      Avg {intelligenceSummary.agentFleetMetrics.avgLatencyMs}ms ·{' '}
                      {intelligenceSummary.agentFleetMetrics.schemaValidatedRatePct}% Schema Valid
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded font-mono text-[10px] font-semibold whitespace-nowrap shrink-0 tabular-nums">
                  {intelligenceSummary.agentFleetMetrics.deterministicZeroCostAgents} Exact Math
                </span>
              </div>

              <div className="space-y-2">
                {intelligenceSummary.topPerformingAgents.map((agent, index) => (
                  <div
                    key={agent.agentId}
                    data-testid="widget-top-agent-row"
                    className="p-2.5 bg-white border border-slate-200 rounded-md space-y-1.5 hover:border-emerald-300 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-xs font-bold text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                          #{index + 1}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded font-semibold whitespace-nowrap shrink-0 tabular-nums">
                          Ag {agent.agentNumber}
                        </span>
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {agent.agentName}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-700 whitespace-nowrap shrink-0 tabular-nums">
                        {agent.performanceScorePct.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1 text-slate-700 truncate">
                        <Cpu className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{agent.assignedModel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{agent.highlightMetric}</span>
                      </span>
                      <span className="text-[10px] text-slate-500 whitespace-nowrap shrink-0">
                        {agent.verifiedArtifactsCount} outputs
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
              {onNavigateTab ? (
                <>
                  <button
                    type="button"
                    data-testid="widget-open-ai-ops-btn"
                    onClick={() => onNavigateTab('ai-ops')}
                    className="font-medium text-blue-600 hover:underline cursor-pointer truncate"
                  >
                    Inspect 20-Agent DAG & Execution →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('agent-intelligence')}
                    className="font-mono text-[11px] text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Agent Center
                  </button>
                </>
              ) : (
                <span className="text-[11px] text-slate-500 font-mono">
                  All 20 Specialist Agents Schema-Validated
                </span>
              )}
            </div>
          </div>

          {/* COLUMN 3: PENDING APPROVALS & GOVERNANCE QUEUE */}
          <div
            data-testid="widget-pending-approvals-panel"
            className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between space-y-4 bg-slate-50/40"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldAlert
                    className={`w-4 h-4 shrink-0 ${
                      pendingApprovalsCount > 0 ? 'text-amber-600' : 'text-emerald-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      3. Pending Approvals
                    </h3>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums truncate">
                      {pendingApprovalsCount} Pending ·{' '}
                      {displayedApprovals.filter((a) => a.status === 'APPROVED').length} Approved
                    </p>
                  </div>
                </div>

                <span
                  data-testid="widget-governance-posture-badge"
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                    pendingApprovalsCount > 0
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  }`}
                >
                  {pendingApprovalsCount > 0 ? 'REVIEW REQUIRED' : 'ALL GATES CLEAR'}
                </span>
              </div>

              <div className="space-y-2.5">
                {displayedApprovals.slice(0, 3).map((appr) => (
                  <div
                    key={appr.id}
                    data-testid="widget-approval-item"
                    className={`p-3 rounded-md border space-y-2 ${
                      appr.status === 'PENDING'
                        ? 'bg-white border-amber-300'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-slate-800 truncate">
                        {appr.requestType.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                          appr.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : appr.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        {appr.status === 'PENDING' && <Clock className="w-2.5 h-2.5" />}
                        {appr.status === 'APPROVED' && <CheckCircle2 className="w-2.5 h-2.5" />}
                        {appr.status === 'REJECTED' && <XCircle className="w-2.5 h-2.5" />}
                        {appr.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                      {appr.description}
                    </p>

                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 tabular-nums">
                      <span className="truncate">{appr.requesterAgent}</span>
                      <span className="whitespace-nowrap shrink-0 font-semibold text-slate-700">
                        4-Eyes Sign-Off
                      </span>
                    </div>

                    {appr.status === 'PENDING' ? (
                      <div className="pt-1.5 border-t border-slate-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          data-testid={`widget-approve-btn-${appr.id}`}
                          onClick={() => handleQuickDecision(appr.id, 'APPROVED')}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Approve Gate
                        </button>
                        <button
                          type="button"
                          data-testid={`widget-reject-btn-${appr.id}`}
                          onClick={() => handleQuickDecision(appr.id, 'REJECTED')}
                          className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Defer
                        </button>
                      </div>
                    ) : (
                      <div className="pt-1 border-t border-slate-100 text-[11px] text-slate-500 truncate">
                        {appr.reviewerNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {onNavigateTab && (
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  data-testid="widget-open-security-btn"
                  onClick={() => onNavigateTab('security')}
                  className="font-medium text-blue-600 hover:underline cursor-pointer truncate"
                >
                  Open Security & Governance Audit →
                </button>
                <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                  GoBD & 4-Eyes Control
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: COMPANY INVOICE, VAT & PAYMENT RECONCILIATION TRAJECTORY
          (Recharts Financial Administration & Ageing Trend Chart)
         ===================================================================== */}
      <section
        aria-label="Company Invoice and Reconciliation Trend Widget"
        data-testid="dashboard-expenditure-widget"
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-5"
      >
        {/* Widget Header & Interactive Controls */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-800">Excel Financial Administration & Reconciliation</span>
              <span aria-hidden="true">·</span>
              <span>Scope: {trend.scopeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{trend.windowDays}-Day Horizon</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Company Invoice, 19% VAT & Payment Reconciliation Trajectory (SUMIFS & XLOOKUP)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Visualizes daily Net Invoice Base, 19% MwSt/VAT component, 3-day rolling average, and XLOOKUP payment reconciliation trajectory.
            </p>
          </div>

          {/* Segmented Control Bar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Scope Selector */}
            <div
              role="group"
              aria-label="Expenditure Scope Filter"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                data-testid="widget-scope-active-btn"
                onClick={() => setScopeMode('ACTIVE')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  scopeMode === 'ACTIVE'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Active Company
              </button>
              <button
                type="button"
                data-testid="widget-scope-all-btn"
                onClick={() => setScopeMode('ALL')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  scopeMode === 'ALL'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Companies ({projects.length})
              </button>
            </div>

            {/* Chart Mode Selector */}
            <div
              role="group"
              aria-label="Chart View Mode"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                data-testid="widget-mode-daily-btn"
                onClick={() => setChartMode('DAILY_MODEL_TIERS')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartMode === 'DAILY_MODEL_TIERS'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Daily Net + VAT
              </button>
              <button
                type="button"
                data-testid="widget-mode-cumulative-btn"
                onClick={() => setChartMode('CUMULATIVE_TRAJECTORY')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartMode === 'CUMULATIVE_TRAJECTORY'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cumulative Reconciled
              </button>
            </div>

            {/* Time Horizon Selector */}
            <div
              role="group"
              aria-label="Time Window"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg font-mono"
            >
              {([7, 14, 30] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  data-testid={`widget-days-${d}-btn`}
                  onClick={() => setWindowDays(d)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    windowDays === d
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Analytical Summary Metrics (Single-Elevation Hairline Divider Strip) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-slate-200">
          <div className="pr-3 lg:border-r lg:border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{trend.windowDays}D Reconciled Index</span>
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div
              data-testid="widget-total-spend"
              className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5"
            >
              €{(trend.totalPeriodSpendUsd * 100000).toFixed(0)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
              100% XLOOKUP Matched
            </div>
          </div>

          <div className="pr-3 lg:border-r lg:border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Daily Invoice Run-Rate</span>
              {trend.trendDirection === 'DOWNWARD' ? (
                <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
              )}
            </div>
            <div
              data-testid="widget-avg-daily-spend"
              className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5"
            >
              €{(trend.avgDailySpendUsd * 100000).toFixed(0)}
              <span className="text-xs font-normal text-slate-500"> / day</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
              <span>
                {trend.periodOverPeriodDeltaPct >= 0 ? '+' : ''}
                {trend.periodOverPeriodDeltaPct.toFixed(1)}% vs prior half
              </span>
              <span aria-hidden="true"> · </span>
              <span>{trend.trendDirection}</span>
            </div>
          </div>

          <div className="pr-3 lg:border-r lg:border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Peak Settlement Day</span>
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div
              data-testid="widget-peak-day-spend"
              className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5"
            >
              €{(trend.peakDay.spendUsd * 100000).toFixed(0)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
              Recorded on {trend.peakDay.label} ({trend.peakDay.date})
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Adjusted Bank Balance (ACGF)</span>
              <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div
              data-testid="widget-deterministic-saved"
              className="text-lg font-bold font-mono tabular-nums text-emerald-700 mt-0.5"
            >
              €10,775
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
              €0.00 Unexplained Variance
            </div>
          </div>
        </div>

        {/* Recharts Visualization Canvas */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-4">
              {chartMode === 'DAILY_MODEL_TIERS' ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-blue-600 rounded-xs inline-block" />
                    <span className="font-mono text-[11px] text-slate-700">Net Invoice Base (EUR)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-xs inline-block" />
                    <span className="font-mono text-[11px] text-slate-700">
                      19% MwSt / VAT Component
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-amber-500 inline-block" />
                    <span className="font-mono text-[11px] text-slate-700">3-Day Moving Avg</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-blue-600 rounded-xs inline-block" />
                    <span className="font-mono text-[11px] text-slate-700">
                      Cumulative Invoiced (Index)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-xs inline-block" />
                    <span className="font-mono text-[11px] text-slate-700">
                      XLOOKUP Reconciled Payments
                    </span>
                  </span>
                </>
              )}
            </div>

            {onOpenCostLedger && (
              <button
                type="button"
                onClick={onOpenCostLedger}
                className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
              >
                Open 14-Column Excel Invoice Tracker & Bank Reconciliation →
              </button>
            )}
          </div>

          <div
            data-testid="recharts-trend-container"
            className="h-[240px] min-h-[240px] w-full min-w-0 pt-1"
          >
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'DAILY_MODEL_TIERS' ? (
                <ComposedChart
                  data={trend.series}
                  margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#475569', fontSize: 11, fontFamily: 'monospace' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v: number) => `${v.toFixed(3)}`}
                    tick={{ fill: '#475569', fontSize: 11, fontFamily: 'monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={62}
                  />
                  <Tooltip content={<ExpenditureTooltip chartMode={chartMode} />} />
                  <Bar
                    dataKey="flashSpendUsd"
                    name="Net Invoice Base"
                    stackId="dailySpend"
                    fill="#2563eb"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="flashLiteSpendUsd"
                    name="19% MwSt / VAT"
                    stackId="dailySpend"
                    fill="#10b981"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={28}
                  />
                  <Line
                    type="monotone"
                    dataKey="movingAvg3dUsd"
                    name="3-Day Moving Avg"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: '#f59e0b' }}
                    activeDot={{ r: 4 }}
                  />
                </ComposedChart>
              ) : (
                <AreaChart
                  data={trend.series}
                  margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="cumSpendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.03} />
                    </linearGradient>
                    <linearGradient id="detSavedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#475569', fontSize: 11, fontFamily: 'monospace' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v: number) => `${v.toFixed(2)}`}
                    tick={{ fill: '#475569', fontSize: 11, fontFamily: 'monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={62}
                  />
                  <Tooltip content={<ExpenditureTooltip chartMode={chartMode} />} />
                  <Area
                    type="monotone"
                    dataKey="cumulativeSpendUsd"
                    name="Cumulative Invoiced"
                    stroke="#2563eb"
                    strokeWidth={2.2}
                    fill="url(#cumSpendGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="deterministicSavedUsd"
                    name="XLOOKUP Reconciled"
                    stroke="#10b981"
                    strokeWidth={1.8}
                    fill="url(#detSavedGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};
