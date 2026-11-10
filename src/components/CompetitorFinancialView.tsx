import React, { useState } from 'react';
import { ProjectBundleData } from './DashboardView';
import { Calculator, Download, Sliders } from 'lucide-react';

interface CompetitorWorkspaceProps {
  bundle: ProjectBundleData;
}

export const CompetitorWorkspaceView: React.FC<CompetitorWorkspaceProps> = ({ bundle }) => {
  const { company, competitors } = bundle;
  const ind = company?.industryStructure;

  const capabilityKeys =
    competitors.length > 0 ? Object.keys(competitors[0].coreCapabilities || {}) : [];

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-slate-200">
        <div className="text-xs text-slate-500 flex items-center gap-2 mb-1">
          <span>Agent 7: Competitor Discovery Analyst</span>
          <span aria-hidden="true">·</span>
          <span>Agent 8: Competitive Benchmarking Analyst</span>
          <span aria-hidden="true">·</span>
          <span>Agent 9: Industry Structure Analyst</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Competitor Workspace & Industry Structure</h1>
        <p className="text-xs text-slate-600 mt-1">
          Normalized comparison across pricing, ACV positioning, market share, defensibility moats, and inclusion criteria.
        </p>
      </div>

      {/* Competitor Benchmarking Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Side-by-Side Competitive Benchmarking ({competitors.length} Evaluated Peers)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each competitor includes explicit inclusion criteria and potential omission notes.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Competitor & Classification</th>
                <th className="py-3 px-4 text-right">Est. Revenue ($M)</th>
                <th className="py-3 px-4 text-right">Segment Share (%)</th>
                <th className="py-3 px-4">Pricing & ACV Positioning</th>
                <th className="py-3 px-4">Inclusion Criteria & Omission Note</th>
                <th className="py-3 px-6">Defensibility & Differentiation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {competitors.map((comp) => (
                <tr key={comp.id} className="hover:bg-slate-50">
                  <td className="py-4 px-6 align-top">
                    <div className="font-bold text-slate-900 text-sm">{comp.name}</div>
                    <div className="text-slate-500 mt-0.5">
                      {comp.classification} · {comp.website}
                    </div>
                  </td>
                  <td className="py-4 px-4 align-top text-right font-mono tabular-nums font-semibold text-slate-900">
                    {comp.estimatedRevenueUsd
                      ? `$${(comp.estimatedRevenueUsd / 1_000_000).toFixed(0)}M`
                      : 'N/A'}
                  </td>
                  <td className="py-4 px-4 align-top text-right font-mono tabular-nums font-semibold text-blue-700">
                    {comp.marketSharePct !== null ? `${comp.marketSharePct}%` : 'N/A'}
                  </td>
                  <td className="py-4 px-4 align-top text-slate-700 max-w-xs">
                    <div>{comp.pricingPosition}</div>
                    <div className="text-slate-400 mt-1">
                      Segments: {comp.targetSegments.join(' · ')}
                    </div>
                  </td>
                  <td className="py-4 px-4 align-top text-slate-600 max-w-xs">
                    <div>
                      <span className="font-semibold text-slate-800">Included:</span> {comp.inclusionCriteria}
                    </div>
                    <div className="text-slate-500 mt-1">
                      <span className="font-semibold text-slate-700">Omission Note:</span> {comp.potentialOmissionsNote}
                    </div>
                  </td>
                  <td className="py-4 px-6 align-top text-slate-600 max-w-sm">
                    <div className="text-slate-900 font-medium">{comp.keyDifferentiation}</div>
                    <div className="text-slate-500 mt-1">Moat: {comp.defensibilityMoat}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Capability Comparison Matrix */}
      {capabilityKeys.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Normalized Capability Matrix</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Evaluated across identical enterprise architecture criteria (LEADER · PARITY · LAGGING).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                  <th className="py-3 px-6">Capability Dimension</th>
                  {competitors.map((c) => (
                    <th key={c.id} className="py-3 px-4 text-center">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {capabilityKeys.map((capKey) => (
                  <tr key={capKey} className="hover:bg-slate-50">
                    <td className="py-3 px-6 font-semibold text-slate-900">{capKey}</td>
                    {competitors.map((c) => {
                      const rating = c.coreCapabilities[capKey] || 'PARITY';
                      return (
                        <td key={c.id} className="py-3 px-4 text-center font-mono tabular-nums">
                          <span
                            className={
                              rating === 'LEADER'
                                ? 'font-bold text-emerald-700'
                                : rating === 'LAGGING'
                                  ? 'text-amber-700'
                                  : 'text-slate-600'
                            }
                          >
                            {rating}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Industry Structure (Porter's Five Forces & PESTLE) */}
      {ind && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
              Porter&apos;s Five Forces Analysis (Agent 9)
            </h2>
            <dl className="space-y-3 text-xs">
              {[
                { label: 'Competitive Rivalry', data: ind.competitiveRivalry },
                { label: 'Bargaining Power of Buyers', data: ind.buyerPower },
                { label: 'Bargaining Power of Suppliers', data: ind.supplierPower },
                { label: 'Threat of Substitutes', data: ind.threatOfSubstitutes },
                { label: 'Barriers to Entry', data: ind.barriersToEntry },
              ].map((item, idx) => (
                <div key={idx} className="pb-2.5 border-b border-slate-100 last:border-none">
                  <div className="flex items-center justify-between font-semibold text-slate-900">
                    <span>{item.label}</span>
                    <span className="font-mono tabular-nums text-slate-700">Force: {item.data.rating}</span>
                  </div>
                  <p className="text-slate-600 mt-1">{item.data.rationale}</p>
                </div>
              ))}
            </dl>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
              PESTLE Macro-Environmental Factors
            </h2>
            <div className="space-y-3 text-xs">
              {ind.pestleFactors.map((p: any, idx: number) => (
                <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="font-semibold text-slate-900">
                    {p.category} · {p.factor}
                  </div>
                  <p className="text-slate-600 mt-1">{p.impact}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface FinancialAnalysisProps {
  bundle: ProjectBundleData;
  onRunCalculation: (formulaId: string, params: Record<string, any>) => Promise<void>;
  isSubmitting: boolean;
}

export const FinancialAnalysisView: React.FC<FinancialAnalysisProps> = ({
  bundle,
  onRunCalculation,
  isSubmitting,
}) => {
  const { project, metrics, calculations } = bundle;

  // Interactive Scenario & Sensitivity Inputs
  const scenarioCalc = calculations.find((c) => c.formulaId === 'SCENARIO_SENSITIVITY');
  const [baseRevenue, setBaseRevenue] = useState<number>(
    Number(scenarioCalc?.inputs?.baseRevenue || 1670.0)
  );
  const [baseGrowthRatePct, setBaseGrowthRatePct] = useState<number>(
    Number(scenarioCalc?.inputs?.baseGrowthRatePct || 26.5)
  );
  const [baseOperatingMarginPct, setBaseOperatingMarginPct] = useState<number>(
    Number(scenarioCalc?.inputs?.baseOperatingMarginPct || 14.5)
  );
  const [years, setYears] = useState<number>(Number(scenarioCalc?.inputs?.years || 3));

  // Interactive Unit Economics Inputs
  const ueCalc = calculations.find((c) => c.formulaId === 'UNIT_ECONOMICS');
  const [arpaMonthly, setArpaMonthly] = useState<number>(
    Number(ueCalc?.inputs?.arpaMonthly || 9833)
  );
  const [grossMarginDecimal, setGrossMarginDecimal] = useState<number>(
    Number(ueCalc?.inputs?.grossMarginDecimal || 0.77)
  );
  const [monthlyChurnDecimal, setMonthlyChurnDecimal] = useState<number>(
    Number(ueCalc?.inputs?.monthlyChurnDecimal || 0.0085)
  );
  const [cac, setCac] = useState<number>(Number(ueCalc?.inputs?.cac || 136000));

  const handleRunScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRunCalculation('SCENARIO_SENSITIVITY', {
      baseRevenue: Number(baseRevenue),
      baseGrowthRatePct: Number(baseGrowthRatePct),
      baseOperatingMarginPct: Number(baseOperatingMarginPct),
      years: Number(years),
      currency: 'USD ($M)',
      period: `${years}-Year Horizon`,
      geographicScope: project.geographicMarket,
    });
  };

  const handleRunUnitEconomics = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRunCalculation('UNIT_ECONOMICS', {
      arpaMonthly: Number(arpaMonthly),
      grossMarginDecimal: Number(grossMarginDecimal),
      monthlyChurnDecimal: Number(monthlyChurnDecimal),
      cac: Number(cac),
      currency: 'USD',
      period: project.timePeriod,
      geographicScope: project.geographicMarket,
    });
  };

  const handleExportCalculations = () => {
    const blob = new Blob([JSON.stringify(calculations, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.companyName.toLowerCase().replace(/\s+/g, '-')}-deterministic-calculations.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 flex items-center gap-2 mb-1">
            <span>Agent 12: Financial Analyst</span>
            <span aria-hidden="true">·</span>
            <span>Agent 13: Unit Economics Analyst</span>
            <span aria-hidden="true">·</span>
            <span>Agent 14: Scenario & Sensitivity Analyst</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Deterministic Financial Analysis & Unit Economics
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Every calculation is executed by the deterministic calculation engine (v1.2.0) with typed input validation and reproducible hashing.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCalculations}
          className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Calculation Details (JSON)</span>
        </button>
      </div>

      {/* Audited vs Reported vs Estimate vs Hypothesis Metrics Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Canonical Financial & Operational Metrics Registry ({metrics.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Strictly distinguishes AUDITED values, COMPANY_REPORTED figures, independent ESTIMATES, and explicit HYPOTHESES.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                <th className="py-3 px-6">Metric Name</th>
                <th className="py-3 px-4 text-right">Value & Unit</th>
                <th className="py-3 px-4">Period & Scope</th>
                <th className="py-3 px-4">Evidence Classification</th>
                <th className="py-3 px-6">Provenance & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {metrics.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-6 font-semibold text-slate-900">{m.metricName}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                    {m.currency === 'USD' && m.unit !== '%' ? '$' : ''}
                    {m.value.toLocaleString()} {m.unit === 'Exact' ? '' : m.unit}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600">
                    {m.period} · {m.geography}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums font-semibold">
                    <span
                      className={
                        m.valueClassification === 'AUDITED'
                          ? 'text-emerald-700'
                          : m.valueClassification === 'HYPOTHESIS'
                            ? 'text-amber-700'
                            : 'text-slate-800'
                      }
                    >
                      {m.valueClassification}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-slate-600">
                    <span className="font-mono text-slate-800">{m.sourceId}</span> · {m.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Unit Economics Calculator */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-blue-600" />
              <span>Interactive Unit Economics Calculator (Agent 13)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Computes LTV, LTV/CAC Ratio, Monthly Gross Contribution, and CAC Payback Months deterministically.
            </p>
          </div>
          {ueCalc && (
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {ueCalc.reproducibleHash}
            </span>
          )}
        </div>

        <form onSubmit={handleRunUnitEconomics} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label htmlFor="ue-arpa" className="block text-xs font-semibold text-slate-700 mb-1">
              Monthly ARPA ($)
            </label>
            <input
              id="ue-arpa"
              type="number"
              min="10"
              value={arpaMonthly}
              onChange={(e) => setArpaMonthly(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="ue-gm" className="block text-xs font-semibold text-slate-700 mb-1">
              Gross Margin (0–1)
            </label>
            <input
              id="ue-gm"
              type="number"
              step="0.01"
              min="0.05"
              max="0.99"
              value={grossMarginDecimal}
              onChange={(e) => setGrossMarginDecimal(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="ue-churn" className="block text-xs font-semibold text-slate-700 mb-1">
              Monthly Logo Churn (0–1)
            </label>
            <input
              id="ue-churn"
              type="number"
              step="0.0005"
              min="0.001"
              max="0.5"
              value={monthlyChurnDecimal}
              onChange={(e) => setMonthlyChurnDecimal(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="ue-cac" className="block text-xs font-semibold text-slate-700 mb-1">
              Customer Acquisition Cost ($)
            </label>
            <input
              id="ue-cac"
              type="number"
              min="100"
              value={cac}
              onChange={(e) => setCac(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Run Unit Economics
            </button>
          </div>
        </form>

        {ueCalc && ueCalc.status === 'VALID' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-100">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">Customer Lifetime Value (LTV)</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
                ${Number(ueCalc.outputs.ltv).toLocaleString()}
              </div>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">LTV / CAC Ratio</div>
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 mt-1">
                {ueCalc.outputs.ltvToCacRatio}x
              </div>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">CAC Payback Period</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
                {ueCalc.outputs.paybackMonths} Months
              </div>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">Implied Customer Tenure</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
                {ueCalc.outputs.impliedCustomerLifetimeMonths} Months
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Scenario & Sensitivity Modelling (Agent 14) */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <span>Scenario & 5x5 Sensitivity Modelling (Agent 14)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Models conditional Downside, Base, and Upside cases using explicit assumptions (not unconditional point forecasts).
            </p>
          </div>
        </div>

        <form onSubmit={handleRunScenario} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label htmlFor="scen-rev" className="block text-xs font-semibold text-slate-700 mb-1">
              Baseline Revenue ($M)
            </label>
            <input
              id="scen-rev"
              type="number"
              step="0.1"
              value={baseRevenue}
              onChange={(e) => setBaseRevenue(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="scen-growth" className="block text-xs font-semibold text-slate-700 mb-1">
              Base Growth Rate (%)
            </label>
            <input
              id="scen-growth"
              type="number"
              step="0.5"
              value={baseGrowthRatePct}
              onChange={(e) => setBaseGrowthRatePct(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="scen-margin" className="block text-xs font-semibold text-slate-700 mb-1">
              Base Operating Margin (%)
            </label>
            <input
              id="scen-margin"
              type="number"
              step="0.5"
              value={baseOperatingMarginPct}
              onChange={(e) => setBaseOperatingMarginPct(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="scen-years" className="block text-xs font-semibold text-slate-700 mb-1">
              Horizon (Years)
            </label>
            <input
              id="scen-years"
              type="number"
              min="1"
              max="10"
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Run Scenario Calculation
            </button>
          </div>
        </form>

        {scenarioCalc?.scenarios && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['downside', 'base', 'upside'] as const).map((key) => {
              const s = scenarioCalc.scenarios[key];
              return (
                <div key={key} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900">{s.label}</div>
                  <div className="text-xs text-slate-500 font-mono">{s.assumptions}</div>
                  <div className="pt-2 flex items-baseline justify-between">
                    <span className="text-xs text-slate-600">Projected Revenue:</span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                      ${s.primaryMetric.toLocaleString()}M
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-600">Projected Operating Profit:</span>
                    <span className="text-sm font-semibold font-mono tabular-nums text-blue-700">
                      ${s.netOutcome.toLocaleString()}M
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 5x5 Sensitivity Grid */}
        {scenarioCalc?.sensitivityMatrix && (
          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold text-slate-800">
              2D Sensitivity Matrix: Projected Operating Profit ($M) across Growth Rate (Rows) vs Operating Margin (Columns)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs font-mono tabular-nums border border-slate-200">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-2 px-3 text-left">Growth \ Margin</th>
                    {scenarioCalc.sensitivityMatrix.yValues.map((m: number) => (
                      <th key={m} className="py-2 px-3">
                        {m}% Margin
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {scenarioCalc.sensitivityMatrix.xValues.map((gx: number) => (
                    <tr key={gx} className="hover:bg-slate-50">
                      <td className="py-2 px-3 text-left font-semibold text-slate-900 bg-slate-50/60">
                        {gx}% CAGR
                      </td>
                      {scenarioCalc.sensitivityMatrix.yValues.map((my: number) => {
                        const cell = scenarioCalc.sensitivityMatrix.grid.find(
                          (c: any) => c.x === gx && c.y === my
                        );
                        const isCenter =
                          gx === scenarioCalc.sensitivityMatrix.xValues[2] &&
                          my === scenarioCalc.sensitivityMatrix.yValues[2];
                        return (
                          <td
                            key={my}
                            className={`py-2 px-3 ${
                              isCenter ? 'bg-blue-50 font-bold text-blue-900' : 'text-slate-700'
                            }`}
                          >
                            ${cell ? cell.outcome.toLocaleString() : '0'}M
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Complete Deterministic Calculation Ledger */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Deterministic Formula Registry & Audit Ledger ({calculations.length} Executed Calculations)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Every formula stores inputs, outputs, units, currency, period, assumptions, and reproducible FNV-1a hash.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                <th className="py-3 px-6">Formula & Expression</th>
                <th className="py-3 px-4">Typed Inputs</th>
                <th className="py-3 px-4">Deterministic Outputs</th>
                <th className="py-3 px-4">Scope & Version</th>
                <th className="py-3 px-6 text-right">Status & Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {calculations.map((calc) => (
                <tr key={calc.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-6 align-top">
                    <div className="font-semibold text-slate-900">{calc.formulaName}</div>
                    <div className="font-mono text-slate-500 mt-0.5">{calc.expression}</div>
                  </td>
                  <td className="py-3.5 px-4 align-top font-mono tabular-nums text-slate-600">
                    {Object.entries(calc.inputs).map(([k, v]) => (
                      <div key={k}>
                        {k}: <span className="text-slate-900">{String(v)}</span>
                      </div>
                    ))}
                  </td>
                  <td className="py-3.5 px-4 align-top font-mono tabular-nums text-slate-800">
                    {Object.entries(calc.outputs).map(([k, v]) => (
                      <div key={k}>
                        {k}: <span className="font-semibold text-blue-700">{String(v)}</span>
                      </div>
                    ))}
                  </td>
                  <td className="py-3.5 px-4 align-top text-slate-600">
                    <div>
                      {calc.currency} · {calc.period}
                    </div>
                    <div className="font-mono text-slate-400 mt-0.5">
                      {calc.formulaVersion} · {calc.geographicScope}
                    </div>
                  </td>
                  <td className="py-3.5 px-6 align-top text-right font-mono tabular-nums">
                    <div className="font-semibold text-emerald-700">{calc.status}</div>
                    <div className="text-slate-400 mt-0.5">{calc.reproducibleHash}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
