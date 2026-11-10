import React, { useEffect, useState } from 'react';
import { ProjectBundleData } from './DashboardView';
import { Claim } from '../types/intelligence';
import {
  AlertTriangle,
  ArrowRightLeft,
  BarChart3,
  Calculator,
  CheckCircle2,
  GitCompare,
  Layers,
  RefreshCw,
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
  buildHistoricalStrategyBaselines,
  compareCurrentVsHistoricalStrategy,
  loadPersistedCSuiteState,
  StrategicPlanSnapshot,
  UNIVERSAL_REPO_PRESETS,
} from '../lib/universalRepoStrategyEngine';

interface SwotStrategyProps {
  bundle: ProjectBundleData;
  onChallengeClaim: (
    claimId: string,
    payload: {
      challengeReason: string;
      updatedSupportingPassage?: string;
      reclassifyAsHypothesis?: boolean;
    }
  ) => Promise<void>;
  onOpenCSuiteStudio?: () => void;
  isSubmitting: boolean;
}

type SwotLayoutMode = 'SPLIT_AND_SWOT' | 'SPLIT_ONLY' | 'SWOT_ONLY';

export const SwotStrategyView: React.FC<SwotStrategyProps> = ({
  bundle,
  onChallengeClaim,
  onOpenCSuiteStudio,
  isSubmitting,
}) => {
  const { project, claims, recommendations, reportVersions, calculations } = bundle;
  const [selectedReportIdx, setSelectedReportIdx] = useState(0);
  const [challengingClaim, setChallengingClaim] = useState<Claim | null>(null);
  const [challengeReason, setChallengeReason] = useState('');
  const [reclassifyAsHypothesis, setReclassifyAsHypothesis] = useState(true);
  const [layoutMode, setLayoutMode] = useState<SwotLayoutMode>('SPLIT_AND_SWOT');

  // Load persisted CEO, CFO, COO, CPO inputs for the active project
  const [persistedState, setPersistedState] = useState(() =>
    loadPersistedCSuiteState(project.id, UNIVERSAL_REPO_PRESETS[0].csuiteDefaultInputs)
  );

  const [customSnapshots, setCustomSnapshots] = useState<StrategicPlanSnapshot[]>([]);
  const [selectedBaselineId, setSelectedBaselineId] = useState<string>(
    `${project.id}-hist-v1.0`
  );
  const [snapshotBanner, setSnapshotBanner] = useState<string | null>(null);

  useEffect(() => {
    const local = loadPersistedCSuiteState(
      project.id,
      UNIVERSAL_REPO_PRESETS[0].csuiteDefaultInputs
    );
    setPersistedState(local);
    setSelectedBaselineId(`${project.id}-hist-v1.0`);

    fetch(`/api/projects/${encodeURIComponent(project.id)}/csuite-state`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.persistedCSuiteState && !local.isPersisted) {
          setPersistedState({
            record: data.persistedCSuiteState,
            isPersisted: Boolean(data.isPersisted),
          });
        }
      })
      .catch(() => {});
  }, [project.id, calculations.length]);

  const historicalBaselines = [
    ...customSnapshots,
    ...buildHistoricalStrategyBaselines(project.id, persistedState.record.csuiteInputs),
  ];

  const activeHistoricalBaseline =
    historicalBaselines.find((b) => b.snapshotId === selectedBaselineId) ||
    historicalBaselines[0];

  const comparison = compareCurrentVsHistoricalStrategy({
    projectId: project.id,
    currentInputs: persistedState.record.csuiteInputs,
    historicalSnapshot: activeHistoricalBaseline,
    calculations,
  });

  const { historicalPlan, currentPlan, deltas, resourceAllocationDiffs, executiveShiftSynthesis } =
    comparison;

  const handleCaptureCurrentAsHistoricalBaseline = () => {
    const newId = `${project.id}-hist-custom-${Date.now()}`;
    const captured: StrategicPlanSnapshot = {
      ...currentPlan,
      snapshotId: newId,
      versionLabel: `Captured Baseline (Rev v${persistedState.record.revisionNumber} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      recordedAt: new Date().toISOString(),
      isHistoricalBaseline: true,
      planTitle: `Captured Project Strategy Snapshot (Rev v${persistedState.record.revisionNumber})`,
    };
    setCustomSnapshots((prev) => [captured, ...prev]);
    setSelectedBaselineId(newId);
    setSnapshotBanner(
      `Captured Current Strategic Plan (Net ROI ${currentPlan.roiMetrics.netStrategicRoiPct}%) as a selectable Historical Baseline.`
    );
  };

  const chartData = resourceAllocationDiffs.map((item) => ({
    name: item.roleOwner + ': ' + item.categoryLabel.split(',')[0],
    historicalPct: item.historicalSharePct,
    currentPct: item.currentSharePct,
    historicalUsdM: item.historicalBudgetUsdM,
    currentUsdM: item.currentBudgetUsdM,
  }));

  const strengths = claims.filter((c) => c.category === 'SWOT_STRENGTH');
  const weaknesses = claims.filter((c) => c.category === 'SWOT_WEAKNESS');
  const opportunities = claims.filter((c) => c.category === 'SWOT_OPPORTUNITY');
  const threats = claims.filter((c) => c.category === 'SWOT_THREAT');

  const activeReport = reportVersions[selectedReportIdx] || reportVersions[0];

  const handleSubmitChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengingClaim) return;
    await onChallengeClaim(challengingClaim.id, {
      challengeReason:
        challengeReason.trim() || 'User challenged claim provenance for independent re-audit',
      reclassifyAsHypothesis,
    });
    setChallengingClaim(null);
    setChallengeReason('');
  };

  const renderQuadrant = (title: string, subtitle: string, items: Claim[]) => (
    <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
      <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {items.length} Finding{items.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="font-mono font-semibold text-slate-800 flex flex-wrap items-center gap-1.5">
                <span className="whitespace-nowrap">{item.id}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{item.evidenceType}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Confidence: {item.confidence}</span>
              </div>
              <span className="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                {item.verificationStatus}
              </span>
            </div>

            <p className="text-sm font-medium text-slate-900 leading-snug">{item.claimText}</p>

            <div className="text-xs text-slate-600 italic bg-white p-2.5 rounded border border-slate-200">
              Supporting Passage: &ldquo;{item.supportingPassage}&rdquo;
            </div>

            {item.contradictoryEvidence && (
              <div className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded border border-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Contradictory Evidence Surfaced: {item.contradictoryEvidence}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
              <span>
                Cited Sources:{' '}
                <span className="font-mono text-blue-700">{item.sourceIds.join(' · ')}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setChallengingClaim(item);
                  setChallengeReason('');
                }}
                className="text-xs font-medium text-slate-700 hover:text-blue-700 underline cursor-pointer"
              >
                Challenge / Re-Audit Claim
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header & View Mode Switcher */}
      <div className="pb-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mb-1 font-mono">
            <span>Agent 15: SWOT Analyst</span>
            <span aria-hidden="true">·</span>
            <span>Agent 16: Strategic Recommendation Analyst</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 font-semibold">
              C-Suite Strategy Calculation Engine (Rev v{persistedState.record.revisionNumber})
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Split-Screen Strategic Plan Comparison, ROI Deltas & Evidence-Backed SWOT
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Compare the Current Strategic Plan (fed by persistent CEO, CFO, COO & CPO calculator inputs) against Historical Project Strategies to inspect shifts in ROI and resource allocation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="SWOT & Strategy View Mode"
            className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg text-xs"
          >
            <button
              type="button"
              data-testid="mode-split-and-swot"
              onClick={() => setLayoutMode('SPLIT_AND_SWOT')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                layoutMode === 'SPLIT_AND_SWOT'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Split-Screen + SWOT
            </button>
            <button
              type="button"
              data-testid="mode-split-only"
              onClick={() => setLayoutMode('SPLIT_ONLY')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                layoutMode === 'SPLIT_ONLY'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Split-Screen Only
            </button>
            <button
              type="button"
              data-testid="mode-swot-only"
              onClick={() => setLayoutMode('SWOT_ONLY')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                layoutMode === 'SWOT_ONLY'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              SWOT Matrix Only
            </button>
          </div>

          {onOpenCSuiteStudio && (
            <button
              type="button"
              data-testid="open-csuite-calculator-from-swot-btn"
              onClick={onOpenCSuiteStudio}
              className="px-3.5 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Adjust C-Suite Inputs</span>
            </button>
          )}
        </div>
      </div>

      {/* ====================================================================
          SPLIT-SCREEN CURRENT VS. HISTORICAL STRATEGY COMPARISON VIEW
         ==================================================================== */}
      {layoutMode !== 'SWOT_ONLY' && (
        <section
          data-testid="swot-strategy-split-screen"
          aria-label="Split-Screen Current vs Historical Strategic Plan Comparison"
          className="space-y-6"
        >
          {/* Top Control Bar for Historical Baseline Selection & Snapshot Capture */}
          <div className="bg-slate-950 text-white border border-slate-800 rounded-lg p-5 space-y-4">
            <div className="flex flex-col gap-3 border-b border-slate-800 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-emerald-400 font-semibold inline-flex items-center gap-1.5">
                    <GitCompare className="w-3.5 h-3.5" />
                    <span>SPLIT-SCREEN STRATEGY COMPARISON ENGINE</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-300">Active Target: {project.companyName}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {persistedState.isPersisted
                    ? `Persisted C-Suite State v${persistedState.record.revisionNumber}`
                    : `Default C-Suite Baseline v${persistedState.record.revisionNumber}`}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="text-lg font-bold text-white">
                  Current Strategic Plan vs. Historical Project Strategy — ROI & Resource Allocation Diff
                </h2>

                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-md px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="historical-baseline-select"
                      className="text-xs font-mono text-slate-300 whitespace-nowrap"
                    >
                      Compare Current Plan Against Historical Baseline:
                    </label>
                    <select
                      id="historical-baseline-select"
                      data-testid="historical-baseline-select"
                      value={activeHistoricalBaseline.snapshotId}
                      onChange={(e) => setSelectedBaselineId(e.target.value)}
                      className="px-3 py-1.5 text-xs font-mono bg-slate-950 text-white border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {historicalBaselines.map((b) => (
                        <option key={b.snapshotId} value={b.snapshotId}>
                          {b.versionLabel} (ROI: {b.roiMetrics.netStrategicRoiPct}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    data-testid="capture-historical-snapshot-btn"
                    onClick={handleCaptureCurrentAsHistoricalBaseline}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-500 text-slate-950 rounded-md hover:bg-emerald-400 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Capture Current as Baseline</span>
                  </button>
                </div>
              </div>
            </div>

            {snapshotBanner && (
              <div
                role="status"
                className="p-3 bg-emerald-950/90 border border-emerald-700 rounded-md text-xs font-mono text-emerald-200 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{snapshotBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSnapshotBanner(null)}
                  className="text-[11px] underline text-emerald-300 hover:text-white cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Executive ROI & C-Suite Delta Strip */}
            <div
              data-testid="strategy-roi-delta-strip"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>NET STRATEGIC ROI DELTA</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-semibold ${
                      deltas.netRoiDeltaPct >= 0
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {deltas.netRoiDeltaPct >= 0 ? '+' : ''}
                    {deltas.netRoiDeltaPct}% ROI
                  </span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-white">
                  {currentPlan.roiMetrics.netStrategicRoiPct}%{' '}
                  <span className="text-xs font-normal text-slate-400">
                    vs {historicalPlan.roiMetrics.netStrategicRoiPct}%
                  </span>
                </div>
                <div className="text-[11px] font-mono text-emerald-400 tabular-nums">
                  Annual Value: ${currentPlan.roiMetrics.expectedAnnualValueUsdM}M (
                  {deltas.expectedAnnualValueDeltaUsdM >= 0 ? '+' : ''}$
                  {deltas.expectedAnnualValueDeltaUsdM}M/yr)
                </div>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>CFO · LTV:CAC & PAYBACK SHIFT</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-semibold ${
                      deltas.paybackPeriodDeltaMonths <= 0
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {deltas.paybackPeriodDeltaMonths > 0 ? '+' : ''}
                    {deltas.paybackPeriodDeltaMonths} mo Payback
                  </span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-white">
                  {currentPlan.roiMetrics.ltvToCacRatio}x{' '}
                  <span className="text-xs font-normal text-slate-400">
                    vs {historicalPlan.roiMetrics.ltvToCacRatio}x LTV:CAC
                  </span>
                </div>
                <div className="text-[11px] font-mono text-blue-300 tabular-nums">
                  EBITDA Margin: {currentPlan.roiMetrics.ebitdaMarginPct}% (
                  {deltas.ebitdaMarginDeltaPct >= 0 ? '+' : ''}
                  {deltas.ebitdaMarginDeltaPct}%)
                </div>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>CEO · 3-YR ARR CAGR & VALUATION</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-semibold ${
                      deltas.threeYearCagrDeltaPct >= 0
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {deltas.threeYearCagrDeltaPct >= 0 ? '+' : ''}
                    {deltas.threeYearCagrDeltaPct}% CAGR
                  </span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-white">
                  ${currentPlan.roiMetrics.impliedValuationUsdB}B{' '}
                  <span className="text-xs font-normal text-slate-400">
                    vs ${historicalPlan.roiMetrics.impliedValuationUsdB}B
                  </span>
                </div>
                <div className="text-[11px] font-mono text-emerald-400 tabular-nums">
                  3-Yr CAGR: {currentPlan.roiMetrics.threeYearArrCagrPct}% (vs{' '}
                  {historicalPlan.roiMetrics.threeYearArrCagrPct}%)
                </div>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>COO & CPO · OPS & NRR LIFT</span>
                  <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold">
                    {deltas.nrrLiftDeltaBps >= 0 ? '+' : ''}
                    {deltas.nrrLiftDeltaBps} bps NRR
                  </span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-white">
                  ${currentPlan.roiMetrics.operationalSavingsUsdM}M{' '}
                  <span className="text-xs font-normal text-slate-400">
                    vs ${historicalPlan.roiMetrics.operationalSavingsUsdM}M Saved
                  </span>
                </div>
                <div className="text-[11px] font-mono text-purple-300 tabular-nums">
                  Product NRR Lift: +{currentPlan.roiMetrics.nrrExpansionLiftBps} bps (vs +
                  {historicalPlan.roiMetrics.nrrExpansionLiftBps} bps)
                </div>
              </div>
            </div>
          </div>

          {/* TRUE SPLIT-SCREEN SIDE-BY-SIDE COMPARISON GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LEFT PANE: HISTORICAL PROJECT STRATEGY BASELINE */}
            <div
              data-testid="historical-strategy-pane"
              className="bg-white border border-slate-300 rounded-lg p-6 space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-slate-200 text-slate-800 font-mono text-[11px] font-semibold">
                      <span>HISTORICAL BASELINE STRATEGY</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1.5">
                      {historicalPlan.versionLabel}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      Snapshot Recorded: {new Date(historicalPlan.recordedAt).toLocaleDateString()} · Capital Budget: ${historicalPlan.resourceAllocation.totalCapitalBudgetUsdM}M
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-[11px] text-slate-500">Baseline Net ROI</div>
                    <div className="text-2xl font-bold text-slate-800">
                      {historicalPlan.roiMetrics.netStrategicRoiPct}%
                    </div>
                    <div className="text-[11px] text-slate-500">
                      ${historicalPlan.roiMetrics.expectedAnnualValueUsdM}M / yr Value
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded border border-slate-200">
                  {historicalPlan.executiveSummary}
                </p>

                {/* Historical ROI & Financial Baseline Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                    <div className="text-[10px] text-slate-500">3-Yr ARR CAGR</div>
                    <div className="text-sm font-bold text-slate-800 mt-0.5">
                      {historicalPlan.roiMetrics.threeYearArrCagrPct}%
                    </div>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                    <div className="text-[10px] text-slate-500">LTV : CAC</div>
                    <div className="text-sm font-bold text-slate-800 mt-0.5">
                      {historicalPlan.roiMetrics.ltvToCacRatio}x
                    </div>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                    <div className="text-[10px] text-slate-500">CAC Payback</div>
                    <div className="text-sm font-bold text-slate-800 mt-0.5">
                      {historicalPlan.roiMetrics.paybackPeriodMonths} mo
                    </div>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                    <div className="text-[10px] text-slate-500">Gross Margin</div>
                    <div className="text-sm font-bold text-slate-800 mt-0.5">
                      {historicalPlan.roiMetrics.grossMarginPct}%
                    </div>
                  </div>
                </div>

                {/* Historical Resource Allocation Breakdown */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                    <span>Historical Resource Allocation (${historicalPlan.resourceAllocation.totalCapitalBudgetUsdM}M)</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {historicalPlan.resourceAllocation.allocatedEngineeringFte} Eng FTEs
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {resourceAllocationDiffs.map((item) => (
                      <div
                        key={`hist-${item.categoryId}`}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between font-mono">
                          <span className="font-semibold text-slate-800">
                            [{item.roleOwner}] {item.categoryLabel}
                          </span>
                          <span className="text-slate-700 font-bold tabular-nums">
                            {item.historicalSharePct}% (${item.historicalBudgetUsdM}M)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-slate-500"
                            style={{ width: `${Math.min(100, item.historicalSharePct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Historical Strategic Initiatives */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-800">
                    Historical Strategic Plan Initiatives
                  </div>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                    {historicalPlan.prioritizedInitiatives.map((init) => (
                      <div key={init.id} className="p-3 text-xs flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-800">{init.title}</div>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                            Budget: ${init.allocatedBudgetUsdM}M · Target: {init.kpiTarget}
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="font-bold text-slate-700">{init.expectedRoiPct}% ROI</div>
                          <div className="text-[11px] text-slate-500">
                            ${init.expectedAnnualValueUsdM}M/yr
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT PANE: CURRENT STRATEGIC PLAN (LIVE C-SUITE & 20-AGENT ENGINE) */}
            <div
              data-testid="current-strategy-pane"
              className="bg-white border-2 border-emerald-600 rounded-lg p-6 space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono text-[11px] font-bold">
                      <span>CURRENT STRATEGIC PLAN · LIVE C-SUITE ENGINE</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1.5">
                      {currentPlan.versionLabel}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      Persisted Revision v{persistedState.record.revisionNumber} · Capital Budget: ${currentPlan.resourceAllocation.totalCapitalBudgetUsdM}M (
                      {deltas.totalCapitalBudgetDeltaUsdM >= 0 ? '+' : ''}$
                      {deltas.totalCapitalBudgetDeltaUsdM}M vs Baseline)
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-[11px] text-emerald-700 font-semibold">Current Net ROI</div>
                    <div className="text-2xl font-bold text-emerald-700">
                      {currentPlan.roiMetrics.netStrategicRoiPct}%
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-700">
                      {deltas.netRoiDeltaPct >= 0 ? '+' : ''}
                      {deltas.netRoiDeltaPct}% vs Baseline · ${currentPlan.roiMetrics.expectedAnnualValueUsdM}M/yr
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-800 leading-relaxed bg-emerald-50/70 p-3 rounded border border-emerald-200">
                  {currentPlan.executiveSummary}
                </p>

                {/* Current ROI & Financial Metrics with Deltas */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
                  <div className="p-2.5 bg-emerald-50/50 border border-emerald-200 rounded">
                    <div className="text-[10px] text-slate-600">3-Yr ARR CAGR</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {currentPlan.roiMetrics.threeYearArrCagrPct}%
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold">
                      {deltas.threeYearCagrDeltaPct >= 0 ? '+' : ''}
                      {deltas.threeYearCagrDeltaPct}%
                    </div>
                  </div>
                  <div className="p-2.5 bg-emerald-50/50 border border-emerald-200 rounded">
                    <div className="text-[10px] text-slate-600">LTV : CAC</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {currentPlan.roiMetrics.ltvToCacRatio}x
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold">
                      {deltas.ltvToCacDelta >= 0 ? '+' : ''}
                      {deltas.ltvToCacDelta}x
                    </div>
                  </div>
                  <div className="p-2.5 bg-emerald-50/50 border border-emerald-200 rounded">
                    <div className="text-[10px] text-slate-600">CAC Payback</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {currentPlan.roiMetrics.paybackPeriodMonths} mo
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold">
                      {deltas.paybackPeriodDeltaMonths > 0 ? '+' : ''}
                      {deltas.paybackPeriodDeltaMonths} mo
                    </div>
                  </div>
                  <div className="p-2.5 bg-emerald-50/50 border border-emerald-200 rounded">
                    <div className="text-[10px] text-slate-600">Gross Margin</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {currentPlan.roiMetrics.grossMarginPct}%
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold">
                      {deltas.grossMarginDeltaPct >= 0 ? '+' : ''}
                      {deltas.grossMarginDeltaPct}%
                    </div>
                  </div>
                </div>

                {/* Current Resource Allocation & Shifts */}
                <div className="space-y-3" data-testid="resource-allocation-diff-list">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                    <span>Current Resource Allocation & Capital Shifts (${currentPlan.resourceAllocation.totalCapitalBudgetUsdM}M)</span>
                    <span className="font-mono text-[11px] text-emerald-700">
                      {currentPlan.resourceAllocation.allocatedEngineeringFte} Eng FTEs (
                      {currentPlan.resourceAllocation.allocatedEngineeringFte -
                        historicalPlan.resourceAllocation.allocatedEngineeringFte >=
                      0
                        ? '+'
                        : ''}
                      {currentPlan.resourceAllocation.allocatedEngineeringFte -
                        historicalPlan.resourceAllocation.allocatedEngineeringFte}{' '}
                      FTE)
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {resourceAllocationDiffs.map((item) => (
                      <div
                        key={`curr-${item.categoryId}`}
                        data-testid={`allocation-diff-${item.categoryId}`}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1 font-mono">
                          <span className="font-semibold text-slate-900">
                            [{item.roleOwner}] {item.categoryLabel}
                          </span>
                          <div className="flex items-center gap-2 tabular-nums">
                            <span className="font-bold text-slate-900">
                              {item.currentSharePct}% (${item.currentBudgetUsdM}M)
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                item.categoryId === 'CLOUD_AI_AGENT_INFRA'
                                  ? item.shareDeltaPct <= 0
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                  : item.shareDeltaPct >= 0
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {item.shareDeltaPct >= 0 ? '+' : ''}
                              {item.shareDeltaPct}% ({item.budgetDeltaUsdM >= 0 ? '+' : ''}$
                              {item.budgetDeltaUsdM}M)
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-emerald-600"
                            style={{ width: `${Math.min(100, item.currentSharePct)}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug">
                          {item.strategicRationale}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Current Strategic Initiatives */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-900">
                    Current Strategic Plan Initiatives (C-Suite & 20-Agent Driven)
                  </div>
                  <div className="divide-y divide-slate-200 border border-emerald-200 rounded-md">
                    {currentPlan.prioritizedInitiatives.map((init, idx) => {
                      const histInit = historicalPlan.prioritizedInitiatives[idx];
                      const roiDiff = histInit
                        ? Number((init.expectedRoiPct - histInit.expectedRoiPct).toFixed(1))
                        : 0;
                      const valDiff = histInit
                        ? Number(
                            (init.expectedAnnualValueUsdM - histInit.expectedAnnualValueUsdM).toFixed(
                              2
                            )
                          )
                        : 0;
                      return (
                        <div
                          key={init.id}
                          className="p-3 text-xs flex items-center justify-between gap-2 bg-emerald-50/20"
                        >
                          <div>
                            <div className="font-semibold text-slate-900">{init.title}</div>
                            <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                              Budget: ${init.allocatedBudgetUsdM}M · Target: {init.kpiTarget}
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <div className="font-bold text-emerald-700">
                              {init.expectedRoiPct}% ROI ({roiDiff >= 0 ? '+' : ''}
                              {roiDiff}%)
                            </div>
                            <div className="text-[11px] text-slate-700 font-semibold">
                              ${init.expectedAnnualValueUsdM}M/yr ({valDiff >= 0 ? '+' : ''}$
                              {valDiff}M)
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Comparative Resource Allocation & Executive Shift Synthesis Chart */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-mono text-blue-700 font-semibold">
                  VISUAL RESOURCE ALLOCATION & CAPITAL REDEPLOYMENT CHART
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  Historical Baseline vs. Current Strategic Plan — Capital Allocation ($M USD & Share %)
                </h3>
              </div>
              <div className="text-xs font-mono text-slate-500 tabular-nums">
                Total Envelope: ${historicalPlan.resourceAllocation.totalCapitalBudgetUsdM}M → $
                {currentPlan.resourceAllocation.totalCapitalBudgetUsdM}M
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} unit="$M" />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar
                      dataKey="historicalUsdM"
                      name="Historical Baseline Budget ($M)"
                      fill="#64748b"
                    />
                    <Bar
                      dataKey="currentUsdM"
                      name="Current Strategic Plan Budget ($M)"
                      fill="#059669"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Executive Strategy Shift Synthesis
                </div>
                <div className="space-y-2.5">
                  {executiveShiftSynthesis.map((point, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700 leading-relaxed"
                    >
                      {point}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          EVIDENCE-BACKED SWOT MATRIX, RECOMMENDATIONS & REPORT SYNTHESIS
         ==================================================================== */}
      {layoutMode !== 'SPLIT_ONLY' && (
        <>
          {/* Four-Quadrant SWOT Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderQuadrant(
              'Internal Strengths',
              'Verified internal capabilities, margin structure, and network moats',
              strengths
            )}
            {renderQuadrant(
              'Internal Weaknesses',
              'Evidence-backed capability gaps, migration friction, and segment limitations',
              weaknesses
            )}
            {renderQuadrant(
              'External Opportunities',
              'Regulatory tailwinds, market expansion, and addressable SOM capture wedges',
              opportunities
            )}
            {renderQuadrant(
              'External Threats',
              'Incumbent bundling, pricing compression, and macro-economic risks',
              threats
            )}
          </div>

          {/* Prioritised Strategic Recommendations (Agent 16) */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Prioritised Strategic Initiatives & Validation Metrics (Agent 16)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Each recommendation connects directly to supporting Claim IDs, expected financial value, feasibility, risks, and measurable KPIs.
              </p>
            </div>

            <div className="divide-y divide-slate-200">
              {recommendations.map((rec) => (
                <div key={rec.id} className="p-6 space-y-3 hover:bg-slate-50/60 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono tabular-nums text-xs font-bold text-blue-700">
                        Priority 0{rec.priority}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">{rec.title}</h3>
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      Feasibility: {rec.feasibility} · Horizon: {rec.timeHorizon} · Claims:{' '}
                      {rec.supportingClaimIds.join(', ')}
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{rec.strategicInitiative}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="font-semibold text-slate-800">Expected Strategic Value</div>
                      <div className="font-mono tabular-nums text-emerald-700 font-semibold mt-1">
                        {rec.expectedValueRange}
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="font-semibold text-slate-800">Execution & Market Risks</div>
                      <ul className="list-disc pl-4 text-slate-600 mt-1 space-y-0.5">
                        {rec.keyRisks.map((r: string, idx: number) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="font-semibold text-slate-800">Validation Metrics (KPIs)</div>
                      <ul className="list-disc pl-4 text-slate-600 mt-1 space-y-0.5">
                        {rec.validationMetrics.map((m: string, idx: number) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Executive Synthesis, Contradiction Resolver & Report Versioning (Agent 17) */}
          {activeReport && (
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Executive Narrative & Transparent Contradiction Resolution (Agent 17)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Compare Report Versions to inspect how bounded self-correction resolved conflicting sources and unhedged claims.
                  </p>
                </div>

                {reportVersions.length > 1 && (
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {reportVersions.map((rv, idx) => (
                      <button
                        key={rv.id}
                        type="button"
                        onClick={() => setSelectedReportIdx(idx)}
                        className={`px-3 py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          selectedReportIdx === idx
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Report v{rv.versionNumber}.0 ({rv.releaseDecision})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-700">Executive Summary</div>
                <p className="text-sm text-slate-800 leading-relaxed">{activeReport.executiveSummary}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-700">Integrated Analytical Narrative</div>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {activeReport.integratedNarrative}
                </div>
              </div>

              {activeReport.contradictionsResolved && activeReport.contradictionsResolved.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-slate-200">
                  <div className="text-xs font-semibold text-slate-900">
                    Transparent Contradiction Resolution Ledger ({activeReport.contradictionsResolved.length})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeReport.contradictionsResolved.map((cr: any, idx: number) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                        <div className="font-bold text-slate-900">{cr.topic}</div>
                        <div className="text-slate-600">
                          <span className="font-semibold text-slate-800">Source A:</span> {cr.sourceA}
                        </div>
                        <div className="text-slate-600">
                          <span className="font-semibold text-slate-800">Source B:</span> {cr.sourceB}
                        </div>
                        <div className="pt-1 border-t border-slate-200 text-slate-800">
                          <span className="font-semibold text-blue-700">Synthesis Resolution:</span>{' '}
                          {cr.resolutionExplanation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Challenge Claim / Trigger Bounded Self-Correction Modal */}
      {challengingClaim && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="challenge-claim-title"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 id="challenge-claim-title" className="text-base font-bold text-slate-900">
                Challenge Material Claim & Trigger Repair Loop
              </h3>
              <button
                type="button"
                onClick={() => setChallengingClaim(null)}
                className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
              <div className="font-mono font-semibold text-slate-800">{challengingClaim.id}</div>
              <div className="text-slate-900">{challengingClaim.claimText}</div>
            </div>

            <form onSubmit={handleSubmitChallenge} className="space-y-4">
              <div>
                <label htmlFor="challenge-reason" className="block text-xs font-semibold text-slate-700 mb-1">
                  Audit Challenge Rationale
                </label>
                <textarea
                  id="challenge-reason"
                  rows={2}
                  value={challengeReason}
                  onChange={(e) => setChallengeReason(e.target.value)}
                  placeholder="e.g. Forward-looking assumption requires explicit HYPOTHESIS classification."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="reclassify-hypothesis-checkbox"
                  type="checkbox"
                  checked={reclassifyAsHypothesis}
                  onChange={(e) => setReclassifyAsHypothesis(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <label htmlFor="reclassify-hypothesis-checkbox" className="text-xs text-slate-700">
                  Downgrade confidence to explicit HYPOTHESIS & increment Report Version
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setChallengingClaim(null)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Execute Bounded Repair Loop</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
