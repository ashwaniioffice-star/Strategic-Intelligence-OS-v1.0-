/**
 * Strategic Intelligence OS — Canonical Data & Domain Schemas
 * Covers all 15+ core entities required by Section 6, 20 Specialist Agents (Section 4),
 * Deterministic Calculation Registry (Section 7), Cost Engine (Section 8),
 * Security Guardrails (Section 9), and Quality Harness (Section 10).
 */

export type ReleaseDecision = 'PASS' | 'CONDITIONAL PASS' | 'FAIL' | 'BLOCKED';

export type ProjectStatus =
  | 'DRAFT'
  | 'VALIDATED'
  | 'AWAITING_APPROVAL'
  | 'EXTRACTING'
  | 'ANALYZING'
  | 'CALCULATING'
  | 'SYNTHESIZING'
  | 'EVALUATING'
  | 'REPAIRING'
  | 'COMPLETED'
  | 'HALTED_BUDGET'
  | 'BLOCKED_SECURITY'
  | 'FAILED';

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'HYPOTHESIS';

export type EvidenceType =
  | 'AUDITED_FILING'
  | 'OFFICIAL_WEBSITE'
  | 'REGULATORY_REPORT'
  | 'INDEPENDENT_BENCHMARK'
  | 'COMPANY_REPORTED'
  | 'ESTIMATE'
  | 'HYPOTHESIS';

export type VerificationStatus =
  | 'VERIFIED'
  | 'PARTIALLY_SUPPORTED'
  | 'CONTRADICTED'
  | 'UNSUPPORTED'
  | 'OUTDATED'
  | 'INACCESSIBLE'
  | 'PENDING_REVIEW';

export type ClaimCategory =
  | 'COMPANY_PROFILE'
  | 'PRODUCT_PORTFOLIO'
  | 'BUSINESS_MODEL'
  | 'MARKET_DEMAND'
  | 'MARKET_SIZING'
  | 'COMPETITIVE_POSITION'
  | 'INDUSTRY_STRUCTURE'
  | 'FINANCIAL_PERFORMANCE'
  | 'UNIT_ECONOMICS'
  | 'SWOT_STRENGTH'
  | 'SWOT_WEAKNESS'
  | 'SWOT_OPPORTUNITY'
  | 'SWOT_THREAT'
  | 'TECHNOLOGY_TREND'
  | 'REGULATORY_RISK';

export type EvidenceGrade = 'A' | 'B' | 'C' | 'D' | 'U';

export type SourceAccessStatus =
  | 'fully_read'
  | 'partially_accessible'
  | 'abstract_only'
  | 'transcript_only'
  | 'inaccessible';

export type DeploymentPreference =
  | 'local/on-premises'
  | 'edge'
  | 'private cloud'
  | 'public cloud'
  | 'hybrid';

export type GoNoGoDecision = 'GO' | 'CONDITIONAL GO' | 'NO-GO';

export interface ResearchProject {
  id: string;
  name: string;
  companyName: string;
  officialWebsite: string;
  geographicMarket: string;
  researchObjective: string;
  timePeriod: string;
  competitorInputList: string[];
  status: ProjectStatus;
  budgetLimitUsd: number;
  estimatedCostRangeUsd: { min: number; max: number };
  actualSpentUsd: number;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  releaseDecision: ReleaseDecision;
  releaseRationale: string;
  currentVersion: number;
  repairIterationsUsed: number;
  maxRepairIterations: number;
  isDemoDataset?: boolean;
  // Section 3 Extended Industrial AI Intake Fields
  countryRegion?: string;
  industry?: string;
  companySize?: string;
  targetDepartment?: string;
  techConstraints?: string;
  deploymentPreference?: DeploymentPreference;
  dataSensitivity?: string;
  reportLanguage?: string;
  currency?: string;
  goNoGoDecision?: GoNoGoDecision;
}

export interface Company {
  id: string;
  projectId: string;
  name: string;
  officialWebsite: string;
  headquarters: string;
  foundedYear: number | null;
  ownershipType: 'PUBLIC' | 'PRIVATE' | 'SUBSIDIARY' | 'UNKNOWN';
  employeeBand: string;
  primarySegments: string[];
  valuePropositions: string[];
  pricingModelSummary: string;
  productPortfolio: {
    name: string;
    category: string;
    targetSegment: string;
    pricingTier: string;
    differentiation: string;
    verificationStatus: VerificationStatus;
    sourceId: string;
  }[];
  businessModel: {
    monetisationMechanics: string;
    acquisitionChannels: string[];
    recurringRevenueSharePct: number | null;
    scalabilityAssessment: string;
    retentionCharacteristics: string;
  };
  marketProfile: {
    definedMarket: string;
    TAM_Usd: number | null;
    SAM_Usd: number | null;
    SOM_Usd: number | null;
    sizingMethodology: 'BOTTOM_UP' | 'TOP_DOWN' | 'HYBRID';
    sizingAssumptions: string[];
    cagrPct: number | null;
    regulatoryContext: string[];
    demandDrivers: string[];
    geographicBreakdown: { region: string; sharePct: number; growthPct: number }[];
    evidenceGaps: string[];
  };
  industryStructure: {
    competitiveRivalry: { rating: 'LOW' | 'MODERATE' | 'HIGH'; rationale: string };
    supplierPower: { rating: 'LOW' | 'MODERATE' | 'HIGH'; rationale: string };
    buyerPower: { rating: 'LOW' | 'MODERATE' | 'HIGH'; rationale: string };
    threatOfSubstitutes: { rating: 'LOW' | 'MODERATE' | 'HIGH'; rationale: string };
    barriersToEntry: { rating: 'LOW' | 'MODERATE' | 'HIGH'; rationale: string };
    pestleFactors: { category: string; factor: string; impact: string }[];
  };
}

export interface Competitor {
  id: string;
  projectId: string;
  name: string;
  website: string;
  classification: 'DIRECT' | 'INDIRECT' | 'SUBSTITUTE' | 'INCUMBENT' | 'EMERGING_CHALLENGER';
  inclusionCriteria: string;
  potentialOmissionsNote: string;
  estimatedRevenueUsd: number | null;
  marketSharePct: number | null;
  pricingPosition: string;
  targetSegments: string[];
  coreCapabilities: Record<string, 'LEADER' | 'PARITY' | 'LAGGING'>;
  defensibilityMoat: string;
  keyDifferentiation: string;
  sourceIds: string[];
}

export interface Source {
  id: string;
  projectId: string;
  canonicalUrl: string;
  title: string;
  domain: string;
  sourceType: EvidenceType;
  publishedDate: string | null;
  retrievedAt: string;
  httpStatus: number;
  robotsAllowed: boolean;
  contentHash: string;
  reliabilityScore: number; // 0-100 deterministic rubric
  isAccessible: boolean;
  verificationNotes: string;
}

export interface ExtractedDocument {
  id: string;
  sourceId: string;
  projectId: string;
  canonicalUrl: string;
  cleanText: string;
  structuredMetadata: {
    title: string;
    description: string;
    wordCount: number;
    headings: string[];
    tablesExtracted: number;
  };
  extractedTables: {
    caption: string;
    headers: string[];
    rows: string[][];
  }[];
  retrievedAt: string;
  sanitizedForPromptInjection: boolean;
}

export interface Claim {
  id: string;
  projectId: string;
  claimText: string;
  category: ClaimCategory;
  subjectEntity: string; // Company or Competitor name
  sourceIds: string[];
  supportingPassage: string;
  tableReference: string | null;
  publicationDate: string | null;
  retrievalTimestamp: string;
  evidenceType: EvidenceType;
  confidence: ConfidenceLevel;
  contradictoryEvidence: string | null;
  limitations: string;
  verificationStatus: VerificationStatus;
  verifiedByAgentId: string;
}

export interface ClaimSourceLink {
  id: string;
  projectId: string;
  claimId: string;
  sourceId: string;
  supportingPassage: string;
  relevanceScore: number; // 0 to 1 deterministic overlap check
  supportsClaim: boolean;
  auditorNotes: string;
}

export interface Metric {
  id: string;
  projectId: string;
  entityName: string;
  metricName: string;
  value: number;
  unit: string;
  currency: string;
  period: string;
  geography: string;
  valueClassification: 'AUDITED' | 'COMPANY_REPORTED' | 'ESTIMATE' | 'HYPOTHESIS';
  sourceId: string;
  notes: string;
}

export interface Calculation {
  id: string;
  projectId: string;
  formulaId:
    | 'CAGR'
    | 'CONTRIBUTION_MARGIN'
    | 'BREAK_EVEN_UNITS'
    | 'UNIT_ECONOMICS'
    | 'TAM_SAM_SOM'
    | 'MARKET_SHARE'
    | 'FINANCIAL_RATIOS'
    | 'SCENARIO_SENSITIVITY'
    | 'AI_INFERENCE_COST';
  formulaName: string;
  formulaVersion: string;
  expression: string;
  inputs: Record<string, number | string>;
  outputs: Record<string, number | string | null>;
  unit: string;
  currency: string;
  period: string;
  geographicScope: string;
  assumptions: string[];
  missingInputs: string[];
  status: 'VALID' | 'MISSING_INPUTS' | 'INVALID_DENOMINATOR' | 'SCOPE_MISMATCH';
  sensitivityMatrix?: {
    variableX: string;
    variableY: string;
    xValues: number[];
    yValues: number[];
    grid: { x: number; y: number; outcome: number }[];
  };
  scenarios?: {
    downside: { label: string; assumptions: string; primaryMetric: number; netOutcome: number };
    base: { label: string; assumptions: string; primaryMetric: number; netOutcome: number };
    upside: { label: string; assumptions: string; primaryMetric: number; netOutcome: number };
  };
  executedAt: string;
  reproducibleHash: string;
}

export type AgentGroup =
  | 'A_RESEARCH_EXTRACTION'
  | 'B_MARKET_COMPETITION'
  | 'C_BUSINESS_FINANCIAL'
  | 'D_SYNTHESIS_STRATEGY'
  | 'E_QUALITY_COST_SECURITY';

export interface AgentTask {
  id: string;
  projectId: string;
  agentNumber: number; // 1 to 20
  agentName: string;
  group: AgentGroup;
  objective: string;
  dependencies: number[]; // agentNumbers that must finish first
  allowedTools: string[];
  assignedModel: 'deterministic-engine' | 'gemini-3.1-flash-lite' | 'gemini-3.8-flash' | 'gemini-4-argon';
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'RETRYING' | 'SKIPPED' | 'BLOCKED';
  budgetLimitUsd: number;
  actualCostUsd: number;
  timeoutMs: number;
  retryCount: number;
  maxRetries: number;
  startedAt: string | null;
  completedAt: string | null;
  latencyMs: number;
  inputSummary: string;
  outputSummary: string;
  acceptanceCriteria: string[];
  schemaValidated: boolean;
}

export interface Evaluation {
  id: string;
  projectId: string;
  evaluatorAgentId: string;
  iteration: number;
  timestamp: string;
  claimAccuracyPct: number;
  citationSupportPct: number;
  calculationIntegrityPct: number;
  coverageScorePct: number;
  contradictionsDetected: number;
  unsupportedClaimsCount: number;
  securityPass: boolean;
  overallStatus: 'PASS' | 'NEEDS_REPAIR' | 'FAIL';
  findings: {
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
    category: 'EVIDENCE' | 'CALCULATION' | 'CONTRADICTION' | 'COVERAGE' | 'SECURITY';
    description: string;
    remediationPlan: string;
    resolved: boolean;
  }[];
}

export interface CostEvent {
  id: string;
  projectId: string;
  taskId: string;
  agentName: string;
  provider: 'google-genai' | 'deterministic-local';
  model: string;
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number;
  requestCount: number;
  retryCount: number;
  latencyMs: number;
  estimatedCostUsd: number;
  actualBilledCostUsd: number | null;
  qualityCheckPassed: boolean;
  timestamp: string;
}

export interface SecurityEvent {
  id: string;
  projectId: string;
  timestamp: string;
  eventType:
    | 'SSRF_BLOCKED'
    | 'PROMPT_INJECTION_NEUTRALIZED'
    | 'UNAUTHORIZED_TOOL_BLOCKED'
    | 'SECRET_REDACTED'
    | 'BUDGET_GATE_TRIGGERED'
    | 'APPROVAL_REQUIRED'
    | 'ACCESS_CONTROL_CHECK'
    | 'SOURCE_VERIFICATION_AUDIT';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  actor: string;
  targetResource: string;
  actionTaken: 'ALLOWED' | 'SANITIZED' | 'BLOCKED' | 'ESCALATED_TO_HUMAN';
  details: string;
}

export interface Recommendation {
  id: string;
  projectId: string;
  priority: 1 | 2 | 3 | 4 | 5;
  title: string;
  strategicInitiative: string;
  supportingClaimIds: string[];
  expectedValueRange: string;
  feasibility: 'HIGH' | 'MEDIUM' | 'LOW';
  timeHorizon: string;
  keyRisks: string[];
  validationMetrics: string[];
}

export interface ReportVersion {
  id: string;
  projectId: string;
  versionNumber: number;
  createdAt: string;
  executiveSummary: string;
  integratedNarrative: string;
  contradictionsResolved: {
    topic: string;
    sourceA: string;
    sourceB: string;
    resolutionExplanation: string;
  }[];
  limitationsAndUncertainties: string[];
  releaseDecision: ReleaseDecision;
  qualityGateSummary: {
    researchIntegrityPass: boolean;
    analyticalCorrectnessPass: boolean;
    costControlsPass: boolean;
    securityPass: boolean;
    reliabilityPass: boolean;
  };
  totalCostUsd: number;
  claimCount: number;
  verifiedClaimCount: number;
}

export interface ApprovalRequest {
  id: string;
  projectId: string;
  requestedAt: string;
  resolvedAt: string | null;
  requestType: 'BUDGET_THRESHOLD_EXCEEDED' | 'SENSITIVE_EXPORT' | 'EXTERNAL_CRAWL_OVERRIDE' | 'IRREVERSIBLE_DELETE';
  requesterAgent: string;
  description: string;
  estimatedCostImpactUsd: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewerNotes: string;
}

export interface RepairLoopRecord {
  id: string;
  projectId: string;
  iteration: number;
  observedFailure: string;
  reproducedEvidence: string;
  rootCauseDiagnosis: string;
  repairPlan: string;
  implementedChange: string;
  targetedTestResult: 'PASSED' | 'FAILED';
  regressionTestResult: 'PASSED' | 'FAILED';
  baselineComparisonDelta: string;
  accepted: boolean;
  timestamp: string;
}

// ============================================================================
// INDUSTRIAL AI FEATURE — RESEARCH, ARCHITECTURE, IMPLEMENTATION & VALIDATION
// ============================================================================

export type SourceMixCategory =
  | 'official_company'
  | 'academic_paper'
  | 'technical_github_repo'
  | 'official_tech_docs'
  | 'standards_regulatory'
  | 'industrial_market'
  | 'engineering_talk_video'
  | 'independent_corroboration';

export interface UseCaseRubricScores {
  businessValue: number; // 1-10 (weight 0.20)
  evidenceStrength: number; // 1-10 (weight 0.15)
  feasibilityDataReadiness: number; // 1-10 (weight 0.15)
  implementationEffortInv: number; // 1-10 where 10 = lowest effort (weight 0.10)
  operatingCostEfficiency: number; // 1-10 (weight 0.10)
  securityPrivacySafety: number; // 1-10 (weight 0.10)
  regulatoryCompliance: number; // 1-10 (weight 0.10)
  timeToValidate: number; // 1-10 (weight 0.05)
  reversibilityHumanOversight: number; // 1-10 (weight 0.05)
}

export interface UseCaseEvaluation {
  use_case_id: string;
  projectId: string;
  title: string;
  description: string;
  value_hypothesis: string;
  feasibility: 'HIGH' | 'MEDIUM' | 'LOW';
  effort: string;
  dependencies: string;
  risks: string;
  priority: number;
  validation_metric: string;
  owner: string;
  rubricScores: UseCaseRubricScores;
  weightedScore: number; // 0-100 deterministic score
  pilotSpec: {
    baseline: string;
    sampleRequirement: string;
    durationWeeks: number;
    passThreshold: string;
    stopCondition: string;
  };
}

export interface TechnologyOption {
  technology_id: string;
  projectId: string;
  name: string;
  category:
    | 'LOCAL_INFERENCE_RUNTIME'
    | 'OPEN_WEIGHT_MODEL'
    | 'EMBEDDING_RERANKING'
    | 'RAG_DOCUMENT_PROCESSING'
    | 'GRAPH_ORCHESTRATION'
    | 'VECTOR_HYBRID_SEARCH'
    | 'INDUSTRIAL_CONNECTIVITY'
    | 'COMPUTER_VISION_TIMESERIES'
    | 'SECURITY_SANDBOX_POLICY'
    | 'REPORTING_EXPORT';
  official_url: string;
  repository_url: string;
  version_checked: string;
  license: string;
  maintenance_status: string;
  compatibility: string;
  security_posture: string;
  evidence_basis: string;
  fit: string;
  limitations: string;
  installation_command: string;
  localModelHardwareSpec?: {
    modelId: string;
    quantization: string;
    minVramGb: number;
    recommendedGpu: string;
    measuredThroughputTokSec: string;
    contextWindow: number;
    offlineCapable: boolean;
  };
  decision: 'Adopt' | 'Trial' | 'Defer' | 'Reject';
}

export type RiskDimensionCategory =
  | '1. Jurisdiction & Data Location'
  | '2. Sanctions & Export Controls'
  | '3. Supply-Chain Concentration'
  | '4. Data Transfer & Privacy'
  | '5. Cybersecurity'
  | '6. Model Risk'
  | '7. Industrial / Physical OT Safety'
  | '8. Regulatory & Standards'
  | '9. Business Continuity'
  | '10. Financial & TCO Risk'
  | '11. Human & Organizational'
  | '12. Environmental & Energy';

export interface RiskRegisterEntry {
  risk_id: string;
  projectId: string;
  category: RiskDimensionCategory;
  description: string;
  affected_asset: string;
  country_or_dependency: string;
  source_urls: string[];
  likelihood: 'LOW' | 'MEDIUM' | 'HIGH';
  impact: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  inherent_rating: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  controls: string;
  residual_rating: 'LOW' | 'MEDIUM' | 'HIGH';
  owner: string;
  acceptance_authority: string;
  trigger_indicator: string;
  review_cadence: string;
  evidence_ids: string[];
  confidence: ConfidenceLevel;
}

export interface ImplementationTask {
  task_id: string;
  projectId: string;
  phase: string;
  task: string;
  dependencies: string;
  deliverable: string;
  estimated_effort: string;
  owner_role: string;
  acceptance_criteria: string;
  status: 'PASS' | 'FAIL' | 'BLOCKED' | 'NOT RUN';
}

export interface CostModelItem {
  cost_id: string;
  projectId: string;
  category: 'HARDWARE_EDGE_GPU' | 'CLOUD_INFERENCE' | 'ENGINEERING_INTEGRATION' | 'SECURITY_COMPLIANCE' | 'OPERATIONS_MAINTENANCE' | 'EXPECTED_SAVINGS_BENEFIT';
  quantity: number;
  unit: string;
  unit_cost: number;
  period: string;
  currency: string;
  assumption: string;
  source_id: string;
  confidence: ConfidenceLevel;
}

export interface IndustrialAgentContract {
  agent_id: string;
  roleNumber: number; // 1 to 34
  name: string;
  purpose: string;
  owner: string;
  version: string;
  allowedTools: string[];
  prohibitedActions: string[];
  evidenceRequirement: string;
  runtimeModel: string;
  maxRuntimeMs: number;
  maxRetries: number;
  costBudgetUsd: number;
  executionWave: number;
  status: 'PASS' | 'FAIL' | 'BLOCKED' | 'NOT RUN';
}

export interface GraphWorkflowNode {
  nodeId: string;
  label: string;
  nodeType: 'STAGE' | 'DECISION_GATE' | 'REMEDIATION_LOOP' | 'ARTIFACT_OUTPUT';
  dependencies: string[];
  assignedAgentRoles: number[];
  status: 'COMPLETED' | 'ACTIVE' | 'STANDBY_LOOP' | 'BLOCKED';
  checkpointSaved: boolean;
  exitCondition: string;
  evidenceSummary: string;
}

