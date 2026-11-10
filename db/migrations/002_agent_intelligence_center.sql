-- ============================================================================
-- STRATEGIC INTELLIGENCE OS — MIGRATION 002: AGENT INTELLIGENCE & MAINTENANCE CENTER
-- Enforces lifecycle trust states, digest-bound human approvals, quarantined
-- knowledge-graph change sets, bounded sandbox loops, and append-only audit logs.
-- ============================================================================

CREATE TABLE IF NOT EXISTS agent_definitions (
  agent_id TEXT PRIMARY KEY,
  agent_number INTEGER NOT NULL,
  name TEXT NOT NULL,
  role_category TEXT NOT NULL,
  owner TEXT NOT NULL,
  active_version TEXT NOT NULL,
  candidate_version TEXT,
  runtime_model TEXT NOT NULL,
  prompt_template_version TEXT NOT NULL,
  allowed_tools_json TEXT NOT NULL,
  permissions_json TEXT NOT NULL,
  prohibited_actions_json TEXT NOT NULL,
  accepted_evidence_grades_json TEXT NOT NULL,
  known_weaknesses_json TEXT NOT NULL,
  downstream_dependencies_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('HEALTHY', 'DEGRADED', 'CANDIDATE_READY', 'QUARANTINED')),
  last_evaluation_at TEXT NOT NULL,
  last_pass_rate_pct REAL NOT NULL CHECK (last_pass_rate_pct >= 0 AND last_pass_rate_pct <= 100),
  rollback_target_version TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agent_versions (
  version_id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES agent_definitions(agent_id) ON DELETE CASCADE,
  version_tag TEXT NOT NULL,
  environment TEXT NOT NULL CHECK (environment IN ('development', 'staging', 'production', 'archived')),
  prompt_template_hash TEXT NOT NULL,
  system_instruction_excerpt TEXT NOT NULL,
  tool_allowlist_json TEXT NOT NULL,
  max_retries INTEGER NOT NULL DEFAULT 3,
  timeout_ms INTEGER NOT NULL DEFAULT 12000,
  budget_limit_usd REAL NOT NULL DEFAULT 0.35,
  evaluation_score_pct REAL NOT NULL,
  approved_by TEXT,
  approved_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS watched_sources (
  source_id TEXT PRIMARY KEY,
  canonical_url TEXT NOT NULL,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  source_category TEXT NOT NULL CHECK (source_category IN (
    'GITHUB_RELEASE', 'OFFICIAL_DOCS', 'SCHOLARLY_DOI', 'SECURITY_ADVISORY', 'STANDARD_REGULATION', 'INTERNAL_EVAL'
  )),
  language TEXT NOT NULL DEFAULT 'en',
  identifier_or_commit TEXT NOT NULL,
  access_status TEXT NOT NULL CHECK (access_status IN (
    'FULL', 'PARTIAL', 'METADATA_ONLY', 'PAYWALLED', 'UNAVAILABLE', 'RATE_LIMITED', 'REMOVED', 'UNKNOWN'
  )),
  license_terms TEXT NOT NULL,
  etag_or_cursor TEXT,
  poll_schedule_cron TEXT NOT NULL,
  webhook_configured INTEGER NOT NULL DEFAULT 0,
  content_hash TEXT NOT NULL,
  published_at TEXT,
  fetched_at TEXT NOT NULL,
  last_checked_at TEXT NOT NULL,
  last_success_at TEXT NOT NULL,
  freshness_status TEXT NOT NULL CHECK (freshness_status IN ('FRESH', 'UPDATE_DETECTED', 'STALE', 'ERROR')),
  evidence_grade TEXT NOT NULL CHECK (evidence_grade IN ('A', 'B', 'C', 'D', 'U')),
  extractor_version TEXT NOT NULL,
  reliability_notes TEXT NOT NULL,
  limitations TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS quarantined_claims (
  claim_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES watched_sources(source_id) ON DELETE CASCADE,
  source_revision TEXT NOT NULL,
  claim_text TEXT NOT NULL,
  supporting_passage TEXT NOT NULL,
  claim_type TEXT NOT NULL CHECK (claim_type IN ('FACT', 'SOURCE_CLAIM', 'INFERENCE', 'HYPOTHESIS', 'UNKNOWN')),
  evidence_grade TEXT NOT NULL CHECK (evidence_grade IN ('A', 'B', 'C', 'D', 'U')),
  lifecycle_state TEXT NOT NULL CHECK (lifecycle_state IN (
    'DISCOVERED', 'QUARANTINED', 'VALIDATED', 'CANDIDATE', 'APPROVED', 'REJECTED', 'EXPIRED', 'SUPERSEDED'
  )),
  confidence_rationale TEXT NOT NULL,
  contradictions_note TEXT,
  observed_at TEXT NOT NULL,
  valid_from TEXT NOT NULL,
  valid_until TEXT,
  extractor_agent_id TEXT NOT NULL,
  run_id TEXT NOT NULL,
  approved_by TEXT,
  approved_at TEXT
);

CREATE TABLE IF NOT EXISTS graph_snapshots (
  snapshot_id TEXT PRIMARY KEY,
  version_tag TEXT NOT NULL,
  environment TEXT NOT NULL CHECK (environment IN ('production', 'staging', 'quarantine')),
  nodes_json TEXT NOT NULL,
  edges_json TEXT NOT NULL,
  integrity_pass INTEGER NOT NULL DEFAULT 1,
  orphan_nodes_count INTEGER NOT NULL DEFAULT 0,
  missing_provenance_count INTEGER NOT NULL DEFAULT 0,
  permission_violations_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  approved_by TEXT,
  approved_at TEXT
);

CREATE TABLE IF NOT EXISTS graph_change_sets (
  changeset_id TEXT PRIMARY KEY,
  base_snapshot_id TEXT NOT NULL REFERENCES graph_snapshots(snapshot_id),
  title TEXT NOT NULL,
  lifecycle_state TEXT NOT NULL CHECK (lifecycle_state IN (
    'QUARANTINED', 'CANDIDATE', 'AWAITING_APPROVAL', 'APPROVED', 'PROMOTED', 'REJECTED', 'ROLLED_BACK'
  )),
  added_nodes_json TEXT NOT NULL,
  modified_nodes_json TEXT NOT NULL,
  added_edges_json TEXT NOT NULL,
  removed_edges_json TEXT NOT NULL,
  downstream_impact_summary TEXT NOT NULL,
  source_ids_json TEXT NOT NULL,
  evidence_grade TEXT NOT NULL,
  integrity_check_result_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  reviewed_by TEXT,
  reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS maintenance_runs (
  run_id TEXT PRIMARY KEY,
  correlation_id TEXT NOT NULL UNIQUE,
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('MANUAL_AUTHORIZED', 'SCHEDULED_POLL', 'VERIFIED_WEBHOOK', 'EVALUATION_REGRESSION')),
  triggered_by TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('RUNNING', 'COMPLETED', 'HALTED_BUDGET', 'BLOCKED_POLICY', 'FAILED')),
  sources_checked INTEGER NOT NULL DEFAULT 0,
  quarantined_items_created INTEGER NOT NULL DEFAULT 0,
  failures_diagnosed INTEGER NOT NULL DEFAULT 0,
  proposals_generated INTEGER NOT NULL DEFAULT 0,
  budget_limit_usd REAL NOT NULL,
  actual_cost_usd REAL NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  summary TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS failure_records (
  failure_id TEXT PRIMARY KEY,
  run_id TEXT NOT NULL REFERENCES maintenance_runs(run_id),
  agent_id TEXT NOT NULL REFERENCES agent_definitions(agent_id),
  failure_taxonomy TEXT NOT NULL CHECK (failure_taxonomy IN (
    'unsupported_claim', 'stale_source', 'citation_mismatch', 'retrieval_miss',
    'identity_resolution_error', 'invalid_schema_tool_call', 'reasoning_planning_failure',
    'permission_denial', 'prompt_injection_susceptibility', 'unauthorized_data_access_attempt',
    'timeout_resource_exhaustion', 'graph_consistency_failure', 'dependency_incompatibility',
    'ui_api_regression', 'incomplete_report_export'
  )),
  severity TEXT NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  title TEXT NOT NULL,
  redacted_repro_input TEXT NOT NULL,
  expected_output_summary TEXT NOT NULL,
  actual_output_summary TEXT NOT NULL,
  root_cause_hypothesis TEXT NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  sandbox_patch_summary TEXT NOT NULL,
  remediation_attempts_used INTEGER NOT NULL DEFAULT 1,
  max_remediation_attempts INTEGER NOT NULL DEFAULT 3,
  baseline_pass_rate_pct REAL NOT NULL,
  candidate_pass_rate_pct REAL NOT NULL,
  red_team_passed INTEGER NOT NULL DEFAULT 1,
  loop_termination_reason TEXT NOT NULL,
  linked_proposal_id TEXT,
  detected_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS upgrade_proposals (
  proposal_id TEXT PRIMARY KEY,
  proposal_version INTEGER NOT NULL DEFAULT 1,
  proposal_digest TEXT NOT NULL,
  title TEXT NOT NULL,
  change_type TEXT NOT NULL CHECK (change_type IN (
    'prompt', 'agent', 'graph', 'code', 'dependency', 'model', 'config', 'documentation'
  )),
  trigger_type TEXT NOT NULL CHECK (trigger_type IN (
    'evaluation-regression', 'new-source', 'security-advisory', 'maintenance', 'manual'
  )),
  lifecycle_state TEXT NOT NULL CHECK (lifecycle_state IN (
    'DISCOVERED', 'QUARANTINED', 'VALIDATED', 'CANDIDATE', 'TESTED', 'AWAITING_APPROVAL',
    'APPROVED', 'STAGED', 'PROMOTED', 'REJECTED', 'EXPIRED', 'BLOCKED', 'ROLLED_BACK', 'SUPERSEDED', 'FAILED'
  )),
  problem_statement TEXT NOT NULL,
  baseline_version TEXT NOT NULL,
  proposed_version TEXT NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  files_or_entities_changed_json TEXT NOT NULL,
  unified_diff TEXT NOT NULL,
  expected_benefit TEXT NOT NULL,
  compatibility_analysis TEXT NOT NULL,
  security_review TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  test_plan_json TEXT NOT NULL,
  test_results_json TEXT NOT NULL,
  cost_estimate_usd REAL NOT NULL DEFAULT 0,
  rollback_plan TEXT NOT NULL,
  promotion_scope TEXT NOT NULL CHECK (promotion_scope IN ('staging_only', 'production_promotion')),
  expires_at TEXT,
  approval_status TEXT NOT NULL CHECK (approval_status IN ('pending', 'approved', 'rejected', 'revisions_requested', 'invalidated_by_mutation', 'rolled_back')),
  approved_by TEXT,
  approved_at TEXT,
  approved_digest TEXT,
  reviewer_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS approval_decisions (
  decision_id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES upgrade_proposals(proposal_id) ON DELETE CASCADE,
  proposal_version INTEGER NOT NULL,
  proposal_digest TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('APPROVED', 'REJECTED', 'REVISIONS_REQUESTED', 'ROLLBACK_EXECUTED')),
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('AUTHENTICATED_HUMAN')),
  scope_granted TEXT NOT NULL,
  notes TEXT NOT NULL,
  decided_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_events (
  audit_id TEXT PRIMARY KEY,
  correlation_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  event_category TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('AUTHENTICATED_HUMAN', 'BOUNDED_SANDBOX_AGENT', 'SYSTEM_POLICY_GATE', 'WEBHOOK_INGESTOR')),
  target_entity_type TEXT NOT NULL,
  target_entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  lifecycle_from TEXT,
  lifecycle_to TEXT,
  proposal_digest TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('ALLOWED', 'BLOCKED', 'COMPLETED', 'FAILED')),
  details TEXT NOT NULL
);
