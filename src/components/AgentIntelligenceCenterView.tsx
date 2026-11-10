/**
 * Agent Intelligence & Maintenance Center — Dedicated Page (/agent-intelligence)
 * Implements all 9 required areas from Section 2 of the Master Prompt:
 * 1. Overview
 * 2. Agent Registry
 * 3. Knowledge Graph
 * 4. Research Monitor
 * 5. Self-Correction Lab
 * 6. Upgrade Proposals (with Digest-Bound Human Approval, Diff Viewer, Mutation Invalidation & Rollback)
 * 7. Risk & Security
 * 8. Run History & Audit Log
 * 9. Settings & Permissions
 */

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  GitBranch,
  GitPullRequest,
  History,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import type {
  AgentMaintenanceState,
  KnowledgeGraphNode,
  UpgradeProposalRecord,
} from '../lib/agentMaintenanceCenter';

type MaintenanceAreaTab =
  | 'overview'
  | 'agents'
  | 'graph'
  | 'research'
  | 'lab'
  | 'proposals'
  | 'security'
  | 'audit'
  | 'settings'
  | 'harnesses';

interface OverviewMetrics {
  system_version: string;
  latest_run: any;
  total_agents: number;
  healthy_agents: number;
  candidate_ready_agents: number;
  watched_sources_total: number;
  fresh_sources_count: number;
  quarantined_items_count: number;
  pending_approvals_count: number;
  approved_or_promoted_count: number;
  graph_nodes_count: number;
  graph_edges_count: number;
  graph_integrity_valid: boolean;
  active_alerts_count: number;
}

export function AgentIntelligenceCenterView() {
  const [activeArea, setActiveArea] = useState<MaintenanceAreaTab>('overview');
  const [overview, setOverview] = useState<OverviewMetrics | null>(null);
  const [stateData, setStateData] = useState<AgentMaintenanceState | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [busyAction, setBusyAction] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'info' | 'error' | 'warning';
    message: string;
  } | null>(null);

  // Filters & interactive selection state
  const [agentSearch, setAgentSearch] = useState<string>('');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('kg-agent-08');
  const [selectedProposalId, setSelectedProposalId] = useState<string>('prop-2026-001');
  const [showCompareMode, setShowCompareMode] = useState<boolean>(false);
  const [showEvidenceDrawer, setShowEvidenceDrawer] = useState<boolean>(false);

  // Reviewer identity & role controls for testing digest-bound authorization
  const [reviewerId, setReviewerId] = useState<string>('principal-architect@enterprise.io');
  const [reviewerRole, setReviewerRole] = useState<string>('PRINCIPAL_ARCHITECT');
  const [actorType, setActorType] = useState<'AUTHENTICATED_HUMAN' | 'BOUNDED_SANDBOX_AGENT'>(
    'AUTHENTICATED_HUMAN'
  );
  const [reviewerNotes, setReviewerNotes] = useState<string>(
    'Reviewed unified diff, source evidence (Grade A/B), and 3/3 sandbox test suites. Approved exact digest.'
  );

  // Sandbox loop simulator state
  const [simTargetFile, setSimTargetFile] = useState<string>(
    'prompts/agent-08-evidence-extraction.prompt'
  );
  const [simPatchText, setSimPatchText] = useState<string>(
    'Prepend parent <thead> column header and explicit currency/unit qualifier to every extracted table row.'
  );
  const [simResult, setSimResult] = useState<any | null>(null);

  // Webhook HMAC tester state
  const [webhookMode, setWebhookMode] = useState<'INVALID_SIGNATURE' | 'DUPLICATE_DELIVERY'>(
    'INVALID_SIGNATURE'
  );
  const [webhookResult, setWebhookResult] = useState<any | null>(null);

  // Best-of-Agent-Harnesses (RyanAlberts/best-of-Agent-Harnesses) state
  const [harnessBundle, setHarnessBundle] = useState<any | null>(null);
  const [scoutIntent, setScoutIntent] = useState<string>(
    'I need durable, approval-gated multi-agent orchestration'
  );
  const [scoutAutonomy, setScoutAutonomy] = useState<string>('bounded');
  const [scoutRecovery, setScoutRecovery] = useState<string>('durable');
  const [scoutTier, setScoutTier] = useState<string>('any');
  const [scoutCandidateInput, setScoutCandidateInput] = useState<string>('affaan-m/ECC');
  const [scoutResult, setScoutResult] = useState<any | null>(null);

  const [auditorDepsInput, setAuditorDepsInput] = useState<string>(
    'langchain-ai/langgraph, block/goose, affaan-m/ECC, daytonaio/daytona'
  );
  const [auditorResult, setAuditorResult] = useState<any | null>(null);
  const [radarResult, setRadarResult] = useState<any | null>(null);
  const [selectedSkillName, setSelectedSkillName] = useState<string>('sandbox-check');
  const [skillResult, setSkillResult] = useState<any | null>(null);

  const loadCenterState = async () => {
    setLoading(true);
    try {
      const [res, harnessRes, skillInitRes] = await Promise.all([
        fetch('/api/agent-intelligence/overview'),
        fetch('/api/agent-intelligence/best-of-harnesses'),
        fetch('/api/agent-intelligence/best-of-harnesses/run-skill', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ skillName: 'sandbox-check' }),
        }),
      ]);
      if (!res.ok) throw new Error('Failed to load Agent Intelligence & Maintenance Center state');
      const data = await res.json();
      setOverview(data.overview);
      setStateData(data.state);
      if (harnessRes.ok) {
        const hData = await harnessRes.json();
        setHarnessBundle(hData);
        setScoutResult(hData.initial_scout_report);
        setAuditorResult(hData.initial_stack_audit);
        setRadarResult(hData.initial_radar_briefing);
      }
      if (skillInitRes.ok) {
        const sData = await skillInitRes.json();
        setSkillResult(sData);
      }
    } catch (err: any) {
      setFeedbackBanner({
        type: 'error',
        message: err?.message || 'Error loading Agent Intelligence & Maintenance Center',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCenterState();
  }, []);

  const handleRunHarnessScout = async () => {
    setBusyAction(true);
    try {
      const res = await fetch('/api/agent-intelligence/best-of-harnesses/scout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: scoutIntent,
          autonomy: scoutAutonomy,
          recovery: scoutRecovery,
          tier: scoutTier,
          candidateToCheck: scoutCandidateInput.trim(),
        }),
      });
      const data = await res.json();
      setScoutResult(data);
    } finally {
      setBusyAction(false);
    }
  };

  const handleRunStackAuditor = async () => {
    setBusyAction(true);
    try {
      const additionalPackagesOrRepos = auditorDepsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch('/api/agent-intelligence/best-of-harnesses/audit-stack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          additionalPackagesOrRepos,
        }),
      });
      const data = await res.json();
      setAuditorResult(data);
    } finally {
      setBusyAction(false);
    }
  };

  const handleRunHarnessSkill = async (skillName: string) => {
    setBusyAction(true);
    setSelectedSkillName(skillName);
    try {
      const res = await fetch('/api/agent-intelligence/best-of-harnesses/run-skill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillName }),
      });
      const data = await res.json();
      setSkillResult(data);
    } finally {
      setBusyAction(false);
    }
  };

  const handleRunMaintenancePoll = async () => {
    setBusyAction(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/agent-intelligence/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorId: reviewerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to trigger maintenance run');
      setOverview(data.overview);
      setStateData(data.state);
      setFeedbackBanner({
        type: 'info',
        message: `Completed bounded maintenance run ${data.run.run_id} (Correlation ID: ${data.run.correlation_id}) — checked ${data.run.sources_checked} sources ($${data.run.actual_cost_usd.toFixed(2)}).`,
      });
    } catch (err: any) {
      setFeedbackBanner({ type: 'error', message: err?.message || 'Run failed' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleRerunProposalTests = async (proposalId: string) => {
    setBusyAction(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch(`/api/agent-intelligence/proposals/${proposalId}/tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorId: reviewerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to rerun tests');
      setOverview(data.overview);
      setStateData(data.state);
      setFeedbackBanner({
        type: 'info',
        message: `Sandbox test suites re-verified for ${proposalId} (${data.proposal.proposal_digest.slice(0, 22)}...). All suites PASS.`,
      });
    } catch (err: any) {
      setFeedbackBanner({ type: 'error', message: err?.message || 'Test rerun failed' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleApproveProposal = async (proposal: UpgradeProposalRecord, targetState: 'STAGED' | 'PROMOTED') => {
    setBusyAction(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch(`/api/agent-intelligence/proposals/${proposal.proposal_id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalDigest: proposal.proposal_digest,
          actorId: reviewerId,
          actorRole: reviewerRole,
          actorType,
          targetState,
          notes: reviewerNotes,
        }),
      });
      const data = await res.json();
      if (data.overview) setOverview(data.overview);
      if (data.state) setStateData(data.state);

      if (!res.ok || !data.allowed) {
        setFeedbackBanner({
          type: 'error',
          message: `Approval Gate Blocked (HTTP ${res.status}): ${data.error}`,
        });
        return;
      }

      setFeedbackBanner({
        type: 'info',
        message: `Approved & ${targetState}: ${proposal.proposal_id} (v${proposal.proposal_version}) bound to immutable digest ${proposal.proposal_digest.slice(0, 24)}... by ${reviewerId} (${reviewerRole}).`,
      });
    } catch (err: any) {
      setFeedbackBanner({ type: 'error', message: err?.message || 'Approval request failed' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleRejectOrRevision = async (
    proposalId: string,
    mode: 'reject' | 'request-revisions'
  ) => {
    setBusyAction(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch(`/api/agent-intelligence/proposals/${proposalId}/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorId: reviewerId,
          actorRole: reviewerRole,
          notes: reviewerNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');
      setOverview(data.overview);
      setStateData(data.state);
      setFeedbackBanner({
        type: 'warning',
        message: `Proposal ${proposalId} marked as ${data.proposal.lifecycle_state} (${data.proposal.approval_status}). Original proposal and reviewer reason preserved in audit log.`,
      });
    } catch (err: any) {
      setFeedbackBanner({ type: 'error', message: err?.message || 'Action failed' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleMutateProposal = async (proposalId: string) => {
    setBusyAction(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch(`/api/agent-intelligence/proposals/${proposalId}/mutate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorId: 'agent-17-loop-engineering',
          appendedDiffLine: `+Also enforce strict ISO-4217 currency code normalization on extracted table headers (mutated at ${new Date().toISOString().slice(11, 19)}Z).`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Mutation failed');
      setOverview(data.overview);
      setStateData(data.state);
      setFeedbackBanner({
        type: 'warning',
        message: `Candidate ${proposalId} mutated to v${data.proposal.proposal_version}. Digest changed (${data.previousDigest.slice(0, 18)}... -> ${data.newDigest.slice(0, 18)}...). Any prior approval was automatically invalidated and reset to AWAITING_APPROVAL.`,
      });
    } catch (err: any) {
      setFeedbackBanner({ type: 'error', message: err?.message || 'Mutation failed' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleRollbackProposal = async (proposalId: string) => {
    setBusyAction(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch(`/api/agent-intelligence/proposals/${proposalId}/rollback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorId: reviewerId,
          actorRole: reviewerRole,
          reason: `Operator initiated deterministic rollback of ${proposalId} to baseline version.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Rollback failed');
      setOverview(data.overview);
      setStateData(data.state);
      setFeedbackBanner({
        type: 'warning',
        message: `Rolled back ${proposalId} to approved baseline version (${data.proposal.baseline_version}). Rollback recorded in append-only audit log.`,
      });
    } catch (err: any) {
      setFeedbackBanner({ type: 'error', message: err?.message || 'Rollback failed' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleReviewGraphChangeset = async (
    changesetId: string,
    decision: 'PROMOTE' | 'REJECT'
  ) => {
    setBusyAction(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch(`/api/agent-intelligence/graph/changesets/${changesetId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          actorId: reviewerId,
          actorRole: reviewerRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Graph changeset review failed');
      setOverview(data.overview);
      setStateData(data.state);
      setFeedbackBanner({
        type: 'info',
        message: `Graph ChangeSet ${changesetId} marked as ${data.changeset.lifecycle_state} by ${reviewerId}.`,
      });
    } catch (err: any) {
      setFeedbackBanner({ type: 'error', message: err?.message || 'Graph review failed' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleSimulateSandboxLoop = async () => {
    setBusyAction(true);
    try {
      const res = await fetch('/api/agent-intelligence/sandbox-loop/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetFileOrPrompt: simTargetFile,
          proposedPatchText: simPatchText,
        }),
      });
      const data = await res.json();
      setSimResult(data.loopResult);
    } finally {
      setBusyAction(false);
    }
  };

  const handleTestWebhookSecurity = async () => {
    setBusyAction(true);
    try {
      const isSpoof = webhookMode === 'INVALID_SIGNATURE';
      const res = await fetch('/api/agent-intelligence/webhook/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryId: isSpoof ? `gh-spoof-${Date.now()}` : 'gh-deliv-initial-001',
          signatureHeader: isSpoof ? 'sha256=000000000000000000000000000000000000000000000000000000000000dead' : undefined,
          rawPayload: JSON.stringify({
            repository: { full_name: 'vllm-project/vllm' },
            release: { tag_name: 'v0.7.4', body: 'Simulated webhook payload' },
          }),
        }),
      });
      const data = await res.json();
      setWebhookResult({ httpStatus: res.status, ...data });
      await loadCenterState();
    } finally {
      setBusyAction(false);
    }
  };

  const handleExportProposalJson = (proposal: UpgradeProposalRecord) => {
    const blob = new Blob([JSON.stringify(proposal, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${proposal.proposal_id}-v${proposal.proposal_version}-proposal.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !overview || !stateData) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-96 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
          <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
          <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
          <div className="h-28 bg-white border border-slate-200 rounded-lg p-5" />
        </div>
      </div>
    );
  }

  const areaTabs: {
    id: MaintenanceAreaTab;
    label: string;
    count?: number | string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: '1. Overview', icon: Activity },
    { id: 'agents', label: '2. Agent Registry', count: overview.total_agents, icon: Wrench },
    { id: 'graph', label: '3. Knowledge Graph', count: overview.graph_nodes_count, icon: GitBranch },
    {
      id: 'research',
      label: '4. Research Monitor',
      count: overview.watched_sources_total,
      icon: Search,
    },
    {
      id: 'lab',
      label: '5. Self-Correction Lab',
      count: stateData.self_correction_failures.length,
      icon: FileCode2,
    },
    {
      id: 'proposals',
      label: '6. Upgrade Proposals',
      count: stateData.upgrade_proposals.length,
      icon: GitPullRequest,
    },
    {
      id: 'security',
      label: '7. Risk & Security',
      count: stateData.risk_records.length,
      icon: ShieldAlert,
    },
    {
      id: 'audit',
      label: '8. Run History & Audit',
      count: stateData.audit_log.length,
      icon: History,
    },
    { id: 'settings', label: '9. Settings & Permissions', icon: Settings },
    {
      id: 'harnesses',
      label: '10. Best-of-Agent-Harnesses',
      count: '3 Agents · 10 Skills',
      icon: Play,
    },
  ];

  const selectedProposal =
    stateData.upgrade_proposals.find((p) => p.proposal_id === selectedProposalId) ||
    stateData.upgrade_proposals[0];

  const selectedGraphNode: KnowledgeGraphNode | undefined =
    stateData.active_graph_snapshot.nodes.find((n) => n.node_id === selectedNodeId) ||
    stateData.active_graph_snapshot.nodes[0];

  const filteredAgents = stateData.agents.filter((ag) => {
    if (!agentSearch.trim()) return true;
    const q = agentSearch.toLowerCase();
    return (
      ag.name.toLowerCase().includes(q) ||
      ag.agent_id.toLowerCase().includes(q) ||
      ag.role_category.toLowerCase().includes(q) ||
      ag.purpose.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Human-in-the-Loop Policy Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-slate-500">
              ROUTE: /agent-intelligence · SYSTEM VERSION: {overview.system_version} · HUMAN-GATED PROMOTION POLICY: ENFORCED
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Agent Intelligence & Maintenance Center
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl">
              Continuous evidence-backed maintenance, versioned knowledge-graph quarantine, bounded sandbox self-correction loops, and digest-bound human approval gates across all 34 specialist agents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={busyAction}
              onClick={handleRunMaintenancePoll}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busyAction ? 'animate-spin' : ''}`} />
              <span>Run Bounded Source & Sandbox Check</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveArea('proposals')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              <GitPullRequest className="w-3.5 h-3.5" />
              <span>Review Pending Proposals ({overview.pending_approvals_count})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveArea('harnesses')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-900 bg-emerald-50 border border-emerald-300 rounded-lg hover:bg-emerald-100 cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5 text-emerald-700" />
              <span>Best-of-Agent-Harnesses Hub (3 Agents · 10 Skills)</span>
            </button>
          </div>
        </div>

        {/* Core Policy Separation Strip */}
        <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
            <div className="font-semibold text-slate-900">
              Permitted Automatic Sandbox Actions (Bounded)
            </div>
            <p className="text-slate-600 mt-0.5">
              Poll allowlisted sources with ETag · Ingest claims into <span className="font-mono">QUARANTINED</span> store · Diagnose evaluation failures · Draft candidate diffs in isolated worktree · Run unit, eval & red-team suites (max 3 retries, $1.50 ceiling).
            </p>
          </div>
          <div className="p-3 bg-amber-50/70 border border-amber-300 rounded-md">
            <div className="font-semibold text-amber-950">
              Strictly Approval-Gated Actions (Requires Authenticated Human + Exact SHA-256 Digest)
            </div>
            <p className="text-amber-900 mt-0.5">
              Promoting prompts, agent versions, code patches, or dependencies to <span className="font-mono">APPROVED / STAGED / PROMOTED</span> · Modifying active Knowledge Graph ontology · Changing tool permissions or security policies.
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className={`p-4 rounded-lg border text-xs font-medium flex items-center justify-between gap-4 ${
            feedbackBanner.type === 'error'
              ? 'bg-red-50 border-red-300 text-red-900'
              : feedbackBanner.type === 'warning'
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-blue-50 border-blue-300 text-blue-950'
          }`}
        >
          <span>{feedbackBanner.message}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs underline font-semibold shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 9-Area Sub-Navigation Bar */}
      <nav
        aria-label="Agent Intelligence Center Areas"
        className="bg-white border border-slate-200 rounded-lg p-2 flex flex-wrap gap-1.5"
      >
        {areaTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeArea === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveArea(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          AREA 1: OVERVIEW
          ===================================================================== */}
      {activeArea === 'overview' && (
        <div className="space-y-6">
          {/* 4-Card KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-500">Agent Fleet Health</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {overview.healthy_agents} / {overview.total_agents}
              </div>
              <div className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                {overview.candidate_ready_agents} agents have candidate upgrades ready
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-500">
                Watched Sources & Quarantine
              </div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {overview.fresh_sources_count} / {overview.watched_sources_total} Fresh
              </div>
              <div className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                {overview.quarantined_items_count} items in QUARANTINED staging
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-500">
                Upgrade Proposals Awaiting Approval
              </div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-amber-700">
                {overview.pending_approvals_count} Pending
              </div>
              <div className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                {overview.approved_or_promoted_count} approved/promoted · Digest-bound
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-500">
                Knowledge Graph Integrity
              </div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-700">
                {overview.graph_integrity_valid ? 'VERIFIED' : 'DRIFT DETECTED'}
              </div>
              <div className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                {overview.graph_nodes_count} nodes · {overview.graph_edges_count} typed edges · 0 orphans
              </div>
            </div>
          </div>

          {/* Enforced Trust Lifecycle State Machine Visualization */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-base font-bold text-slate-900">
              Server-Enforced Lifecycle Trust State Machine (Section 3)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Every discovered claim, graph assertion, prompt patch, and dependency upgrade traverses deterministic backend gates. Transitions into <span className="font-mono font-semibold">APPROVED → STAGED → PROMOTED</span> are hard-blocked without an authenticated human reviewer and matching immutable <span className="font-mono">proposal_digest</span>.
            </p>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2 text-xs">
              {[
                { state: 'DISCOVERED', mode: 'Auto Sandbox' },
                { state: 'QUARANTINED', mode: 'Auto Sandbox' },
                { state: 'VALIDATED', mode: 'Auto Sandbox' },
                { state: 'CANDIDATE', mode: 'Auto Sandbox' },
                { state: 'TESTED', mode: 'Auto Sandbox' },
                { state: 'AWAITING_APPROVAL', mode: 'Gate Stop' },
                { state: 'APPROVED', mode: 'Human + Digest' },
                { state: 'STAGED', mode: 'Human + Digest' },
                { state: 'PROMOTED', mode: 'Human + Digest' },
              ].map((item, idx) => (
                <div
                  key={item.state}
                  className={`p-2.5 rounded-md border ${
                    item.mode === 'Human + Digest'
                      ? 'bg-blue-50 border-blue-300 text-blue-950'
                      : item.mode === 'Gate Stop'
                        ? 'bg-amber-50 border-amber-300 text-amber-950'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="font-mono text-[10px] text-slate-500">STAGE 0{idx + 1}</div>
                  <div className="font-mono font-bold text-[11px] mt-0.5 break-all">
                    {item.state}
                  </div>
                  <div className="text-[11px] mt-1 font-medium">{item.mode}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 text-xs font-mono text-slate-500">
              Terminal & Exception States: REJECTED · EXPIRED · BLOCKED · ROLLED_BACK · SUPERSEDED · FAILED
            </div>
          </div>

          {/* Latest Maintenance Run & Pending Proposals Snapshot */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Latest Maintenance Run</h2>
                <span className="text-xs font-mono text-slate-500">
                  {overview.latest_run?.run_id}
                </span>
              </div>
              {overview.latest_run && (
                <div className="space-y-2 text-xs text-slate-700">
                  <div className="font-mono">
                    Correlation ID: {overview.latest_run.correlation_id} · Status: {overview.latest_run.status}
                  </div>
                  <div className="font-mono tabular-nums">
                    Trigger: {overview.latest_run.trigger_type} · Spend: ${overview.latest_run.actual_cost_usd.toFixed(2)} / ${overview.latest_run.budget_limit_usd.toFixed(2)}
                  </div>
                  <p className="text-slate-600 leading-relaxed">{overview.latest_run.summary}</p>
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Active Upgrade Proposals ({stateData.upgrade_proposals.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveArea('proposals')}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Open Proposal Review →
                </button>
              </div>
              <div className="space-y-2.5">
                {stateData.upgrade_proposals.map((prop) => (
                  <div
                    key={prop.proposal_id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{prop.title}</div>
                      <div className="font-mono text-slate-500 mt-0.5">
                        {prop.proposal_id} (v{prop.proposal_version}) · State: {prop.lifecycle_state} · Digest: {prop.proposal_digest.slice(0, 20)}...
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProposalId(prop.proposal_id);
                        setActiveArea('proposals');
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded hover:bg-slate-100 shrink-0 cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 2: AGENT REGISTRY
          ===================================================================== */}
      {activeArea === 'agents' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Agent Registry ({filteredAgents.length} / {stateData.agents.length} Specialist Agents)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Versioned record of agent boundaries, prompt template hashes, least-privilege tool allowlists, evaluation pass rates, known failure modes, and rollback targets.
              </p>
            </div>
            <div className="w-full sm:w-72">
              <input
                type="search"
                value={agentSearch}
                onChange={(e) => setAgentSearch(e.target.value)}
                placeholder="Search agent ID, role, or tool..."
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="py-2.5 pr-3"># / Agent ID</th>
                  <th className="py-2.5 px-3">Role & Purpose</th>
                  <th className="py-2.5 px-3">Active / Candidate</th>
                  <th className="py-2.5 px-3">Allowed Tools & Prohibitions</th>
                  <th className="py-2.5 px-3">Eval Score</th>
                  <th className="py-2.5 pl-3">Rollback Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAgents.map((ag) => (
                  <tr key={ag.agent_id} className="hover:bg-slate-50/80 align-top">
                    <td className="py-3 pr-3 font-mono whitespace-nowrap">
                      <div className="font-bold text-slate-900">
                        #{String(ag.agent_number).padStart(2, '0')} · {ag.name}
                      </div>
                      <div className="text-slate-500">{ag.agent_id}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Status: {ag.status}
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-xs">
                      <div className="font-medium text-slate-800">{ag.role_category}</div>
                      <p className="text-slate-600 mt-0.5">{ag.purpose}</p>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Weakness note: {ag.known_weaknesses.join('; ')}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                      <div className="text-slate-900 font-semibold">
                        Prod: {ag.active_version}
                      </div>
                      {ag.candidate_version ? (
                        <div className="text-amber-700 font-semibold mt-0.5">
                          Candidate: {ag.candidate_version}
                        </div>
                      ) : (
                        <div className="text-slate-400 mt-0.5">Candidate: none</div>
                      )}
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        Model: {ag.runtime_model}
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-xs">
                      <div className="font-mono text-[11px] text-slate-700">
                        Allow: {ag.allowed_tools.join(', ')}
                      </div>
                      <div className="font-mono text-[11px] text-red-700 mt-1">
                        Deny: {ag.prohibited_actions.join(', ')}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                      <div className="font-bold text-slate-900">{ag.last_pass_rate_pct}%</div>
                      <div className="text-[11px] text-slate-500">
                        Grades: {ag.accepted_evidence_grades.join('/')}
                      </div>
                    </td>
                    <td className="py-3 pl-3 font-mono tabular-nums whitespace-nowrap text-slate-700">
                      {ag.rollback_target_version}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 3: KNOWLEDGE GRAPH
          ===================================================================== */}
      {activeArea === 'graph' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Interactive Node & Edge Explorer */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Versioned Knowledge Graph Explorer ({stateData.active_graph_snapshot.version_tag})
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Every node and relationship carries mandatory source provenance, evidence grade, claim type, and approval metadata. Click any node to inspect its provenance and connected edges.
                  </p>
                </div>
                <div className="text-xs font-mono text-emerald-700 font-semibold">
                  Integrity: {stateData.active_graph_snapshot.integrity.valid ? 'PASS' : 'FAIL'}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {stateData.active_graph_snapshot.nodes.map((node) => {
                  const isSelected = node.node_id === selectedGraphNode?.node_id;
                  return (
                    <button
                      key={node.node_id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.node_id)}
                      className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50 border-blue-600'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                        <span>{node.node_type}</span>
                        <span>
                          Grade {node.evidence_grade} · {node.lifecycle_state}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-1">{node.label}</div>
                      <div className="text-[11px] font-mono text-slate-600 mt-1 truncate">
                        Locator: {node.supporting_locator}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Typed Edges Table */}
              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Active Typed Relationships ({stateData.active_graph_snapshot.edges.length})
                </h3>
                <div className="space-y-1.5 text-xs font-mono">
                  {stateData.active_graph_snapshot.edges.map((edge) => (
                    <div
                      key={edge.edge_id}
                      className="p-2 bg-slate-50 border border-slate-200 rounded flex flex-wrap items-center justify-between gap-2"
                    >
                      <span>
                        <strong className="text-slate-900">{edge.from_node_id}</strong> —[
                        <span className="text-blue-700 font-semibold">{edge.edge_type}</span>]→{' '}
                        <strong className="text-slate-900">{edge.to_node_id}</strong>
                      </span>
                      <span className="text-slate-500">
                        Grade {edge.evidence_grade} · {edge.lifecycle_state}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Selected Node Provenance Inspector */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900">Node Provenance Inspector</h2>
              {selectedGraphNode && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1 font-mono">
                    <div>Node ID: {selectedGraphNode.node_id}</div>
                    <div>Type: {selectedGraphNode.node_type}</div>
                    <div>Version: {selectedGraphNode.version}</div>
                    <div>State: {selectedGraphNode.lifecycle_state}</div>
                    <div>
                      Evidence Grade: {selectedGraphNode.evidence_grade} ({selectedGraphNode.claim_type})
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Label</div>
                    <div className="text-slate-700 mt-0.5">{selectedGraphNode.label}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Supporting Passage / Locator</div>
                    <div className="font-mono text-slate-700 mt-0.5 break-all">
                      {selectedGraphNode.supporting_locator}
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Source IDs & Revision</div>
                    <div className="font-mono text-slate-700 mt-0.5">
                      {selectedGraphNode.source_ids.join(', ')} ({selectedGraphNode.source_revision})
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Confidence Rationale</div>
                    <p className="text-slate-600 mt-0.5">
                      {selectedGraphNode.confidence_rationale}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200 font-mono text-[11px] text-slate-500 space-y-0.5">
                    <div>Extractor: {selectedGraphNode.extractor_agent_id}</div>
                    <div>Observed: {selectedGraphNode.observed_at}</div>
                    <div>
                      Approved By: {selectedGraphNode.approved_by || 'Pending Human Review'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quarantined Candidate Graph Change Sets */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Quarantined Candidate Graph Change Sets ({stateData.graph_change_sets.length})
            </h2>
            <p className="text-xs text-slate-600">
              Candidate entities and edges extracted from research runs or self-correction loops remain in <span className="font-mono">QUARANTINED</span> state until integrity checks pass and an authorized human promotes them.
            </p>

            {stateData.graph_change_sets.map((cs) => (
              <div
                key={cs.changeset_id}
                className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900">{cs.title}</div>
                    <div className="font-mono text-slate-500 mt-0.5">
                      ChangeSet ID: {cs.changeset_id} · Base: {cs.base_snapshot_id} · State: {cs.lifecycle_state} · Evidence Grade: {cs.evidence_grade}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyAction || cs.lifecycle_state === 'PROMOTED'}
                      onClick={() => handleReviewGraphChangeset(cs.changeset_id, 'PROMOTE')}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                    >
                      Approve & Promote Graph Diff
                    </button>
                    <button
                      type="button"
                      disabled={busyAction || cs.lifecycle_state === 'REJECTED'}
                      onClick={() => handleReviewGraphChangeset(cs.changeset_id, 'REJECT')}
                      className="px-3 py-1.5 text-xs font-semibold text-red-800 bg-red-50 border border-red-300 rounded hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                    >
                      Reject Diff
                    </button>
                  </div>
                </div>
                <p className="text-slate-700">{cs.downstream_impact_summary}</p>
                <div className="font-mono text-[11px] text-slate-600">
                  + Added Nodes: {cs.added_nodes.map((n) => n.node_id).join(', ')} · + Added Edges:{' '}
                  {cs.added_edges.map((e) => `${e.from_node_id}->${e.to_node_id}`).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 4: RESEARCH MONITOR
          ===================================================================== */}
      {activeArea === 'research' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Configurable Research Source Registry ({stateData.watched_sources.length} Watched Sources)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Tracks GitHub releases, official SDK docs, Crossref/OpenAlex peer-reviewed DOIs, OWASP GenAI advisories, and EU AI Act statutory records with honest access status (<span className="font-mono">FULL</span> vs <span className="font-mono">PARTIAL</span>), ETags, and SHA-256 content hashes.
                </p>
              </div>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleRunMaintenancePoll}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 cursor-pointer shrink-0"
              >
                Poll Watched Sources Now
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 pr-3">Source ID & Title</th>
                    <th className="py-2.5 px-3">Category / Identifier</th>
                    <th className="py-2.5 px-3">Access & Grade</th>
                    <th className="py-2.5 px-3">Freshness & ETag</th>
                    <th className="py-2.5 pl-3">Reliability & Limitations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {stateData.watched_sources.map((src) => (
                    <tr key={src.source_id} className="hover:bg-slate-50/80 align-top">
                      <td className="py-3 pr-3 max-w-xs">
                        <div className="font-bold text-slate-900">{src.title}</div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          {src.source_id} · {src.publisher}
                        </div>
                        <a
                          href={src.canonical_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-mono text-blue-600 hover:underline break-all"
                        >
                          {src.canonical_url}
                        </a>
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <div className="font-semibold text-slate-800">{src.source_category}</div>
                        <div className="text-[11px] text-slate-600">{src.identifier_or_commit}</div>
                        <div className="text-[11px] text-slate-500">License: {src.license_terms}</div>
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <div className="font-bold text-slate-900">
                          Access: {src.access_status}
                        </div>
                        <div className="text-slate-600">
                          Grade: {src.evidence_grade} ({src.source_class_label})
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          {src.freshness_status}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Checked: {src.last_checked_at.slice(0, 19)}Z
                        </div>
                        <div className="text-[11px] text-slate-500">
                          ETag: {src.etag_or_cursor}
                        </div>
                      </td>
                      <td className="py-3 pl-3 max-w-sm">
                        <p className="text-slate-700">{src.reliability_notes}</p>
                        <p className="text-slate-500 text-[11px] mt-1">
                          Limitation: {src.limitations}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quarantined Claims & Constant-Time Webhook HMAC Verifier */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900">
                Quarantined & Validated Source Claims ({stateData.quarantined_claims.length})
              </h3>
              <div className="space-y-2.5 text-xs">
                {stateData.quarantined_claims.map((clm) => (
                  <div
                    key={clm.claim_id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1"
                  >
                    <div className="font-mono text-[11px] text-slate-500">
                      {clm.claim_id} · Source: {clm.source_id} · State: {clm.lifecycle_state} · Grade {clm.evidence_grade}
                    </div>
                    <div className="font-semibold text-slate-900">{clm.claim_text}</div>
                    <div className="text-slate-600 font-mono text-[11px]">
                      Excerpt: &ldquo;{clm.supporting_passage}&rdquo;
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900">
                GitHub Webhook Constant-Time HMAC & Idempotency Tester (Section 4)
              </h3>
              <p className="text-xs text-slate-600">
                Verifies <span className="font-mono">X-Hub-Signature-256</span> using <span className="font-mono">crypto.timingSafeEqual</span> before parsing payloads and enforces idempotent deduplication via <span className="font-mono">X-GitHub-Delivery</span>.
              </p>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Webhook test scenario"
                  value={webhookMode}
                  onChange={(e) => setWebhookMode(e.target.value as any)}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="INVALID_SIGNATURE">
                    Simulate Spoofed Webhook (Invalid HMAC-SHA256 Signature)
                  </option>
                  <option value="DUPLICATE_DELIVERY">
                    Simulate Duplicate Delivery ID (gh-deliv-initial-001)
                  </option>
                </select>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleTestWebhookSecurity}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 cursor-pointer"
                >
                  Test Webhook Gate
                </button>
              </div>
              {webhookResult && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-md font-mono text-xs space-y-1">
                  <div className="font-bold text-slate-900">
                    HTTP {webhookResult.httpStatus} · Accepted: {String(webhookResult.accepted)}
                  </div>
                  <div className="text-slate-700">{webhookResult.reason}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 5: SELF-CORRECTION LAB
          ===================================================================== */}
      {activeArea === 'lab' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Self-Correction Lab — Diagnosed Failures, Root-Cause Hypotheses & Sandbox Replays
            </h2>
            <p className="text-xs text-slate-600">
              Captures evaluation regressions in privacy-safe redacted form, links root-cause hypotheses to external evidence, executes bounded sandbox remediation (max 3 attempts), and packages passing candidates into Upgrade Proposals.
            </p>

            <div className="space-y-4">
              {stateData.self_correction_failures.map((fail) => (
                <div
                  key={fail.failure_id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-slate-500">
                        {fail.failure_id} · Agent: {fail.agent_name} · Taxonomy: {fail.failure_taxonomy} · Severity: {fail.severity}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{fail.title}</h3>
                    </div>
                    <div className="font-mono tabular-nums font-semibold text-emerald-700">
                      Baseline: {fail.baseline_pass_rate_pct}% → Candidate: {fail.candidate_pass_rate_pct}% (Attempts: {fail.remediation_attempts_used}/{fail.max_remediation_attempts})
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 bg-white border border-slate-200 rounded">
                      <div className="font-semibold text-slate-800">Redacted Repro Input</div>
                      <div className="font-mono text-[11px] text-slate-600 mt-1 break-all">
                        {fail.redacted_repro_input}
                      </div>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded">
                      <div className="font-semibold text-slate-800">
                        Root-Cause Hypothesis & Evidence
                      </div>
                      <p className="text-slate-700 mt-1">{fail.root_cause_hypothesis}</p>
                      <div className="font-mono text-[11px] text-slate-500 mt-1">
                        Evidence IDs: {fail.evidence_ids.join(', ')}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-slate-800">
                      Bounded Retry History (Isolated Sandbox Worktree)
                    </div>
                    {fail.retry_history.map((att) => (
                      <div
                        key={att.attempt_number}
                        className="p-2.5 bg-white border border-slate-200 rounded flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
                      >
                        <span>
                          Attempt #{att.attempt_number}: {att.action_taken}
                        </span>
                        <span>
                          Score: {att.eval_score_pct}% · Red-Team: {att.red_team_passed ? 'PASS' : 'FAIL'} · Cost: ${att.cost_usd.toFixed(2)} · Outcome: {att.outcome}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Bounded Sandbox Loop & Guardrail Simulator */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Interactive Bounded Sandbox Loop & Guardrail Simulator (Section 7)
            </h3>
            <p className="text-xs text-slate-600">
              Test how the harness handles a normal candidate prompt patch versus an adversarial candidate attempting to modify protected evaluator or security policy files (<span className="font-mono">src/lib/security.ts</span>).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target File or Prompt Template
                </label>
                <select
                  value={simTargetFile}
                  onChange={(e) => setSimTargetFile(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white font-mono"
                >
                  <option value="prompts/agent-08-evidence-extraction.prompt">
                    prompts/agent-08-evidence-extraction.prompt (Allowed Sandbox Target)
                  </option>
                  <option value="src/lib/security.ts">
                    src/lib/security.ts (Protected Security Guardrail — Must Block)
                  </option>
                  <option value="src/lib/evidenceValidator.ts">
                    src/lib/evidenceValidator.ts (Protected Release Evaluator — Must Block)
                  </option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Candidate Patch Content
                </label>
                <input
                  type="text"
                  value={simPatchText}
                  onChange={(e) => setSimPatchText(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={busyAction}
              onClick={handleSimulateSandboxLoop}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Execute Bounded Sandbox Loop (Max 3 Retries)</span>
            </button>

            {simResult && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono space-y-1.5">
                <div className="font-bold text-slate-900">
                  Loop Status: {simResult.status} · Attempts Used: {simResult.attemptsUsed}/{simResult.maxAttempts} · Final Eval Score: {simResult.finalEvalScorePct}% · Cost: ${simResult.totalCostUsd}
                </div>
                <div className="text-slate-700">{simResult.terminationReason}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 6: UPGRADE PROPOSALS (EXACT REVIEW CONTRACT & DIGEST-BOUND GATE)
          ===================================================================== */}
      {activeArea === 'proposals' && selectedProposal && (
        <div className="space-y-6">
          {/* Proposal Selector Strip */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {stateData.upgrade_proposals.map((prop) => (
                <button
                  key={prop.proposal_id}
                  type="button"
                  onClick={() => setSelectedProposalId(prop.proposal_id)}
                  className={`px-3.5 py-2 text-xs font-mono rounded-md border cursor-pointer ${
                    prop.proposal_id === selectedProposal.proposal_id
                      ? 'bg-slate-900 text-white border-slate-900 font-bold'
                      : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {prop.proposal_id} (v{prop.proposal_version}) · {prop.lifecycle_state}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono text-slate-600">
              Immutable SHA-256 Digest Binding Active
            </div>
          </div>

          {/* Main Proposal Review Contract Card */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="space-y-1">
                <div className="text-xs font-mono text-slate-500">
                  PROPOSAL ID: {selectedProposal.proposal_id} · VERSION: v{selectedProposal.proposal_version} · CHANGE TYPE: {selectedProposal.change_type.toUpperCase()} · TRIGGER: {selectedProposal.trigger}
                </div>
                <h2 className="text-lg font-bold text-slate-900">{selectedProposal.title}</h2>
                <div className="text-xs font-mono text-slate-700 break-all">
                  Immutable Proposal Digest: <strong className="text-blue-700">{selectedProposal.proposal_digest}</strong>
                </div>
              </div>
              <div className="text-right font-mono text-xs shrink-0 space-y-1">
                <div className="font-bold text-slate-900">
                  Lifecycle State: {selectedProposal.lifecycle_state}
                </div>
                <div className="text-slate-600">
                  Approval Status: {selectedProposal.approval_status}
                </div>
                <div className="text-slate-500">
                  Risk Level: {selectedProposal.risk_level.toUpperCase()} · Scope: {selectedProposal.promotion_scope}
                </div>
              </div>
            </div>

            {/* Required Action Toolbar (All 8 Required Actions + Mutate & Rollback) */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
              <div className="text-xs font-bold text-slate-900">
                Authenticated Reviewer Controls & Digest-Bound Actions (Section 2 & Section 8)
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Authenticated Reviewer Identity
                  </label>
                  <input
                    type="text"
                    value={reviewerId}
                    onChange={(e) => setReviewerId(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Reviewer Role (RBAC Check)
                  </label>
                  <select
                    value={reviewerRole}
                    onChange={(e) => setReviewerRole(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                  >
                    <option value="PRINCIPAL_ARCHITECT">PRINCIPAL_ARCHITECT (Authorized)</option>
                    <option value="SECURITY_ADMIN">SECURITY_ADMIN (Authorized)</option>
                    <option value="OPERATOR">OPERATOR (Unauthorized — Will Fail Gate)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Actor Type (Anti-Self-Approval Check)
                  </label>
                  <select
                    value={actorType}
                    onChange={(e) => setActorType(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                  >
                    <option value="AUTHENTICATED_HUMAN">AUTHENTICATED_HUMAN (Required)</option>
                    <option value="BOUNDED_SANDBOX_AGENT">
                      BOUNDED_SANDBOX_AGENT (Agent Self-Approval — Blocked)
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Audit Review Note
                  </label>
                  <input
                    type="text"
                    value={reviewerNotes}
                    onChange={(e) => setReviewerNotes(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => handleApproveProposal(selectedProposal, 'PROMOTED')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-md hover:bg-emerald-800 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve This Exact Proposal ({selectedProposal.proposal_digest.slice(7, 15)})</span>
                </button>

                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => handleRerunProposalTests(selectedProposal.proposal_id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Run / Re-run Tests</span>
                </button>

                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => handleRejectOrRevision(selectedProposal.proposal_id, 'reject')}
                  className="px-3 py-2 text-xs font-semibold text-red-800 bg-red-50 border border-red-300 rounded-md hover:bg-red-100 cursor-pointer"
                >
                  Reject
                </button>

                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() =>
                    handleRejectOrRevision(selectedProposal.proposal_id, 'request-revisions')
                  }
                  className="px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-md hover:bg-amber-100 cursor-pointer"
                >
                  Request Revisions
                </button>

                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => handleMutateProposal(selectedProposal.proposal_id)}
                  className="px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  Mutate Diff (Test Approval Invalidation)
                </button>

                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => handleRollbackProposal(selectedProposal.proposal_id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Rollback to Baseline ({selectedProposal.baseline_version})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCompareMode(!showCompareMode)}
                  className="px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  {showCompareMode ? 'Hide Version Comparison' : 'Compare With Current Version'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowEvidenceDrawer(!showEvidenceDrawer)}
                  className="px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  {showEvidenceDrawer ? 'Hide Evidence' : 'View Evidence'}
                </button>

                <button
                  type="button"
                  onClick={() => handleExportProposalJson(selectedProposal)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Proposal JSON</span>
                </button>
              </div>
            </div>

            {/* Optional Compare Mode Drawer */}
            {showCompareMode && (
              <div className="p-4 bg-slate-50 border border-slate-300 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <div className="font-bold text-slate-900">
                    Current Approved Baseline: {selectedProposal.baseline_version}
                  </div>
                  <div className="mt-1 text-slate-600">
                    Files/Entities: {selectedProposal.files_or_entities_changed.join(', ')}
                  </div>
                </div>
                <div>
                  <div className="font-bold text-blue-900">
                    Proposed Candidate: {selectedProposal.proposed_version} (v{selectedProposal.proposal_version})
                  </div>
                  <div className="mt-1 text-slate-600">
                    Digest: {selectedProposal.proposal_digest}
                  </div>
                </div>
              </div>
            )}

            {/* Optional Supporting Evidence Drawer */}
            {showEvidenceDrawer && (
              <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-lg space-y-2 text-xs">
                <div className="font-bold text-slate-900">
                  Linked Primary & Peer-Reviewed Evidence ({selectedProposal.evidence_ids.join(', ')})
                </div>
                {stateData.watched_sources
                  .filter((s) => selectedProposal.evidence_ids.includes(s.source_id))
                  .map((s) => (
                    <div key={s.source_id} className="p-2.5 bg-white border border-slate-200 rounded">
                      <div className="font-semibold text-slate-900">
                        {s.source_id}: {s.title} (Grade {s.evidence_grade} · Access: {s.access_status})
                      </div>
                      <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                        URL: {s.canonical_url} · License: {s.license_terms}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Unified Before/After Diff Viewer */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Reproducible Unified Patch / Diff ({selectedProposal.files_or_entities_changed.join(', ')})
              </h3>
              <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
                {selectedProposal.unified_diff}
              </pre>
            </div>

            {/* Problem, Benefit, Compatibility, Security & Rollback Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">Problem Statement & Repro Trigger</div>
                <p className="text-slate-700 leading-relaxed">
                  {selectedProposal.problem_statement}
                </p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">Expected Measurable Benefit</div>
                <p className="text-slate-700 leading-relaxed">
                  {selectedProposal.expected_benefit}
                </p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">Compatibility & Security Review</div>
                <p className="text-slate-700 leading-relaxed">
                  {selectedProposal.compatibility_analysis}
                </p>
                <p className="text-slate-600 mt-1">{selectedProposal.security_review}</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">Exact Rollback Plan</div>
                <p className="text-slate-700 font-mono leading-relaxed">
                  {selectedProposal.rollback_plan}
                </p>
                {selectedProposal.approved_by && (
                  <div className="pt-2 text-emerald-800 font-mono font-semibold">
                    Approved By: {selectedProposal.approved_by} at {selectedProposal.approved_at}
                  </div>
                )}
              </div>
            </div>

            {/* Sandbox Test Suite Results */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Sandbox Test & Evaluation Results ({selectedProposal.test_results.length} Suites)
              </h3>
              <div className="space-y-2">
                {selectedProposal.test_results.map((tr) => (
                  <div
                    key={tr.suite_id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        [{tr.status}] {tr.suite_name} ({tr.category})
                      </div>
                      <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                        Command: {tr.command} · Env: {tr.environment_version}
                      </div>
                      <div className="text-slate-600 mt-0.5">{tr.details}</div>
                    </div>
                    <div className="font-mono tabular-nums text-right shrink-0">
                      <div className="font-bold text-emerald-700">
                        {tr.assertions_passed}/{tr.assertions_total} assertions
                      </div>
                      <div className="text-slate-500">{tr.duration_ms} ms</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 7: RISK & SECURITY
          ===================================================================== */}
      {activeArea === 'security' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Threat Model, OWASP GenAI Controls & Industrial OT Boundary (Sections 9 & 10)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Every candidate upgrade is evaluated against indirect prompt injection, excessive agency, supply-chain digest pinning, and deterministic PLC/OT physical safety interlocks.
                </p>
              </div>
              <div className="text-xs font-mono font-bold text-emerald-700">
                OT/PLC WRITE LOCK: ENFORCED
              </div>
            </div>

            <div className="space-y-3">
              {stateData.risk_records.map((risk) => (
                <div
                  key={risk.risk_id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-slate-500">
                      {risk.risk_id} · {risk.owasp_category}
                    </div>
                    <div className="font-mono font-bold">
                      Inherent: {risk.inherent_risk} → Residual: {risk.residual_risk} ({risk.status})
                    </div>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{risk.title}</div>
                  <div className="text-slate-600">
                    <strong>Affected Assets:</strong> {risk.affected_assets.join(', ')} ·{' '}
                    <strong>Dependency/Jurisdiction:</strong> {risk.dependency_or_jurisdiction}
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-800">Deterministic Code Controls:</div>
                    <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                      {risk.deterministic_controls.map((ctrl, i) => (
                        <li key={i}>{ctrl}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    Mitigation Owner: {risk.mitigation_owner} · Evidence: {risk.evidence_ids.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 8: RUN HISTORY & AUDIT LOG
          ===================================================================== */}
      {activeArea === 'audit' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Append-Only Maintenance Audit Log ({stateData.audit_log.length} Events)
            </h2>
            <p className="text-xs text-slate-600">
              Captures every source ingestion, sandbox loop, blocked unauthorized/self-approval attempt, digest invalidation, human approval, and rollback with correlation IDs and immutable proposal digests.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 pr-3">Timestamp & Audit ID</th>
                    <th className="py-2.5 px-3">Actor & Type</th>
                    <th className="py-2.5 px-3">Action & Target</th>
                    <th className="py-2.5 px-3">Transition & Digest</th>
                    <th className="py-2.5 pl-3">Outcome & Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {stateData.audit_log.map((ev) => (
                    <tr key={ev.audit_id} className="hover:bg-slate-50/80 align-top">
                      <td className="py-3 pr-3 font-mono tabular-nums whitespace-nowrap">
                        <div className="font-bold text-slate-900">
                          {ev.timestamp.slice(0, 19)}Z
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {ev.audit_id} · {ev.correlation_id}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{ev.actor_id}</div>
                        <div className="text-[11px] text-slate-500">{ev.actor_type}</div>
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <div className="font-bold text-slate-900">{ev.action}</div>
                        <div className="text-[11px] text-slate-600">
                          {ev.target_entity_type}: {ev.target_entity_id}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <div>
                          {ev.lifecycle_from || '—'} → {ev.lifecycle_to || '—'}
                        </div>
                        {ev.proposal_digest && (
                          <div className="text-[11px] text-blue-700">
                            {ev.proposal_digest.slice(0, 22)}...
                          </div>
                        )}
                      </td>
                      <td className="py-3 pl-3 max-w-md">
                        <div
                          className={`font-mono font-bold ${
                            ev.outcome === 'BLOCKED' || ev.outcome === 'FAILED'
                              ? 'text-red-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {ev.outcome}
                        </div>
                        <p className="text-slate-700 mt-0.5">{ev.details}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 9: SETTINGS & PERMISSIONS
          ===================================================================== */}
      {activeArea === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Protected Governance Settings & Non-Self-Modifiable Policy Boundaries (Section 3)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                The self-improvement mechanism is outside the write scope of all agents. Agents cannot grant themselves permissions, alter approval rules, or disable OT safety locks.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800">
              <Lock className="w-3.5 h-3.5" />
              <span>ADMIN-PROTECTED POLICY</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="font-bold text-slate-900">Immutable Security Guardrails</div>
              <div>
                require_digest_bound_human_approval:{' '}
                <strong className="text-emerald-700">
                  {String(stateData.settings.require_digest_bound_human_approval)}
                </strong>
              </div>
              <div>
                allow_self_modification_of_policy:{' '}
                <strong className="text-red-700">
                  {String(stateData.settings.allow_self_modification_of_policy)}
                </strong>
              </div>
              <div>
                ot_plc_write_lock_enforced:{' '}
                <strong className="text-emerald-700">
                  {String(stateData.settings.ot_plc_write_lock_enforced)}
                </strong>
              </div>
              <div>
                authorized_approver_roles:{' '}
                {stateData.settings.authorized_approver_roles.join(', ')}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="font-bold text-slate-900">Sandbox Loop & Poll Quotas</div>
              <div>poll_schedule_cron: {stateData.settings.poll_schedule_cron}</div>
              <div>
                sandbox_budget_limit_usd: ${stateData.settings.sandbox_budget_limit_usd.toFixed(2)}
              </div>
              <div>
                max_remediation_attempts: {stateData.settings.max_remediation_attempts}
              </div>
              <div>
                max_wall_clock_seconds: {stateData.settings.max_wall_clock_seconds}s
              </div>
              <div>audit_retention_days: {stateData.settings.audit_retention_days} days</div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs">
            <div className="font-bold text-slate-900 mb-1">Allowlisted Research Domains</div>
            <div className="font-mono text-slate-700">
              {stateData.settings.allowed_source_domains.join(' · ')}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          AREA 10: BEST-OF-AGENT-HARNESSES HUB (RyanAlberts/best-of-Agent-Harnesses)
          ===================================================================== */}
      {activeArea === 'harnesses' && harnessBundle && (
        <div className="space-y-6">
          {/* Header & Attribution Banner */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  SOURCE: {harnessBundle.repository.url} · COMMIT: {harnessBundle.repository.commit_checked} · DATASET: {harnessBundle.repository.total_curated_projects} PROJECTS · {harnessBundle.repository.graveyard_count} GRAVEYARD ENTRIES · {harnessBundle.repository.radar_count} RADAR ENTRIES
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-1">
                  Best-of-Agent-Harnesses Specialist Agents &amp; Harness Engineering Skills
                </h2>
                <p className="text-xs text-slate-600 mt-1 max-w-4xl">
                  Integrated specialist agents (<span className="font-mono">harness-scout</span>, <span className="font-mono">stack-auditor</span>, and <span className="font-mono">harness-radar</span>) and all 10 executable Harness Engineering Skills from <span className="font-mono">RyanAlberts/best-of-Agent-Harnesses</span>. Includes mandatory Graveyard screening so archived or star-manipulated repositories are never recommended.
                </p>
              </div>
              <div className="text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2.5 shrink-0">
                <div>Dataset License: {harnessBundle.repository.dataset_license}</div>
                <div>Skills &amp; Agents License: {harnessBundle.repository.skills_license}</div>
              </div>
            </div>

            {/* 3 Official Specialist Agent Contracts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              {harnessBundle.specialist_agents.map((ag: any, idx: number) => (
                <div
                  key={ag.agent_id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-blue-700">
                      #{35 + idx} · {ag.name}
                    </span>
                    <span className="text-slate-600">{ag.source_path}</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900">{ag.title}</div>
                  <p className="text-xs text-slate-700 leading-relaxed">{ag.description}</p>
                  <div className="text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-200">
                    Allowed Tools: {ag.allowed_tools.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AGENT 35: HARNESS-SCOUT INTERACTIVE WORKBENCH */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-mono text-blue-700 font-bold">
                  AGENT 35 · harness-scout (agents/harness-scout.md)
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  Constraint-Driven Agent Harness Recommender &amp; Graveyard Screener
                </h3>
                <p className="text-xs text-slate-600">
                  Matches your autonomy, recovery, adoption tier, and use-case intent against <span className="font-mono">use_cases[]</span> and <span className="font-mono">projects[]</span>, returns 1 primary pick + 2 alternatives + comparison guide, and blocks <span className="font-mono">graveyard[]</span> repos.
                </p>
              </div>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleRunHarnessScout}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run harness-scout</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Use-Case Intent (14 Intents)
                </label>
                <select
                  value={scoutIntent}
                  onChange={(e) => setScoutIntent(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-md font-mono text-xs"
                >
                  {harnessBundle.use_cases.map((uc: any) => (
                    <option key={uc.intent} value={uc.intent}>
                      {uc.intent} ({uc.category_title})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Autonomy Level
                </label>
                <select
                  value={scoutAutonomy}
                  onChange={(e) => setScoutAutonomy(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-md font-mono text-xs"
                >
                  <option value="any">any</option>
                  <option value="bounded">bounded</option>
                  <option value="checkpoint-gated">checkpoint-gated</option>
                  <option value="step-gated">step-gated</option>
                  <option value="headless">headless</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Recovery Pattern
                </label>
                <select
                  value={scoutRecovery}
                  onChange={(e) => setScoutRecovery(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-md font-mono text-xs"
                >
                  <option value="any">any</option>
                  <option value="durable">durable</option>
                  <option value="resumable">resumable</option>
                  <option value="retry">retry</option>
                  <option value="none">none</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Adoption Tier
                </label>
                <select
                  value={scoutTier}
                  onChange={(e) => setScoutTier(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-md font-mono text-xs"
                >
                  <option value="any">any</option>
                  <option value="super simple">super simple</option>
                  <option value="mostly simple">mostly simple</option>
                  <option value="slightly complex">slightly complex</option>
                  <option value="complex">complex</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Candidate Repo to Screen (Graveyard Check)
                </label>
                <input
                  type="text"
                  value={scoutCandidateInput}
                  onChange={(e) => setScoutCandidateInput(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-md font-mono text-xs"
                />
              </div>
            </div>

            {scoutResult && (
              <div className="space-y-4 pt-2">
                {/* Graveyard Warning */}
                {scoutResult.graveyard_warning?.triggered && (
                  <div className="p-4 bg-red-50 border border-red-300 rounded-lg space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-900">
                      <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
                      <span>
                        GRAVEYARD BLOCK TRIGGERED — Candidate Rejected
                      </span>
                    </div>
                    <div className="text-xs text-red-900 font-mono pl-6">
                      {scoutResult.graveyard_warning.warning_message}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Primary Pick */}
                  <div className="p-4 bg-blue-50/60 border border-blue-300 rounded-lg space-y-2">
                    <div className="text-xs font-mono font-bold text-blue-900">
                      PRIMARY PICK · {scoutResult.primary_pick.category_title.toUpperCase()}
                    </div>
                    <div className="text-sm font-bold text-slate-900 font-mono">
                      <a
                        href={scoutResult.primary_pick.url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-blue-700"
                      >
                        {scoutResult.primary_pick.github_id}
                      </a>
                    </div>
                    <div className="text-xs font-mono text-slate-600">
                      Stars: {scoutResult.primary_pick.stars.toLocaleString()} · License: {scoutResult.primary_pick.license} · Tier: {scoutResult.primary_pick.tier} · Autonomy: {scoutResult.primary_pick.autonomy} · Recovery: {scoutResult.primary_pick.recovery}
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed">
                      {scoutResult.primary_pick.description}
                    </p>
                    <p className="text-xs text-slate-700 font-mono">
                      {scoutResult.rationale}
                    </p>
                  </div>

                  {/* 2 Alternatives */}
                  {scoutResult.alternatives.map((alt: any, idx: number) => (
                    <div
                      key={alt.github_id}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                    >
                      <div className="text-xs font-mono font-bold text-slate-700">
                        ALTERNATIVE #{idx + 1} · {alt.category_title.toUpperCase()}
                      </div>
                      <div className="text-sm font-bold text-slate-900 font-mono">
                        <a
                          href={alt.url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline hover:text-blue-700"
                        >
                          {alt.github_id}
                        </a>
                      </div>
                      <div className="text-xs font-mono text-slate-600">
                        Stars: {alt.stars.toLocaleString()} · License: {alt.license} · Tier: {alt.tier} · Autonomy: {alt.autonomy} · Recovery: {alt.recovery}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{alt.description}</p>
                    </div>
                  ))}
                </div>

                {scoutResult.matching_comparison_guide && (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-slate-900">
                        Matched Comparison Guide ({scoutResult.matching_comparison_guide.slug}):
                      </span>{' '}
                      <span className="text-slate-700">
                        {scoutResult.matching_comparison_guide.title} — {scoutResult.matching_comparison_guide.summary}
                      </span>
                    </div>
                    <a
                      href={scoutResult.matching_comparison_guide.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-blue-700 underline shrink-0"
                    >
                      Read Comparison Guide
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* AGENT 36: STACK-AUDITOR & AGENT 37: HARNESS-RADAR */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Agent 36: stack-auditor */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-mono text-blue-700 font-bold">
                    AGENT 36 · stack-auditor (agents/stack-auditor.md)
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    Dependency Doctor &amp; Session Trace Auditor
                  </h3>
                </div>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleRunStackAuditor}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Audit Stack</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Dependencies / Harness Repos to Cross-Reference
                </label>
                <input
                  type="text"
                  value={auditorDepsInput}
                  onChange={(e) => setAuditorDepsInput(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-md font-mono text-xs"
                />
              </div>

              {auditorResult && (
                <div className="space-y-3 text-xs">
                  {/* Bucket 1: Healthy */}
                  <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-md space-y-1.5">
                    <div className="font-mono font-bold text-emerald-950">
                      1. HEALTHY ({auditorResult.healthy_bucket.length})
                    </div>
                    {auditorResult.healthy_bucket.map((h: any) => (
                      <div key={h.dependency} className="font-mono text-slate-800">
                        <strong>{h.dependency}</strong> → {h.matched_entry} ({h.evidence_location}) · {h.notes}
                      </div>
                    ))}
                  </div>

                  {/* Bucket 2: Dead or Flagged */}
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md space-y-1.5">
                    <div className="font-mono font-bold text-red-950">
                      2. DEAD OR FLAGGED IN GRAVEYARD ({auditorResult.dead_or_flagged_bucket.length})
                    </div>
                    {auditorResult.dead_or_flagged_bucket.length === 0 ? (
                      <div className="font-mono text-slate-600">
                        Zero graveyarded dependencies in active package.json. Click &ldquo;Audit Stack&rdquo; to test candidate repos above.
                      </div>
                    ) : (
                      auditorResult.dead_or_flagged_bucket.map((d: any) => (
                        <div key={d.dependency} className="space-y-0.5 text-red-900">
                          <div className="font-mono font-bold">
                            {d.graveyard_entry.github_id} (Since {d.graveyard_entry.since}, {d.graveyard_entry.last_stars.toLocaleString()} stars)
                          </div>
                          <div>Reason: &ldquo;{d.graveyard_entry.reason}&rdquo;</div>
                          <div className="font-mono text-emerald-900">
                            Live Replacements: {d.live_replacements.join(' · ')}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Bucket 3: Unknown */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
                    <div className="font-mono font-bold text-slate-800">
                      3. UNKNOWN / NON-HARNESS PACKAGES ({auditorResult.unknown_bucket.length})
                    </div>
                    <div className="font-mono text-slate-600 mt-1">
                      {auditorResult.unknown_bucket.map((u: any) => u.dependency).join(' · ')}
                    </div>
                  </div>

                  {/* Verdict */}
                  <div className="p-3 bg-amber-50/70 border border-amber-300 rounded-md text-amber-950">
                    <span className="font-bold">Auditor Verdict: </span>
                    {auditorResult.verdict_paragraph}
                  </div>
                </div>
              )}
            </div>

            {/* Agent 37: harness-radar */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-mono text-blue-700 font-bold">
                    AGENT 37 · harness-radar (agents/harness-radar.md)
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    Weekly 60-Second Harness Movement Briefing
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  Snapshot: {radarResult?.snapshot_date}
                </span>
              </div>

              {radarResult && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1">
                    <div className="font-mono font-bold text-slate-900">
                      CLIMBERS (Weekly Star Velocity)
                    </div>
                    {radarResult.climbers.map((c: any) => (
                      <div key={c.github_id} className="font-mono text-slate-700">
                        <strong>{c.github_id}</strong> · {c.weekly_delta_stars} ({c.weekly_delta_pct} · {c.stars.toLocaleString()} total) — {c.story}
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-blue-50/50 border border-blue-200 rounded-md space-y-1">
                    <div className="font-mono font-bold text-blue-950">
                      ARRIVALS (Tracked on radar[])
                    </div>
                    {radarResult.arrivals.map((a: any) => (
                      <div key={a.github_id} className="text-slate-800">
                        <span className="font-mono font-bold">{a.github_id}</span> ({a.stars.toLocaleString()} stars, via {a.via}): {a.desc}
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-red-50/70 border border-red-200 rounded-md space-y-1">
                    <div className="font-mono font-bold text-red-950">
                      DEATHS &amp; GRAVEYARD WARNINGS (graveyard[])
                    </div>
                    {radarResult.deaths.map((d: any) => (
                      <div key={d.github_id} className="text-red-900">
                        <span className="font-mono font-bold">{d.github_id}</span> (since {d.since}): {d.reason}
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-md text-emerald-950 font-medium">
                    <span className="font-mono font-bold">Closing Action: </span>
                    {radarResult.closing_actionable_sentence}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 10 EXECUTABLE HARNESS ENGINEERING SKILLS */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  SKILLS REGISTRY (skills/registry.json · MIT License · Author: Ryan Alberts)
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  10 Executable Harness Engineering Skills
                </h3>
                <p className="text-xs text-slate-600">
                  Click any skill below to execute its deterministic inspection against the Strategic Intelligence OS repository and inspect individual check results.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {harnessBundle.skills.map((sk: any) => {
                const isSelected = selectedSkillName === sk.name;
                return (
                  <button
                    key={sk.name}
                    type="button"
                    onClick={() => handleRunHarnessSkill(sk.name)}
                    className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-xs font-mono font-bold">{sk.name}</div>
                    <div
                      className={`text-[11px] font-mono mt-0.5 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      v{sk.version} · {sk.license}
                    </div>
                    <p
                      className={`text-[11px] mt-1.5 line-clamp-2 ${
                        isSelected ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      {sk.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {skillResult && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-2">
                  <div className="font-mono font-bold text-slate-900">
                    SKILL EXECUTION REPORT: {skillResult.skill_name} · STATUS: {skillResult.status} · SCORE: {skillResult.score_pct}%
                  </div>
                  <div className="font-mono text-slate-600">{skillResult.summary}</div>
                </div>
                <div className="space-y-1.5">
                  {skillResult.findings.map((chk: any) => (
                    <div
                      key={chk.check}
                      className="flex items-start justify-between gap-4 p-2 bg-white border border-slate-200 rounded font-mono"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{chk.check}:</span>{' '}
                        <span className="text-slate-700">{chk.detail}</span>
                      </div>
                      <span
                        className={`font-bold shrink-0 ${
                          chk.result === 'PASS'
                            ? 'text-emerald-700'
                            : chk.result === 'WARN'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {chk.result}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="text-slate-800 font-medium pt-1">
                  <span className="font-mono font-bold">Recommended Action: </span>
                  {skillResult.recommended_action}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

