import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FileJson,
  Filter,
  Layers,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { ProjectBundleData } from './DashboardView';
import { generateProjectReportSummary } from '../lib/reportSummaryEngine';

type JsonSectionFilter = 'FULL_SUMMARY' | 'METADATA_ONLY' | 'CLAIMS_ONLY' | 'FINANCIALS_ONLY';

export interface ReportSummaryGeneratorProps {
  activeBundle: ProjectBundleData;
  isModal?: boolean;
  onClose?: () => void;
}

export const ReportSummaryGeneratorPanel: React.FC<ReportSummaryGeneratorProps> = ({
  activeBundle,
  isModal = false,
  onClose,
}) => {
  const [includeMetadata, setIncludeMetadata] = useState<boolean>(true);
  const [includeClaims, setIncludeClaims] = useState<boolean>(true);
  const [includeFinancials, setIncludeFinancials] = useState<boolean>(true);
  const [verifiedClaimsOnly, setVerifiedClaimsOnly] = useState<boolean>(false);
  const [prettyPrint, setPrettyPrint] = useState<boolean>(true);
  const [activePreviewSlice, setActivePreviewSlice] = useState<JsonSectionFilter>('FULL_SUMMARY');
  const [generationCount, setGenerationCount] = useState<number>(1);
  const [lastGeneratedIso, setLastGeneratedIso] = useState<string>(() => new Date().toISOString());
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);
  const [blobUrl, setBlobUrl] = useState<string>('');

  const summaryBundle = useMemo(
    () =>
      generateProjectReportSummary({
        project: activeBundle.project,
        claims: activeBundle.claims,
        metrics: activeBundle.metrics,
        calculations: activeBundle.calculations,
        recommendations: activeBundle.recommendations,
        sources: activeBundle.sources,
        evaluations: activeBundle.evaluations,
        options: {
          includeMetadata,
          includeClaims,
          includeFinancials,
          verifiedClaimsOnly,
          prettyPrint,
          referenceTimestampIso: lastGeneratedIso,
        },
      }),
    [
      activeBundle,
      includeMetadata,
      includeClaims,
      includeFinancials,
      verifiedClaimsOnly,
      prettyPrint,
      lastGeneratedIso,
    ]
  );

  // Create and maintain a real browser Blob URL (`blob:...`) for downloading the JSON summary
  useEffect(() => {
    const blob = new Blob([summaryBundle.jsonString], {
      type: summaryBundle.blobMetadata.mimeType,
    });
    const objectUrl = URL.createObjectURL(blob);
    setBlobUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [summaryBundle.jsonString, summaryBundle.blobMetadata.mimeType]);

  const displayedJsonText = useMemo(() => {
    const { payload } = summaryBundle;
    const indent = prettyPrint ? 2 : undefined;
    if (activePreviewSlice === 'METADATA_ONLY') {
      return JSON.stringify(
        {
          schemaVersion: payload.schemaVersion,
          generatedAt: payload.generatedAt,
          projectMetadata: payload.projectMetadata ?? null,
        },
        null,
        indent
      );
    }
    if (activePreviewSlice === 'CLAIMS_ONLY') {
      return JSON.stringify(
        {
          schemaVersion: payload.schemaVersion,
          generatedAt: payload.generatedAt,
          claims: payload.claims ?? null,
        },
        null,
        indent
      );
    }
    if (activePreviewSlice === 'FINANCIALS_ONLY') {
      return JSON.stringify(
        {
          schemaVersion: payload.schemaVersion,
          generatedAt: payload.generatedAt,
          financials: payload.financials ?? null,
        },
        null,
        indent
      );
    }
    return summaryBundle.jsonString;
  }, [summaryBundle, activePreviewSlice, prettyPrint]);

  const handleGenerateSummary = () => {
    setLastGeneratedIso(new Date().toISOString());
    setGenerationCount((c) => c + 1);
  };

  const handleCopyJson = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayedJsonText);
      }
      setCopiedStatus(true);
      setTimeout(() => setCopiedStatus(false), 2000);
    } catch {
      setCopiedStatus(true);
      setTimeout(() => setCopiedStatus(false), 2000);
    }
  };

  const meta = summaryBundle.payload.projectMetadata;
  const claimsSummary = summaryBundle.payload.claims?.summaryMetrics;
  const financialsSummary = summaryBundle.payload.financials?.summaryMetrics;
  const excelRec = summaryBundle.payload.financials?.excelAndReconciliationSummary;

  return (
    <section
      aria-label="Generate Summary JSON Report Aggregator"
      data-testid={isModal ? 'generate-summary-modal-content' : 'generate-summary-inline-panel'}
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-xs"
    >
      {/* Top Header & Primary Blob Actions */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded whitespace-nowrap">
              <FileJson className="w-3.5 h-3.5" />
              <span>JSON Report Summary & Blob Generator</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums whitespace-nowrap">
              MIME: {summaryBundle.blobMetadata.mimeType}
            </span>
            <span aria-hidden="true">·</span>
            <span
              data-testid="summary-blob-byte-size"
              className="font-mono font-semibold text-slate-800 tabular-nums whitespace-nowrap"
            >
              {summaryBundle.blobMetadata.formattedByteSize}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-emerald-700 tabular-nums whitespace-nowrap">
              Build #{generationCount}
            </span>
          </div>
          <h2
            id={isModal ? 'generate-summary-dialog-title' : undefined}
            className="text-lg font-bold text-slate-900 mt-1.5"
          >
            Generate Summary — Project Metadata, Claims & Financials (Downloadable JSON Blob)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
            Aggregates canonical project metadata, verified evidence claims, and deterministic financial metrics into an inspectable, downloadable JSON Blob payload (<code className="font-mono text-slate-700">{summaryBundle.blobMetadata.filename}</code>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="generate-summary-action-btn"
            onClick={handleGenerateSummary}
            className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate Summary</span>
          </button>

          <button
            type="button"
            data-testid="copy-summary-json-btn"
            onClick={handleCopyJson}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedStatus ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied JSON</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy JSON</span>
              </>
            )}
          </button>

          <a
            href={blobUrl || summaryBundle.blobMetadata.dataUri}
            download={summaryBundle.blobMetadata.filename}
            data-testid="download-summary-blob-anchor"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download JSON Blob (.json)</span>
          </a>

          {isModal && onClose && (
            <button
              type="button"
              aria-label="Close Generate Summary Modal"
              data-testid="close-summary-modal-btn"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Aggregation Scope & Formatting Controls */}
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            <span>Aggregated Pillars:</span>
          </span>

          <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-800 font-medium">
            <input
              type="checkbox"
              data-testid="summary-toggle-metadata"
              checked={includeMetadata}
              onChange={(e) => setIncludeMetadata(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>1. Project Metadata</span>
          </label>

          <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-800 font-medium">
            <input
              type="checkbox"
              data-testid="summary-toggle-claims"
              checked={includeClaims}
              onChange={(e) => setIncludeClaims(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>2. Claims ({activeBundle.claims.length})</span>
          </label>

          <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-800 font-medium">
            <input
              type="checkbox"
              data-testid="summary-toggle-financials"
              checked={includeFinancials}
              onChange={(e) => setIncludeFinancials(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>
              3. Financials ({financialsSummary?.totalMetricsCount ?? 4} Metrics · {activeBundle.calculations.length} Math)
            </span>
          </label>

          <span className="text-slate-300" aria-hidden="true">
            |
          </span>

          <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
            <input
              type="checkbox"
              data-testid="summary-toggle-verified-only"
              checked={verifiedClaimsOnly}
              onChange={(e) => setVerifiedClaimsOnly(e.target.checked)}
              disabled={!includeClaims}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 disabled:opacity-50"
            />
            <span>Verified Claims Only</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="summary-toggle-pretty-btn"
            onClick={() => setPrettyPrint((p) => !p)}
            className="px-2.5 py-1 font-mono text-[11px] bg-white border border-slate-300 rounded text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Format: {prettyPrint ? 'Pretty-Print (2-Space)' : 'Minified Blob'}
          </button>
          <span
            data-testid="summary-checksum-badge"
            className="px-2.5 py-1 font-mono text-[11px] bg-slate-900 text-emerald-300 rounded tabular-nums"
          >
            {summaryBundle.blobMetadata.checksumHex}
          </span>
        </div>
      </div>

      {/* 3-Pillar Aggregated Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        {/* Card 1: Project Metadata */}
        <div
          data-testid="summary-card-metadata"
          className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg space-y-2"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="font-bold text-slate-900">1. Project Metadata</span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-semibold">
              {includeMetadata ? `v${activeBundle.project.currentVersion}.0` : 'EXCLUDED'}
            </span>
          </div>
          {meta ? (
            <dl className="space-y-1.5 text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <dt>Company:</dt>
                <dd className="font-semibold text-slate-900 truncate">{meta.companyName}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Market & Period:</dt>
                <dd className="font-mono text-[11px] text-slate-800 truncate">
                  {meta.timePeriod} · {meta.currency}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Release Gate:</dt>
                <dd className="font-mono font-bold text-emerald-700">{meta.releaseDecision}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Canonical Sources:</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {meta.canonicalSourcesCount} Sources ({meta.latestEvaluationScorePct}% Eval)
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-slate-400 italic">Project metadata excluded from current JSON blob.</p>
          )}
        </div>

        {/* Card 2: Aggregated Claims */}
        <div
          data-testid="summary-card-claims"
          className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg space-y-2"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="font-bold text-slate-900">2. Claims & Provenance</span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold tabular-nums">
              {claimsSummary
                ? `${claimsSummary.includedClaimsCount} / ${claimsSummary.totalClaimsInProject} Claims`
                : 'EXCLUDED'}
            </span>
          </div>
          {claimsSummary ? (
            <dl className="space-y-1.5 text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <dt>Verified Claims:</dt>
                <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {claimsSummary.verifiedClaimsCount} Verified · {claimsSummary.partiallySupportedCount} Partial
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>High-Confidence Rate:</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {claimsSummary.highConfidenceRatePct}% ({claimsSummary.highConfidenceCount} Claims)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Filter Mode:</dt>
                <dd className="font-mono text-[11px] text-slate-800">{claimsSummary.filterApplied}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Categories Covered:</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {Object.keys(claimsSummary.categoryBreakdown).length} Claim Domains
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-slate-400 italic">Claims section excluded from current JSON blob.</p>
          )}
        </div>

        {/* Card 3: Aggregated Financials */}
        <div
          data-testid="summary-card-financials"
          className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg space-y-2"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="font-bold text-slate-900">3. Financials & Reconciliation</span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold tabular-nums">
              {financialsSummary
                ? `${financialsSummary.validCalculationsCount} Formulas · ${financialsSummary.totalMetricsCount} Metrics`
                : 'EXCLUDED'}
            </span>
          </div>
          {financialsSummary && excelRec ? (
            <dl className="space-y-1.5 text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <dt>Audited / Reported:</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {financialsSummary.auditedOrReportedMetricsCount} / {financialsSummary.totalMetricsCount} Metrics ({financialsSummary.reportingCurrency})
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Calculation Integrity:</dt>
                <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {financialsSummary.calculationIntegrityPct}% ({financialsSummary.validCalculationsCount} Valid)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>14-Col Invoice Gross:</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  €{excelRec.sumGrossAmountEur.toLocaleString('en-US', { minimumFractionDigits: 2 })} ({excelRec.invoiceTrackerRowsCount} rows)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Bank Reconciliation:</dt>
                <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                  €{excelRec.bankReconciliationAdjustedBalanceEur.toLocaleString('en-US')} Adjusted
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-slate-400 italic">Financials section excluded from current JSON blob.</p>
          )}
        </div>
      </div>

      {/* Live Blob Inspector & JSON Output Viewer */}
      <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950 text-slate-100">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="JSON Blob Preview Slice">
            {(
              [
                { id: 'FULL_SUMMARY', label: 'Full Aggregated Blob' },
                { id: 'METADATA_ONLY', label: 'Project Metadata' },
                { id: 'CLAIMS_ONLY', label: 'Claims Slice' },
                { id: 'FINANCIALS_ONLY', label: 'Financials Slice' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`summary-slice-tab-${tab.id.toLowerCase()}`}
                onClick={() => setActivePreviewSlice(tab.id)}
                className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                  activePreviewSlice === tab.id
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <FileCode2 className="w-3.5 h-3.5" />
              <span data-testid="summary-blob-url-indicator">
                {blobUrl ? `Blob Ready (${blobUrl.slice(0, 28)}...)` : 'Blob Ready (data:application/json)'}
              </span>
            </span>
            <span>·</span>
            <span>{summaryBundle.blobMetadata.lineCount} lines</span>
          </div>
        </div>

        <pre
          data-testid="summary-json-blob-preview"
          className="p-4 text-xs font-mono leading-relaxed text-emerald-300 overflow-x-auto max-h-[340px] overflow-y-auto"
        >
          <code>{displayedJsonText}</code>
        </pre>
      </div>
    </section>
  );
};

export const ReportSummaryGeneratorModal: React.FC<{
  isOpen: boolean;
  activeBundle: ProjectBundleData;
  onClose: () => void;
}> = ({ isOpen, activeBundle, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="generate-summary-dialog-title"
      data-testid="generate-summary-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-5xl w-full max-h-[92vh] overflow-y-auto rounded-xl shadow-2xl">
        <ReportSummaryGeneratorPanel
          activeBundle={activeBundle}
          isModal={true}
          onClose={onClose}
        />
      </div>
    </div>
  );
};
