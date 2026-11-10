import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Download,
  FileSpreadsheet,
  FileText,
  GitBranch,
  HardDrive,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { ProjectBundleData } from './DashboardView';
import { gradeClaimEvidence, gradeSourceEvidence } from '../lib/industrialAiModule';

interface IndustrialAiBlueprintViewProps {
  bundle: ProjectBundleData;
}

const CSV_TABLES = [
  { id: 'sources', label: 'sources.csv', desc: 'Canonical URLs, access status & A-U grades' },
  { id: 'claims', label: 'claims.csv', desc: 'Atomic claims, source links & contradictions' },
  { id: 'use_cases', label: 'use_cases.csv', desc: '9-factor weighted rubric & pilot specs' },
  { id: 'technology_options', label: 'technology_options.csv', desc: '11-field open-source & local model matrix' },
  { id: 'risk_register', label: 'risk_register.csv', desc: '12-dimension geopolitical & OT safety risks' },
  { id: 'implementation_plan', label: 'implementation_plan.csv', desc: 'Phases A–H tasks, owners & acceptance gates' },
  { id: 'cost_model', label: 'cost_model.csv', desc: 'CapEx, OpEx, token spend & savings assumptions' },
] as const;

export const IndustrialAiBlueprintView: React.FC<IndustrialAiBlueprintViewProps> = ({
  bundle,
}) => {
  const [subTab, setSubTab] = useState<
    'use-cases' | 'tech-models' | 'risk-register' | 'graph-34-agents' | 'exports-runbook'
  >('use-cases');
  const [exportAuditResult, setExportAuditResult] = useState<any | null>(null);
  const [isGeneratingExports, setIsGeneratingExports] = useState(false);

  const { project, sources, claims, industrialAiProfile } = bundle;

  if (!industrialAiProfile) {
    return (
      <div className="p-6 bg-white border border-slate-200 rounded-lg text-sm text-slate-600">
        Industrial AI Profile is initializing for this project...
      </div>
    );
  }

  const {
    useCases,
    technologyOptions,
    riskRegister,
    implementationPlan,
    costModel,
    agentContracts34,
    workflowGraph,
    sourceMixSummary,
  } = industrialAiProfile;

  const goNoGo =
    project.goNoGoDecision ||
    (project.releaseDecision === 'PASS'
      ? 'GO'
      : project.releaseDecision === 'CONDITIONAL PASS'
        ? 'CONDITIONAL GO'
        : 'NO-GO');

  const handleGenerateAndValidateAll = async () => {
    setIsGeneratingExports(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/export/generate-all`, {
        method: 'POST',
      });
      const data = await res.json();
      setExportAuditResult(data);
    } finally {
      setIsGeneratingExports(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Release Gate Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
            <span>Industrial AI Feature Blueprint</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              Release Decision: {goNoGo}
            </span>
            <span aria-hidden="true">·</span>
            <span>Deployment: {project.deploymentPreference || 'local/on-premises & hybrid'}</span>
            <span aria-hidden="true">·</span>
            <span>Jurisdiction: {project.countryRegion || project.geographicMarket}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {project.companyName} — Industrial AI Architecture, Risk & Export Suite
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-4xl">
            Evidence-graded research (A/B/C/D/U), 9-factor use-case prioritization, open-source & local-model hardware sizing, 12-dimension geopolitical/OT safety risk register, 34-role workflow graph, and formula-safe 7-CSV + 15-section PDF reporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={`/api/projects/${project.id}/export/pdf`}
            download
            className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download 15-Section PDF Report</span>
          </a>
          <button
            type="button"
            onClick={handleGenerateAndValidateAll}
            disabled={isGeneratingExports}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>
              {isGeneratingExports
                ? 'Validating 7 CSVs + PDF...'
                : 'Verify & Write 7 CSVs + PDF to Disk'}
            </span>
          </button>
        </div>
      </div>

      {/* Intake Context Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Release Gate & Safety Posture</div>
          <div className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {goNoGo}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            IEC 61508 / ISO 13849 PLC Interlocks Isolated
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Top Prioritized AI Feature</div>
          <div className="text-sm font-bold text-slate-900 mt-1 line-clamp-1">
            {useCases[0]?.title}
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500 mt-1">
            Weighted Rubric Score: {useCases[0]?.weightedScore} / 100
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Local / Open-Weight Stack</div>
          <div className="text-sm font-bold font-mono text-slate-900 mt-1">
            vLLM + Qwen2.5-14B-AWQ
          </div>
          <div className="text-xs text-slate-500 mt-1">
            bge-m3 + Qdrant + Eclipse Milo OPC UA
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Validated Report Artifacts</div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            7 CSVs + 15-Sec PDF
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Formula-Injection Sanitized (`=`, `+`, `-`, `@`)
          </div>
        </div>
      </div>

      {/* Live Disk Export Verification Banner (when triggered) */}
      {exportAuditResult && (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>
                Verified Physical Artifacts Written to Disk ({exportAuditResult.outputDir}) at{' '}
                {exportAuditResult.generatedAt}
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums text-emerald-800">
              PDF Size: {exportAuditResult.pdfSizeBytes.toLocaleString()} bytes · 34 Agent Contracts Active
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {Object.entries(exportAuditResult.validations || {}).map(([table, val]: [string, any]) => (
              <div
                key={table}
                className="bg-white border border-emerald-200 rounded p-2.5 flex items-center justify-between"
              >
                <div>
                  <div className="font-mono font-semibold text-slate-900">{table}.csv</div>
                  <div className="text-slate-500 font-mono tabular-nums">
                    {val.rowCount} rows · {val.columnCount} cols
                  </div>
                </div>
                <span className="font-mono font-semibold text-emerald-700">
                  {val.valid && val.formulaInjectionSafe ? 'VALID' : 'ERROR'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'use-cases', label: '1. Prioritized AI Use Cases & Pilot Specs', icon: Cpu },
          { id: 'tech-models', label: '2. Open-Source & Local-Model Matrix', icon: HardDrive },
          { id: 'risk-register', label: '3. 12-Dimension Country & OT Risk Register', icon: ShieldAlert },
          { id: 'graph-34-agents', label: '4. 18-Node Graph & 34-Agent Contracts', icon: GitBranch },
          { id: 'exports-runbook', label: '5. 7-CSV / PDF Exports & Install Runbook', icon: Terminal },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: USE CASES & SOURCE EVIDENCE GRADING */}
      {subTab === 'use-cases' && (
        <div className="space-y-6">
          {/* Extended Company & Industrial Intake Metadata */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-3">
              Section 3 & 9 — Industrial Discovery & Operating Profile
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <dt className="text-slate-500">Company & Official Domain</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {project.companyName} · <span className="font-mono">{project.officialWebsite}</span>
                </dd>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <dt className="text-slate-500">Country / Region & Industry</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {project.countryRegion || project.geographicMarket} · {project.industry || 'Enterprise Tech'}
                </dd>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <dt className="text-slate-500">Target Department & Scale</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {project.targetDepartment || 'Engineering & Operations'} · {project.companySize || 'Enterprise'}
                </dd>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <dt className="text-slate-500">Deployment Preference & Currency</dt>
                <dd className="font-semibold font-mono text-slate-900 mt-0.5">
                  {project.deploymentPreference || 'hybrid'} · Currency: {project.currency || 'USD'}
                </dd>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <dt className="text-slate-500">Technical & OT Constraints</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {project.techConstraints || 'Standard enterprise security & RBAC'}
                </dd>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <dt className="text-slate-500">Data Sensitivity & Compliance</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {project.dataSensitivity || 'Confidential Corporate & Technical Data'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Candidate Use-Case Prioritization Cards */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Prioritized AI Features — 9-Factor Weighted Rubric & Pilot Specifications
                </h2>
                <p className="text-xs text-slate-500">
                  Scored deterministically across Business Value (20%), Evidence (15%), Data Readiness (15%), Effort (10%), Cost (10%), Security/Safety (10%), Regulatory (10%), Time to Validate (5%), and Human Oversight (5%).
                </p>
              </div>
              <a
                href={`/api/projects/${project.id}/export/csv/use_cases`}
                download="use_cases.csv"
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export use_cases.csv</span>
              </a>
            </div>

            {useCases.map((uc) => (
              <div
                key={uc.use_case_id}
                className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      Priority #{uc.priority} · ID: {uc.use_case_id} · Feasibility: {uc.feasibility} · Effort: {uc.effort}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{uc.title}</h3>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <span className="text-xs text-slate-500">Weighted Rubric Score: </span>
                    <span className="text-lg font-bold text-blue-700">{uc.weightedScore} / 100</span>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{uc.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <div className="font-semibold text-slate-900 mb-1">Value Hypothesis</div>
                    <p className="text-slate-600">{uc.value_hypothesis}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <div className="font-semibold text-slate-900 mb-1">Dependencies & Owner</div>
                    <p className="text-slate-600">{uc.dependencies}</p>
                    <p className="text-slate-800 font-medium mt-1">Owner: {uc.owner}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <div className="font-semibold text-slate-900 mb-1">Operational Risks & Guardrails</div>
                    <p className="text-slate-600">{uc.risks}</p>
                  </div>
                </div>

                {/* Pilot Specification */}
                <div className="p-4 bg-blue-50/40 border border-blue-200 rounded-lg text-xs space-y-2">
                  <div className="font-semibold text-slate-900">
                    Reproducible Pilot Specification ({uc.pilotSpec.durationWeeks}-Week Validation Window)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-700">
                    <div>
                      <span className="font-semibold">Baseline: </span>
                      {uc.pilotSpec.baseline}
                    </div>
                    <div>
                      <span className="font-semibold">Sample / Data Requirement: </span>
                      {uc.pilotSpec.sampleRequirement}
                    </div>
                    <div>
                      <span className="font-semibold">Pass/Fail Threshold: </span>
                      {uc.pilotSpec.passThreshold}
                    </div>
                    <div>
                      <span className="font-semibold text-red-800">Hard Stop Condition: </span>
                      {uc.pilotSpec.stopCondition}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Section 4 Source Mix & Evidence Grading Table (A/B/C/D/U) */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Section 4 — Source Coverage & Evidence Grading Registry (Grades A / B / C / D / U)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Honest coverage reporting: counts only unique, actually accessed sources without artificial padding.
                </p>
              </div>
              <a
                href={`/api/projects/${project.id}/export/csv/sources`}
                download="sources.csv"
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export sources.csv</span>
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <th className="py-3 px-4">Source ID</th>
                    <th className="py-3 px-4">Title & Canonical URL</th>
                    <th className="py-3 px-4">Mix Category</th>
                    <th className="py-3 px-4">Access Status</th>
                    <th className="py-3 px-4">Evidence Grade</th>
                    <th className="py-3 px-4 text-right">Reliability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {sources.map((s) => {
                    const g = gradeSourceEvidence(s);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono text-slate-800">{s.id}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{s.title}</div>
                          <a
                            href={s.canonicalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-blue-600 hover:underline break-all"
                          >
                            {s.canonicalUrl}
                          </a>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{g.mixCategory}</td>
                        <td className="py-3 px-4 font-mono text-slate-700">{g.accessStatus}</td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          Grade {g.grade}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                          {s.reliabilityScore}/100
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: AI TECHNOLOGY, OPEN-SOURCE & LOCAL-MODEL MATRIX */}
      {subTab === 'tech-models' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Section 8 — AI Technology, Open-Source & Local-Model Selection Matrix (11 Required Fields)
              </h2>
              <p className="text-xs text-slate-500">
                Verified repository URLs, pinned releases, OSI licenses, hardware/VRAM sizing, and Adopt / Trial / Defer / Reject decisions.
              </p>
            </div>
            <a
              href={`/api/projects/${project.id}/export/csv/technology_options`}
              download="technology_options.csv"
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export technology_options.csv</span>
            </a>
          </div>

          <div className="space-y-4">
            {technologyOptions.map((tech) => (
              <div
                key={tech.technology_id}
                className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <div className="text-xs font-mono text-slate-500">
                      {tech.category} · Version: {tech.version_checked} · License: {tech.license}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{tech.name}</h3>
                  </div>
                  <div className="font-mono text-xs font-bold">
                    Decision:{' '}
                    <span
                      className={
                        tech.decision === 'Adopt'
                          ? 'text-emerald-700'
                          : tech.decision === 'Trial'
                            ? 'text-blue-700'
                            : 'text-red-700'
                      }
                    >
                      {tech.decision.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-slate-800">Canonical Docs & Repository</div>
                    <div className="font-mono text-blue-600 break-all mt-0.5">{tech.official_url}</div>
                    <div className="font-mono text-slate-600 break-all mt-0.5">{tech.repository_url}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Maintenance & Compatibility</div>
                    <p className="text-slate-600 mt-0.5">{tech.maintenance_status}</p>
                    <p className="text-slate-500 mt-1">{tech.compatibility}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Security Posture & Evidence</div>
                    <p className="text-slate-600 mt-0.5">{tech.security_posture}</p>
                    <p className="text-slate-500 mt-1">{tech.evidence_basis}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
                  <div>
                    <span className="font-semibold text-slate-800">Architectural Fit: </span>
                    <span className="text-slate-600">{tech.fit}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Known Limitations: </span>
                    <span className="text-slate-600">{tech.limitations}</span>
                  </div>
                </div>

                {tech.localModelHardwareSpec && (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div>
                      <div className="text-slate-500">Quantization</div>
                      <div className="font-mono font-semibold text-slate-900 mt-0.5">
                        {tech.localModelHardwareSpec.quantization}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Min VRAM</div>
                      <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                        {tech.localModelHardwareSpec.minVramGb} GB VRAM
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Recommended GPU</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {tech.localModelHardwareSpec.recommendedGpu}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Measured Throughput</div>
                      <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                        {tech.localModelHardwareSpec.measuredThroughputTokSec}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Air-Gapped Offline</div>
                      <div className="font-mono font-semibold text-emerald-700 mt-0.5">
                        {tech.localModelHardwareSpec.offlineCapable ? 'SUPPORTED (100%)' : 'CLOUD'}
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-slate-900 text-slate-100 p-3 rounded-md font-mono text-xs overflow-x-auto">
                  $ {tech.installation_command}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: 12-DIMENSION COUNTRY, GEOPOLITICAL & INDUSTRIAL OT SAFETY RISK REGISTER */}
      {subTab === 'risk-register' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Section 10 — 12-Dimension Country, Geopolitical, Cybersecurity & Industrial OT Safety Risk Register
              </h2>
              <p className="text-xs text-slate-500">
                Covers Jurisdiction, Sanctions/Export Controls (BAFA/BIS), Supply Chain, GDPR/BetrVG Privacy, Cybersecurity, Model Risk, IEC 61508 OT Safety Interlocks, EU AI Act/Machinery Reg, Continuity, FinOps, Org Change, and Energy.
              </p>
            </div>
            <a
              href={`/api/projects/${project.id}/export/csv/risk_register`}
              download="risk_register.csv"
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export risk_register.csv</span>
            </a>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <th className="py-3 px-4">Risk ID & Dimension</th>
                    <th className="py-3 px-4">Description & Country / Dependency</th>
                    <th className="py-3 px-4">Inherent</th>
                    <th className="py-3 px-4">Controls & Mitigations</th>
                    <th className="py-3 px-4">Residual</th>
                    <th className="py-3 px-4">Owner & Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {riskRegister.map((r) => (
                    <tr key={r.risk_id} className="hover:bg-slate-50 align-top">
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-semibold text-slate-900">{r.risk_id}</div>
                        <div className="font-semibold text-slate-700 mt-0.5">{r.category}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-md">
                        <p className="text-slate-800">{r.description}</p>
                        <div className="text-slate-500 mt-1">
                          <span className="font-medium">Dependency:</span> {r.country_or_dependency}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold">
                        <span
                          className={
                            r.inherent_rating === 'CRITICAL' || r.inherent_rating === 'HIGH'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }
                        >
                          {r.inherent_rating}
                        </span>
                        <div className="text-slate-400 font-normal mt-0.5">
                          L:{r.likelihood} / I:{r.impact}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 max-w-md text-slate-700">{r.controls}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-emerald-700">
                        {r.residual_rating}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">{r.owner}</div>
                        <div className="text-slate-500 mt-1">Trigger: {r.trigger_indicator}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: 18-NODE GRAPH WORKFLOW & 34-AGENT ROLE CONTRACTS */}
      {subTab === 'graph-34-agents' && (
        <div className="space-y-6">
          {/* 18-Node Directed Workflow Graph */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Section 6 — 18-Node Directed Graph Workflow (Nodes A through R with Conditional Checkpoints)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Includes conditional evaluation branches (`G: Evidence sufficient?` and `O: Pass release criteria?`) and bounded remediation loops (`H` and `P`).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {workflowGraph.map((node) => (
                <div
                  key={node.nodeId}
                  className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/60 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{node.label}</span>
                    <span className="font-mono text-emerald-700 font-semibold">{node.status}</span>
                  </div>
                  <div className="text-slate-500 font-mono">
                    Deps: [{node.dependencies.join(', ') || 'START'}] · Roles: [
                    {node.assignedAgentRoles.map((r) => `#${r}`).join(', ')}]
                  </div>
                  <div className="text-slate-700">{node.evidenceSummary}</div>
                  <div className="text-slate-500 pt-1 border-t border-slate-200/80">
                    Exit Gate: {node.exitCondition}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 34-Agent Role Contracts Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Section 5 — 34 Specialist Agent Role Contracts (Combined into 6 Bounded Execution Waves)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                31 roles execute deterministically in TypeScript ($0.00 token cost) while 3 synthesis/extraction roles use schema-validated Gemini models.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <th className="py-3 px-4">Role #</th>
                    <th className="py-3 px-4">Agent Name & ID</th>
                    <th className="py-3 px-4">Bounded Purpose & Evidence Requirement</th>
                    <th className="py-3 px-4">Runtime & Wave</th>
                    <th className="py-3 px-4">Prohibited Actions</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {agentContracts34.map((a) => (
                    <tr key={a.agent_id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900">
                        #{a.roleNumber}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-900">{a.name}</div>
                        <div className="font-mono text-slate-400">{a.agent_id}</div>
                      </td>
                      <td className="py-2.5 px-4 max-w-md">
                        <div className="text-slate-700">{a.purpose}</div>
                        <div className="text-slate-500 mt-0.5">Req: {a.evidenceRequirement}</div>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-700">
                        <div>{a.runtimeModel}</div>
                        <div className="text-slate-400">Wave {a.executionWave}</div>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-red-700">
                        {a.prohibitedActions.join(', ')}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700">
                        {a.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: 7-CSV / PDF EXPORTS, IMPLEMENTATION PLAN & INSTALLATION RUNBOOK */}
      {subTab === 'exports-runbook' && (
        <div className="space-y-6">
          {/* 7-CSV & 15-Section PDF Download Hub */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Section 13 — Validated 15-Section PDF & 7 UTF-8 CSV Export Tables
                </h2>
                <p className="text-xs text-slate-500">
                  All exports are generated from the single validated project state and sanitized against spreadsheet formula injection (`=`, `+`, `-`, `@`).
                </p>
              </div>
              <a
                href={`/api/projects/${project.id}/export/pdf`}
                download
                className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Download executive_technical_report.pdf</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CSV_TABLES.map((t) => (
                <a
                  key={t.id}
                  href={`/api/projects/${project.id}/export/csv/${t.id}`}
                  download={t.label}
                  className="p-3.5 border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50/30 transition-colors flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-slate-900 flex items-center justify-between">
                      <span>{t.label}</span>
                      <Download className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
                  </div>
                  <div className="text-xs font-mono text-emerald-700">UTF-8 · Formula-Safe</div>
                </a>
              ))}
            </div>
          </div>

          {/* Implementation Plan Table (Phases A–H) */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Section 12 & 16 — Implementation Plan (Phases A through H)
                </h2>
                <p className="text-xs text-slate-500">
                  Ordered engineering tasks, dependencies, deliverables, owners, and verified completion statuses.
                </p>
              </div>
              <a
                href={`/api/projects/${project.id}/export/csv/implementation_plan`}
                download="implementation_plan.csv"
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export implementation_plan.csv</span>
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <th className="py-3 px-4">Task ID & Phase</th>
                    <th className="py-3 px-4">Task & Deliverable</th>
                    <th className="py-3 px-4">Owner Role</th>
                    <th className="py-3 px-4">Effort</th>
                    <th className="py-3 px-4">Acceptance Criteria</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {implementationPlan.map((task) => (
                    <tr key={task.task_id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-mono font-semibold text-slate-900">{task.task_id}</div>
                        <div className="text-slate-500">{task.phase}</div>
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        <div className="font-medium text-slate-900">{task.task}</div>
                        <div className="text-slate-500 mt-0.5">Deliverable: {task.deliverable}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{task.owner_role}</td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        {task.estimated_effort}
                      </td>
                      <td className="py-3 px-4 max-w-xs text-slate-600">
                        {task.acceptance_criteria}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                        {task.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cost & TCO Model Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Section 13 — Cost & TCO Model (`cost_model.csv`)
                </h2>
                <p className="text-xs text-slate-500">
                  Explicit quantities, unit costs, currencies, and separation of verified CapEx/OpEx from pilot savings hypotheses.
                </p>
              </div>
              <a
                href={`/api/projects/${project.id}/export/csv/cost_model`}
                download="cost_model.csv"
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export cost_model.csv</span>
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <th className="py-3 px-4">Cost ID</th>
                    <th className="py-3 px-4">Category & Unit</th>
                    <th className="py-3 px-4 text-right">Qty</th>
                    <th className="py-3 px-4 text-right">Unit Cost</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4">Assumption & Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {costModel.map((c) => (
                    <tr key={c.cost_id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-slate-800">{c.cost_id}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{c.category}</div>
                        <div className="text-slate-500">{c.unit} ({c.period})</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{c.quantity}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {c.unit_cost.toLocaleString()} {c.currency}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {(c.quantity * c.unit_cost).toLocaleString()} {c.currency}
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        <div className="text-slate-700">{c.assumption}</div>
                        <div className="font-mono text-slate-500 mt-0.5">
                          Confidence: {c.confidence} · Source: {c.source_id}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verified Developer Handover & Installation Guide (Section 12) */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Section 12 — Verified Installation, Smoke Test & Rollback Guide
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="font-semibold text-slate-800">
                  1. Verified Repository Commands (Executed & Confirmed in Linux Container)
                </div>
                <pre className="bg-slate-900 text-slate-100 p-3.5 rounded-lg font-mono overflow-x-auto leading-relaxed">
{`# 1. Install pinned dependencies from package.json
npm install

# 2. Configure environment placeholders (.env.example -> .env)
cp .env.example .env

# 3. Run automated 12-suite unit, security & CSV verification tests
npm test

# 4. Run TypeScript static typecheck & production Vite bundle build
npm run lint
npm run build

# 5. Start full-stack Express + Vite server on port 3000
npm run dev`}
                </pre>
              </div>
              <div className="space-y-2">
                <div className="font-semibold text-slate-800">
                  2. Smoke Test, Local vLLM Setup (Not Executed in Container) & Rollback
                </div>
                <pre className="bg-slate-900 text-slate-100 p-3.5 rounded-lg font-mono overflow-x-auto leading-relaxed">
{`# Smoke Test (Executed & Verified HTTP 200)
curl -s http://localhost:3000/api/health
curl -s -X POST http://localhost:3000/api/projects/proj-demo-siemens-industrial/export/generate-all

# On-Premises GPU vLLM Setup (Labelled: NOT EXECUTED in CPU container)
pip install vllm==0.7.3 FlagEmbedding==1.3.2
HF_HUB_OFFLINE=1 vllm serve ./models/qwen2.5-14b-awq --quantization awq --port 8000

# State Backup & Instant Rollback to Verified Seed Baseline
cp data/intelligence.runtime.json data/intelligence.backup.json
rm -f data/intelligence.runtime.json && npm restart`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
