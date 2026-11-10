-- ============================================================================
-- STRATEGIC INTELLIGENCE OS — CANONICAL RELATIONAL SCHEMA (MIGRATION 001)
-- Enforces transactional integrity, foreign-key provenance, calculation versioning,
-- and audit logging across all 15+ core entities required by Section 6.
-- ============================================================================

CREATE TABLE IF NOT EXISTS research_projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  official_website TEXT NOT NULL,
  geographic_market TEXT NOT NULL,
  research_objective TEXT NOT NULL,
  time_period TEXT NOT NULL,
  competitor_input_list_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL CHECK (status IN (
    'DRAFT','VALIDATED','AWAITING_APPROVAL','EXTRACTING','ANALYZING',
    'CALCULATING','SYNTHESIZING','EVALUATING','REPAIRING','COMPLETED',
    'HALTED_BUDGET','BLOCKED_SECURITY','FAILED'
  )),
  budget_limit_usd REAL NOT NULL CHECK (budget_limit_usd >= 0),
  estimated_cost_min_usd REAL NOT NULL DEFAULT 0,
  estimated_cost_max_usd REAL NOT NULL DEFAULT 0,
  actual_spent_usd REAL NOT NULL DEFAULT 0,
  owner_id TEXT NOT NULL,
  release_decision TEXT NOT NULL CHECK (release_decision IN ('PASS','CONDITIONAL PASS','FAIL','BLOCKED')),
  release_rationale TEXT NOT NULL,
  current_version INTEGER NOT NULL DEFAULT 1,
  repair_iterations_used INTEGER NOT NULL DEFAULT 0,
  max_repair_iterations INTEGER NOT NULL DEFAULT 3,
  is_demo_dataset INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  official_website TEXT NOT NULL,
  headquarters TEXT NOT NULL,
  founded_year INTEGER,
  ownership_type TEXT NOT NULL,
  employee_band TEXT NOT NULL,
  primary_segments_json TEXT NOT NULL,
  value_propositions_json TEXT NOT NULL,
  pricing_model_summary TEXT NOT NULL,
  product_portfolio_json TEXT NOT NULL,
  business_model_json TEXT NOT NULL,
  market_profile_json TEXT NOT NULL,
  industry_structure_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS competitors (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  website TEXT NOT NULL,
  classification TEXT NOT NULL CHECK (classification IN ('DIRECT','INDIRECT','SUBSTITUTE','INCUMBENT','EMERGING_CHALLENGER')),
  inclusion_criteria TEXT NOT NULL,
  potential_omissions_note TEXT NOT NULL,
  estimated_revenue_usd REAL,
  market_share_pct REAL,
  pricing_position TEXT NOT NULL,
  target_segments_json TEXT NOT NULL,
  core_capabilities_json TEXT NOT NULL,
  defensibility_moat TEXT NOT NULL,
  key_differentiation TEXT NOT NULL,
  source_ids_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  canonical_url TEXT NOT NULL,
  title TEXT NOT NULL,
  domain TEXT NOT NULL,
  source_type TEXT NOT NULL,
  published_date TEXT,
  retrieved_at TEXT NOT NULL,
  http_status INTEGER NOT NULL,
  robots_allowed INTEGER NOT NULL DEFAULT 1,
  content_hash TEXT NOT NULL,
  reliability_score REAL NOT NULL CHECK (reliability_score >= 0 AND reliability_score <= 100),
  is_accessible INTEGER NOT NULL DEFAULT 1,
  verification_notes TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS extracted_documents (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  canonical_url TEXT NOT NULL,
  clean_text TEXT NOT NULL,
  structured_metadata_json TEXT NOT NULL,
  extracted_tables_json TEXT NOT NULL,
  retrieved_at TEXT NOT NULL,
  sanitized_for_prompt_injection INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS claims (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  claim_text TEXT NOT NULL,
  category TEXT NOT NULL,
  subject_entity TEXT NOT NULL,
  source_ids_json TEXT NOT NULL,
  supporting_passage TEXT NOT NULL,
  table_reference TEXT,
  publication_date TEXT,
  retrieval_timestamp TEXT NOT NULL,
  evidence_type TEXT NOT NULL,
  confidence TEXT NOT NULL CHECK (confidence IN ('HIGH','MEDIUM','LOW','HYPOTHESIS')),
  contradictory_evidence TEXT,
  limitations TEXT NOT NULL,
  verification_status TEXT NOT NULL,
  verified_by_agent_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS claim_source_links (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  claim_id TEXT NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  supporting_passage TEXT NOT NULL,
  relevance_score REAL NOT NULL,
  supports_claim INTEGER NOT NULL,
  auditor_notes TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS metrics (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  entity_name TEXT NOT NULL,
  metric_name TEXT NOT NULL,
  value REAL NOT NULL,
  unit TEXT NOT NULL,
  currency TEXT NOT NULL,
  period TEXT NOT NULL,
  geography TEXT NOT NULL,
  value_classification TEXT NOT NULL CHECK (value_classification IN ('AUDITED','COMPANY_REPORTED','ESTIMATE','HYPOTHESIS')),
  source_id TEXT NOT NULL,
  notes TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS calculations (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  formula_id TEXT NOT NULL,
  formula_name TEXT NOT NULL,
  formula_version TEXT NOT NULL,
  expression TEXT NOT NULL,
  inputs_json TEXT NOT NULL,
  outputs_json TEXT NOT NULL,
  unit TEXT NOT NULL,
  currency TEXT NOT NULL,
  period TEXT NOT NULL,
  geographic_scope TEXT NOT NULL,
  assumptions_json TEXT NOT NULL,
  missing_inputs_json TEXT NOT NULL,
  status TEXT NOT NULL,
  sensitivity_matrix_json TEXT,
  scenarios_json TEXT,
  executed_at TEXT NOT NULL,
  reproducible_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agent_tasks (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  agent_number INTEGER NOT NULL,
  agent_name TEXT NOT NULL,
  agent_group TEXT NOT NULL,
  objective TEXT NOT NULL,
  dependencies_json TEXT NOT NULL,
  allowed_tools_json TEXT NOT NULL,
  assigned_model TEXT NOT NULL,
  status TEXT NOT NULL,
  budget_limit_usd REAL NOT NULL,
  actual_cost_usd REAL NOT NULL DEFAULT 0,
  timeout_ms INTEGER NOT NULL,
  retry_count INTEGER NOT NULL DEFAULT 0,
  max_retries INTEGER NOT NULL DEFAULT 3,
  started_at TEXT,
  completed_at TEXT,
  latency_ms INTEGER NOT NULL DEFAULT 0,
  input_summary TEXT NOT NULL,
  output_summary TEXT NOT NULL,
  acceptance_criteria_json TEXT NOT NULL,
  schema_validated INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS evaluations (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  evaluator_agent_id TEXT NOT NULL,
  iteration INTEGER NOT NULL,
  timestamp TEXT NOT NULL,
  claim_accuracy_pct REAL NOT NULL,
  citation_support_pct REAL NOT NULL,
  calculation_integrity_pct REAL NOT NULL,
  coverage_score_pct REAL NOT NULL,
  contradictions_detected INTEGER NOT NULL,
  unsupported_claims_count INTEGER NOT NULL,
  security_pass INTEGER NOT NULL,
  overall_status TEXT NOT NULL,
  findings_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cost_events (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,
  agent_name TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL,
  output_tokens INTEGER NOT NULL,
  cached_tokens INTEGER NOT NULL DEFAULT 0,
  request_count INTEGER NOT NULL DEFAULT 1,
  retry_count INTEGER NOT NULL DEFAULT 0,
  latency_ms INTEGER NOT NULL,
  estimated_cost_usd REAL NOT NULL,
  actual_billed_cost_usd REAL,
  quality_check_passed INTEGER NOT NULL,
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS security_events (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  timestamp TEXT NOT NULL,
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  actor TEXT NOT NULL,
  target_resource TEXT NOT NULL,
  action_taken TEXT NOT NULL,
  details TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS recommendations (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  priority INTEGER NOT NULL,
  title TEXT NOT NULL,
  strategic_initiative TEXT NOT NULL,
  supporting_claim_ids_json TEXT NOT NULL,
  expected_value_range TEXT NOT NULL,
  feasibility TEXT NOT NULL,
  time_horizon TEXT NOT NULL,
  key_risks_json TEXT NOT NULL,
  validation_metrics_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS report_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  executive_summary TEXT NOT NULL,
  integrated_narrative TEXT NOT NULL,
  contradictions_resolved_json TEXT NOT NULL,
  limitations_and_uncertainties_json TEXT NOT NULL,
  release_decision TEXT NOT NULL,
  quality_gate_summary_json TEXT NOT NULL,
  total_cost_usd REAL NOT NULL,
  claim_count INTEGER NOT NULL,
  verified_claim_count INTEGER NOT NULL
);
