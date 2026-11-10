import React, { useState } from 'react';
import { ProjectBundleData } from './DashboardView';
import { Calculator, ExternalLink, FileText, Globe } from 'lucide-react';

interface CompanyWorkspaceProps {
  bundle: ProjectBundleData;
}

export const CompanyWorkspaceView: React.FC<CompanyWorkspaceProps> = ({ bundle }) => {
  const { project, company, sources, extractedDocuments, claims } = bundle;
  const [selectedSourceId, setSelectedSourceId] = useState<string>('ALL');

  const filteredClaims =
    selectedSourceId === 'ALL'
      ? claims
      : claims.filter((c) => c.sourceIds.includes(selectedSourceId));

  if (!company) {
    return (
      <div className="p-8 bg-white border border-slate-200 rounded-lg text-center">
        <p className="text-sm text-slate-600">No company profile extracted yet. Run the research pipeline to populate.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 flex items-center gap-2 mb-1">
            <span>Agent 1: Company Profile Researcher</span>
            <span aria-hidden="true">·</span>
            <span>Agent 2: Website Extraction Specialist</span>
            <span aria-hidden="true">·</span>
            <span>Ownership: {company.ownershipType}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{company.name} — Company & Provenance Workspace</h1>
          <p className="text-xs text-slate-600 mt-1">
            <span>Headquarters: {company.headquarters}</span>
            <span aria-hidden="true"> · </span>
            <span>Scale: {company.employeeBand}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono">{company.officialWebsite}</span>
          </p>
        </div>
      </div>

      {/* Overview & Business Model Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Value Propositions & Customer Segments
          </h2>
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-2">Core Value Propositions</div>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-4">
              {company.valuePropositions.map((vp: string, idx: number) => (
                <li key={idx}>{vp}</li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-700 mb-1.5">Target Customer Segments</div>
            <div className="text-xs text-slate-600">
              {company.primarySegments.join(' · ')}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Business Model & Monetisation Architecture (Agent 11)
          </h2>
          <dl className="space-y-3 text-xs">
            <div>
              <dt className="font-semibold text-slate-700">Pricing & Packaging Summary</dt>
              <dd className="text-slate-600 mt-0.5">{company.pricingModelSummary}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-700">Monetisation & Land-and-Expand Motion</dt>
              <dd className="text-slate-600 mt-0.5">{company.businessModel.monetisationMechanics}</dd>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <dt className="font-semibold text-slate-700">Recurring Revenue Share</dt>
                <dd className="text-base font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {company.businessModel.recurringRevenueSharePct ?? 'N/A'}%
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Retention Profile</dt>
                <dd className="text-slate-600 mt-0.5">{company.businessModel.retentionCharacteristics}</dd>
              </div>
            </div>
          </dl>
        </div>
      </div>

      {/* Product Portfolio Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Product Portfolio & Differentiation Matrix (Agent 10)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Distinguishes verified production capabilities from partially supported roadmap claims.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Product / Suite</th>
                <th className="py-3 px-4">Category & Segment</th>
                <th className="py-3 px-4">Pricing Tier</th>
                <th className="py-3 px-4">Evidence-Backed Differentiation</th>
                <th className="py-3 px-6 text-right">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {company.productPortfolio.map((prod: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="py-3.5 px-6 font-semibold text-slate-900">{prod.name}</td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <div>{prod.category}</div>
                    <div className="text-slate-400 mt-0.5">{prod.targetSegment}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700">{prod.pricingTier}</td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-md">{prod.differentiation}</td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-slate-800">
                    {prod.verificationStatus} · {prod.sourceId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Canonical Sources & Extracted Documents Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Canonical Source Timeline ({sources.length})</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Every source includes retrieval timestamp, SHA-256 content hash, and reliability score.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {sources.map((src) => (
              <div
                key={src.id}
                className="p-3.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-800">{src.id}</span>
                  <span className="font-mono tabular-nums">
                    {src.sourceType} · Reliability: {src.reliabilityScore}/100 · HTTP {src.httpStatus}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900">{src.title}</div>
                <div className="text-xs text-blue-700 font-mono break-all flex items-center gap-1">
                  <Globe className="w-3 h-3 shrink-0" />
                  <span>{src.canonicalUrl}</span>
                </div>
                <div className="text-xs text-slate-500">
                  <span>Published: {src.publishedDate || 'N/A'}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">Retrieved: {src.retrievedAt.slice(0, 19)}Z</span>
                </div>
                <p className="text-xs text-slate-600 pt-1">{src.verificationNotes}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sanitized Document Inspector */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Extracted Documents & Untrusted Data Boundary ({extractedDocuments.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Retrieved text is isolated inside &lt;untrusted_source_data&gt; tags so embedded instructions cannot hijack agents.
            </p>
          </div>

          <div className="space-y-4">
            {extractedDocuments.map((doc) => (
              <div key={doc.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    {doc.structuredMetadata.title}
                  </span>
                  <span className="font-mono tabular-nums">
                    {doc.structuredMetadata.wordCount} words · {doc.structuredMetadata.tablesExtracted} table(s)
                  </span>
                </div>
                <pre className="text-xs font-mono text-slate-700 bg-white p-3 rounded border border-slate-200 whitespace-pre-wrap overflow-x-auto max-h-44">
                  {doc.cleanText}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Claim-to-Source Provenance Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Evidence Provenance Ledger (Agents 3 & 4)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter material claims by source ID to verify verbatim supporting passages and uncertainty labels.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="filter-source-select" className="text-xs font-medium text-slate-600">
              Filter by Source:
            </label>
            <select
              id="filter-source-select"
              value={selectedSourceId}
              onChange={(e) => setSelectedSourceId(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-800 font-mono"
            >
              <option value="ALL">All Sources ({claims.length} Claims)</option>
              {sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} ({s.domain})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Claim ID & Category</th>
                <th className="py-3 px-4">Material Claim</th>
                <th className="py-3 px-4">Supporting Passage & Source IDs</th>
                <th className="py-3 px-6 text-right">Evidence & Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredClaims.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-6 align-top whitespace-nowrap">
                    <div className="font-mono font-semibold text-slate-900">{c.id}</div>
                    <div className="text-slate-500 mt-0.5">{c.category}</div>
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-md">
                    <div className="text-slate-900 font-medium">{c.claimText}</div>
                    {c.contradictoryEvidence && (
                      <div className="text-amber-800 mt-1">
                        Contradictory Evidence Note: {c.contradictoryEvidence}
                      </div>
                    )}
                    <div className="text-slate-500 mt-1">Limitation: {c.limitations}</div>
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-md">
                    <div className="text-slate-600 italic">"{c.supportingPassage}"</div>
                    <div className="font-mono text-slate-500 mt-1">
                      Sources: {c.sourceIds.join(' · ')}
                    </div>
                  </td>
                  <td className="py-3.5 px-6 align-top text-right font-mono tabular-nums whitespace-nowrap">
                    <div className="font-semibold text-slate-900">{c.verificationStatus}</div>
                    <div className="text-slate-500 mt-0.5">
                      {c.evidenceType} · {c.confidence}
                    </div>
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

interface MarketIntelligenceProps {
  bundle: ProjectBundleData;
  onRunCalculation: (formulaId: string, params: Record<string, any>) => Promise<void>;
  isSubmitting: boolean;
}

export const MarketIntelligenceView: React.FC<MarketIntelligenceProps> = ({
  bundle,
  onRunCalculation,
  isSubmitting,
}) => {
  const { project, company } = bundle;
  const mp = company?.marketProfile;

  const [popInput, setPopInput] = useState(180000);
  const [acvInput, setAcvInput] = useState(145000);
  const [samPctInput, setSamPctInput] = useState(50.8);
  const [somPctInput, setSomPctInput] = useState(16.5);
  const [segmentDef, setSegmentDef] = useState(
    'Mid-to-Large Enterprises (500+ employees) adopting consolidated Edge Security & SASE'
  );

  if (!mp) {
    return (
      <div className="p-8 bg-white border border-slate-200 rounded-lg text-center">
        <p className="text-sm text-slate-600">Market intelligence profile not yet available.</p>
      </div>
    );
  }

  const formatBillions = (val: number | null) => {
    if (val === null || val === undefined) return 'N/A';
    if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(2)}B`;
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
    return `$${val.toLocaleString()}`;
  };

  const handleRecalculateMarketSizing = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRunCalculation('TAM_SAM_SOM', {
      totalCustomerPopulation: Number(popInput),
      averageAnnualContractValue: Number(acvInput),
      serviceableSegmentSharePct: Number(samPctInput),
      obtainableCaptureSharePct: Number(somPctInput),
      currency: 'USD',
      period: project.timePeriod,
      geographicScope: project.geographicMarket,
      customerSegmentDefinition: segmentDef,
    });
  };

  const latestMarketCalc = bundle.calculations.find((c) => c.formulaId === 'TAM_SAM_SOM');

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-slate-200">
        <div className="text-xs text-slate-500 flex items-center gap-2 mb-1">
          <span>Agent 5: Market Research Analyst</span>
          <span aria-hidden="true">·</span>
          <span>Agent 6: Market Sizing Analyst</span>
          <span aria-hidden="true">·</span>
          <span>Methodology: {mp.sizingMethodology}</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Market Intelligence & Bottom-Up Sizing</h1>
        <p className="text-xs text-slate-600 mt-1">Defined Market Scope: {mp.definedMarket}</p>
      </div>

      {/* TAM / SAM / SOM Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="text-xs text-slate-500">Total Addressable Market (TAM)</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatBillions(Number(latestMarketCalc?.outputs?.TAM ?? mp.TAM_Usd))}
          </div>
          <p className="text-xs text-slate-600 mt-2">
            100% of defined target enterprise population multiplied by verified annual contract spend.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="text-xs text-slate-500">Serviceable Available Market (SAM)</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatBillions(Number(latestMarketCalc?.outputs?.SAM ?? mp.SAM_Usd))}
          </div>
          <p className="text-xs text-slate-600 mt-2">
            Filtered for organizations matching current product architecture and regional compliance scope.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="text-xs text-slate-500">Serviceable Obtainable Market (36-Mo SOM)</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-blue-700 mt-2">
            {formatBillions(Number(latestMarketCalc?.outputs?.SOM ?? mp.SOM_Usd))}
          </div>
          <p className="text-xs text-slate-600 mt-2">
            Realistic 36-month target capture of SAM. Prevents misrepresenting total market revenue as company SOM.
          </p>
        </div>
      </div>

      {/* Interactive Deterministic Market Sizing Calculator */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-blue-600" />
              <span>Interactive Bottom-Up Market Sizing Engine (Deterministic)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Modify customer population, ACV, or serviceable share to recompute TAM, SAM, and SOM via the server calculation service.
            </p>
          </div>
          {latestMarketCalc && (
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Hash: {latestMarketCalc.reproducibleHash}
            </span>
          )}
        </div>

        <form onSubmit={handleRecalculateMarketSizing} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label htmlFor="mkt-pop" className="block text-xs font-semibold text-slate-700 mb-1">
              Target Population (N)
            </label>
            <input
              id="mkt-pop"
              type="number"
              min="100"
              value={popInput}
              onChange={(e) => setPopInput(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="mkt-acv" className="block text-xs font-semibold text-slate-700 mb-1">
              Annual Spend / ACV ($)
            </label>
            <input
              id="mkt-acv"
              type="number"
              min="100"
              value={acvInput}
              onChange={(e) => setAcvInput(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="mkt-sam" className="block text-xs font-semibold text-slate-700 mb-1">
              Serviceable SAM Share (%)
            </label>
            <input
              id="mkt-sam"
              type="number"
              step="0.1"
              min="1"
              max="100"
              value={samPctInput}
              onChange={(e) => setSamPctInput(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="mkt-som" className="block text-xs font-semibold text-slate-700 mb-1">
              Obtainable SOM Share (%)
            </label>
            <input
              id="mkt-som"
              type="number"
              step="0.1"
              min="1"
              max="100"
              value={somPctInput}
              onChange={(e) => setSomPctInput(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Compute TAM / SAM / SOM
            </button>
          </div>
        </form>

        <div className="pt-3 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-700 mb-1.5">Documented Sizing Assumptions</div>
          <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
            {(latestMarketCalc?.assumptions || mp.sizingAssumptions).map((a: string, i: number) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Demand Drivers, Regulatory Context, and Geographic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Demand Drivers & Regulatory Context
          </h2>
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">Primary Market Demand Drivers</div>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              {mp.demandDrivers.map((d: string, i: number) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-700 mb-1.5">Regulatory & Compliance Landscape</div>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              {mp.regulatoryContext.map((r: string, i: number) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Geographic Distribution & Evidence Gaps
          </h2>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Geographic Region</th>
                <th className="py-2 text-right">Market Share (%)</th>
                <th className="py-2 text-right">YoY Growth (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mp.geographicBreakdown.map((g: any, i: number) => (
                <tr key={i}>
                  <td className="py-2.5 font-medium text-slate-900">{g.region}</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">{g.sharePct}%</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-emerald-700">+{g.growthPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs font-semibold text-amber-800 mb-1">Explicit Evidence Gaps & Limitations</div>
            <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
              {mp.evidenceGaps.map((g: string, i: number) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
