/**
 * Strategic Intelligence OS — Runtime Entity & Evidence Registry Validation Utilities
 * Verifies required fields, primitive/structural types, domain constraints, and
 * cross-entity foreign-key provenance for every entity defined in src/types/intelligence.ts.
 */

import type {
  AgentTask,
  ApprovalRequest,
  Calculation,
  Claim,
  ClaimSourceLink,
  Company,
  Competitor,
  CostEvent,
  CostModelItem,
  Evaluation,
  ExtractedDocument,
  GraphWorkflowNode,
  ImplementationTask,
  IndustrialAgentContract,
  Metric,
  Recommendation,
  RepairLoopRecord,
  ReportVersion,
  ResearchProject,
  RiskRegisterEntry,
  SecurityEvent,
  Source,
  TechnologyOption,
  UseCaseEvaluation,
  UseCaseRubricScores,
} from '../types/intelligence';

export interface EntityValidationResult<T = unknown> {
  valid: boolean;
  entityName: string;
  missingFields: string[];
  invalidFields: string[];
  value?: T;
}

export type IntelligenceEntityName =
  | 'ResearchProject'
  | 'Company'
  | 'Competitor'
  | 'Source'
  | 'ExtractedDocument'
  | 'Claim'
  | 'ClaimSourceLink'
  | 'Metric'
  | 'Calculation'
  | 'AgentTask'
  | 'Evaluation'
  | 'CostEvent'
  | 'SecurityEvent'
  | 'Recommendation'
  | 'ReportVersion'
  | 'ApprovalRequest'
  | 'RepairLoopRecord'
  | 'UseCaseRubricScores'
  | 'UseCaseEvaluation'
  | 'TechnologyOption'
  | 'RiskRegisterEntry'
  | 'ImplementationTask'
  | 'CostModelItem'
  | 'IndustrialAgentContract'
  | 'GraphWorkflowNode';

/**
 * Canonical required field registry for every entity interface in src/types/intelligence.ts.
 * Fields whose TypeScript type explicitly allows `null` (e.g. `publishedDate: string | null`)
 * are still required keys on the object (`key in obj`), while non-nullable fields must also
 * be non-null and non-undefined.
 */
export const REQUIRED_ENTITY_FIELDS: Record<
  IntelligenceEntityName,
  { nonNullFields: string[]; nullableFields?: string[] }
> = {
  ResearchProject: {
    nonNullFields: [
      'id',
      'name',
      'companyName',
      'officialWebsite',
      'geographicMarket',
      'researchObjective',
      'timePeriod',
      'competitorInputList',
      'status',
      'budgetLimitUsd',
      'estimatedCostRangeUsd',
      'actualSpentUsd',
      'createdAt',
      'updatedAt',
      'ownerId',
      'releaseDecision',
      'releaseRationale',
      'currentVersion',
      'repairIterationsUsed',
      'maxRepairIterations',
    ],
  },
  Company: {
    nonNullFields: [
      'id',
      'projectId',
      'name',
      'officialWebsite',
      'headquarters',
      'ownershipType',
      'employeeBand',
      'primarySegments',
      'valuePropositions',
      'pricingModelSummary',
      'productPortfolio',
      'businessModel',
      'marketProfile',
      'industryStructure',
    ],
    nullableFields: ['foundedYear'],
  },
  Competitor: {
    nonNullFields: [
      'id',
      'projectId',
      'name',
      'website',
      'classification',
      'inclusionCriteria',
      'potentialOmissionsNote',
      'pricingPosition',
      'targetSegments',
      'coreCapabilities',
      'defensibilityMoat',
      'keyDifferentiation',
      'sourceIds',
    ],
    nullableFields: ['estimatedRevenueUsd', 'marketSharePct'],
  },
  Source: {
    nonNullFields: [
      'id',
      'projectId',
      'canonicalUrl',
      'title',
      'domain',
      'sourceType',
      'retrievedAt',
      'httpStatus',
      'robotsAllowed',
      'contentHash',
      'reliabilityScore',
      'isAccessible',
      'verificationNotes',
    ],
    nullableFields: ['publishedDate'],
  },
  ExtractedDocument: {
    nonNullFields: [
      'id',
      'sourceId',
      'projectId',
      'canonicalUrl',
      'cleanText',
      'structuredMetadata',
      'extractedTables',
      'retrievedAt',
      'sanitizedForPromptInjection',
    ],
  },
  Claim: {
    nonNullFields: [
      'id',
      'projectId',
      'claimText',
      'category',
      'subjectEntity',
      'sourceIds',
      'supportingPassage',
      'retrievalTimestamp',
      'evidenceType',
      'confidence',
      'limitations',
      'verificationStatus',
      'verifiedByAgentId',
    ],
    nullableFields: ['tableReference', 'publicationDate', 'contradictoryEvidence'],
  },
  ClaimSourceLink: {
    nonNullFields: [
      'id',
      'projectId',
      'claimId',
      'sourceId',
      'supportingPassage',
      'relevanceScore',
      'supportsClaim',
      'auditorNotes',
    ],
  },
  Metric: {
    nonNullFields: [
      'id',
      'projectId',
      'entityName',
      'metricName',
      'value',
      'unit',
      'currency',
      'period',
      'geography',
      'valueClassification',
      'sourceId',
      'notes',
    ],
  },
  Calculation: {
    nonNullFields: [
      'id',
      'projectId',
      'formulaId',
      'formulaName',
      'formulaVersion',
      'expression',
      'inputs',
      'outputs',
      'unit',
      'currency',
      'period',
      'geographicScope',
      'assumptions',
      'missingInputs',
      'status',
      'executedAt',
      'reproducibleHash',
    ],
  },
  AgentTask: {
    nonNullFields: [
      'id',
      'projectId',
      'agentNumber',
      'agentName',
      'group',
      'objective',
      'dependencies',
      'allowedTools',
      'assignedModel',
      'status',
      'budgetLimitUsd',
      'actualCostUsd',
      'timeoutMs',
      'retryCount',
      'maxRetries',
      'latencyMs',
      'inputSummary',
      'outputSummary',
      'acceptanceCriteria',
      'schemaValidated',
    ],
    nullableFields: ['startedAt', 'completedAt'],
  },
  Evaluation: {
    nonNullFields: [
      'id',
      'projectId',
      'evaluatorAgentId',
      'iteration',
      'timestamp',
      'claimAccuracyPct',
      'citationSupportPct',
      'calculationIntegrityPct',
      'coverageScorePct',
      'contradictionsDetected',
      'unsupportedClaimsCount',
      'securityPass',
      'overallStatus',
      'findings',
    ],
  },
  CostEvent: {
    nonNullFields: [
      'id',
      'projectId',
      'taskId',
      'agentName',
      'provider',
      'model',
      'inputTokens',
      'outputTokens',
      'cachedTokens',
      'requestCount',
      'retryCount',
      'latencyMs',
      'estimatedCostUsd',
      'qualityCheckPassed',
      'timestamp',
    ],
    nullableFields: ['actualBilledCostUsd'],
  },
  SecurityEvent: {
    nonNullFields: [
      'id',
      'projectId',
      'timestamp',
      'eventType',
      'severity',
      'actor',
      'targetResource',
      'actionTaken',
      'details',
    ],
  },
  Recommendation: {
    nonNullFields: [
      'id',
      'projectId',
      'priority',
      'title',
      'strategicInitiative',
      'supportingClaimIds',
      'expectedValueRange',
      'feasibility',
      'timeHorizon',
      'keyRisks',
      'validationMetrics',
    ],
  },
  ReportVersion: {
    nonNullFields: [
      'id',
      'projectId',
      'versionNumber',
      'createdAt',
      'executiveSummary',
      'integratedNarrative',
      'contradictionsResolved',
      'limitationsAndUncertainties',
      'releaseDecision',
      'qualityGateSummary',
      'totalCostUsd',
      'claimCount',
      'verifiedClaimCount',
    ],
  },
  ApprovalRequest: {
    nonNullFields: [
      'id',
      'projectId',
      'requestedAt',
      'requestType',
      'requesterAgent',
      'description',
      'estimatedCostImpactUsd',
      'status',
      'reviewerNotes',
    ],
    nullableFields: ['resolvedAt'],
  },
  RepairLoopRecord: {
    nonNullFields: [
      'id',
      'projectId',
      'iteration',
      'observedFailure',
      'reproducedEvidence',
      'rootCauseDiagnosis',
      'repairPlan',
      'implementedChange',
      'targetedTestResult',
      'regressionTestResult',
      'baselineComparisonDelta',
      'accepted',
      'timestamp',
    ],
  },
  UseCaseRubricScores: {
    nonNullFields: [
      'businessValue',
      'evidenceStrength',
      'feasibilityDataReadiness',
      'implementationEffortInv',
      'operatingCostEfficiency',
      'securityPrivacySafety',
      'regulatoryCompliance',
      'timeToValidate',
      'reversibilityHumanOversight',
    ],
  },
  UseCaseEvaluation: {
    nonNullFields: [
      'use_case_id',
      'projectId',
      'title',
      'description',
      'value_hypothesis',
      'feasibility',
      'effort',
      'dependencies',
      'risks',
      'priority',
      'validation_metric',
      'owner',
      'rubricScores',
      'weightedScore',
      'pilotSpec',
    ],
  },
  TechnologyOption: {
    nonNullFields: [
      'technology_id',
      'projectId',
      'name',
      'category',
      'official_url',
      'repository_url',
      'version_checked',
      'license',
      'maintenance_status',
      'compatibility',
      'security_posture',
      'evidence_basis',
      'fit',
      'limitations',
      'installation_command',
      'decision',
    ],
  },
  RiskRegisterEntry: {
    nonNullFields: [
      'risk_id',
      'projectId',
      'category',
      'description',
      'affected_asset',
      'country_or_dependency',
      'source_urls',
      'likelihood',
      'impact',
      'inherent_rating',
      'controls',
      'residual_rating',
      'owner',
      'acceptance_authority',
      'trigger_indicator',
      'review_cadence',
      'evidence_ids',
      'confidence',
    ],
  },
  ImplementationTask: {
    nonNullFields: [
      'task_id',
      'projectId',
      'phase',
      'task',
      'dependencies',
      'deliverable',
      'estimated_effort',
      'owner_role',
      'acceptance_criteria',
      'status',
    ],
  },
  CostModelItem: {
    nonNullFields: [
      'cost_id',
      'projectId',
      'category',
      'quantity',
      'unit',
      'unit_cost',
      'period',
      'currency',
      'assumption',
      'source_id',
      'confidence',
    ],
  },
  IndustrialAgentContract: {
    nonNullFields: [
      'agent_id',
      'roleNumber',
      'name',
      'purpose',
      'owner',
      'version',
      'allowedTools',
      'prohibitedActions',
      'evidenceRequirement',
      'runtimeModel',
      'maxRuntimeMs',
      'maxRetries',
      'costBudgetUsd',
      'executionWave',
      'status',
    ],
  },
  GraphWorkflowNode: {
    nonNullFields: [
      'nodeId',
      'label',
      'nodeType',
      'dependencies',
      'assignedAgentRoles',
      'status',
      'checkpointSaved',
      'exitCondition',
      'evidenceSummary',
    ],
  },
};

// ============================================================================
// GENERIC REQUIRED-FIELD & PRIMITIVE CHECK HELPERS
// ============================================================================

function isPlainObject(val: unknown): val is Record<string, any> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function isFiniteNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

/**
 * Verifies that `candidate` is a plain object containing all required keys for `entityName`.
 */
export function verifyRequiredFields<T>(
  entityName: IntelligenceEntityName,
  candidate: unknown
): EntityValidationResult<T> {
  if (!isPlainObject(candidate)) {
    return {
      valid: false,
      entityName,
      missingFields: [...REQUIRED_ENTITY_FIELDS[entityName].nonNullFields],
      invalidFields: ['<root: expected plain object>'],
    };
  }

  const spec = REQUIRED_ENTITY_FIELDS[entityName];
  const missingFields: string[] = [];
  const invalidFields: string[] = [];

  for (const field of spec.nonNullFields) {
    if (!(field in candidate) || candidate[field] === undefined || candidate[field] === null) {
      missingFields.push(field);
    } else if (typeof candidate[field] === 'string' && candidate[field].trim() === '') {
      invalidFields.push(`${field} (empty string)`);
    }
  }

  for (const nullableField of spec.nullableFields || []) {
    if (!(nullableField in candidate) || candidate[nullableField] === undefined) {
      missingFields.push(nullableField);
    }
  }

  const valid = missingFields.length === 0 && invalidFields.length === 0;
  return {
    valid,
    entityName,
    missingFields,
    invalidFields,
    value: valid ? (candidate as T) : undefined,
  };
}

// ============================================================================
// ENTITY-SPECIFIC VALIDATORS FOR ALL ENTITIES IN src/types/intelligence.ts
// ============================================================================

export function validateResearchProject(
  candidate: unknown
): EntityValidationResult<ResearchProject> {
  const base = verifyRequiredFields<ResearchProject>('ResearchProject', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.competitorInputList)) {
    invalidFields.push('competitorInputList (expected string[])');
  }
  if (!isFiniteNumber(candidate.budgetLimitUsd) || candidate.budgetLimitUsd < 0) {
    invalidFields.push('budgetLimitUsd (expected non-negative number)');
  }
  if (!isFiniteNumber(candidate.actualSpentUsd) || candidate.actualSpentUsd < 0) {
    invalidFields.push('actualSpentUsd (expected non-negative number)');
  }
  if (
    !isPlainObject(candidate.estimatedCostRangeUsd) ||
    !isFiniteNumber(candidate.estimatedCostRangeUsd.min) ||
    !isFiniteNumber(candidate.estimatedCostRangeUsd.max)
  ) {
    invalidFields.push('estimatedCostRangeUsd (expected { min: number, max: number })');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as ResearchProject) : undefined };
}

export function validateCompany(candidate: unknown): EntityValidationResult<Company> {
  const base = verifyRequiredFields<Company>('Company', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.primarySegments)) {
    invalidFields.push('primarySegments (expected array)');
  }
  if (!Array.isArray(candidate.valuePropositions)) {
    invalidFields.push('valuePropositions (expected array)');
  }
  if (!Array.isArray(candidate.productPortfolio)) {
    invalidFields.push('productPortfolio (expected array)');
  }
  if (!isPlainObject(candidate.businessModel)) {
    invalidFields.push('businessModel (expected object)');
  }
  if (!isPlainObject(candidate.marketProfile)) {
    invalidFields.push('marketProfile (expected object)');
  }
  if (!isPlainObject(candidate.industryStructure)) {
    invalidFields.push('industryStructure (expected object)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as Company) : undefined };
}

export function validateCompetitor(candidate: unknown): EntityValidationResult<Competitor> {
  const base = verifyRequiredFields<Competitor>('Competitor', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.targetSegments)) {
    invalidFields.push('targetSegments (expected string[])');
  }
  if (!Array.isArray(candidate.sourceIds) || candidate.sourceIds.length === 0) {
    invalidFields.push('sourceIds (expected non-empty string[])');
  }
  if (!isPlainObject(candidate.coreCapabilities)) {
    invalidFields.push('coreCapabilities (expected record)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as Competitor) : undefined };
}

export function validateSource(candidate: unknown): EntityValidationResult<Source> {
  const base = verifyRequiredFields<Source>('Source', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (
    !isFiniteNumber(candidate.reliabilityScore) ||
    candidate.reliabilityScore < 0 ||
    candidate.reliabilityScore > 100
  ) {
    invalidFields.push('reliabilityScore (expected number between 0 and 100)');
  }
  if (!isFiniteNumber(candidate.httpStatus)) {
    invalidFields.push('httpStatus (expected number)');
  }
  if (typeof candidate.robotsAllowed !== 'boolean') {
    invalidFields.push('robotsAllowed (expected boolean)');
  }
  if (typeof candidate.isAccessible !== 'boolean') {
    invalidFields.push('isAccessible (expected boolean)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as Source) : undefined };
}

export function validateExtractedDocument(
  candidate: unknown
): EntityValidationResult<ExtractedDocument> {
  const base = verifyRequiredFields<ExtractedDocument>('ExtractedDocument', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isPlainObject(candidate.structuredMetadata)) {
    invalidFields.push('structuredMetadata (expected object)');
  }
  if (!Array.isArray(candidate.extractedTables)) {
    invalidFields.push('extractedTables (expected array)');
  }
  if (typeof candidate.sanitizedForPromptInjection !== 'boolean') {
    invalidFields.push('sanitizedForPromptInjection (expected boolean)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as ExtractedDocument) : undefined,
  };
}

export function validateClaim(candidate: unknown): EntityValidationResult<Claim> {
  const base = verifyRequiredFields<Claim>('Claim', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.sourceIds) || candidate.sourceIds.length === 0) {
    invalidFields.push('sourceIds (expected non-empty string[] for provenance)');
  }
  if (!isNonEmptyString(candidate.supportingPassage)) {
    invalidFields.push('supportingPassage (expected non-empty string)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as Claim) : undefined };
}

export function validateClaimSourceLink(
  candidate: unknown
): EntityValidationResult<ClaimSourceLink> {
  const base = verifyRequiredFields<ClaimSourceLink>('ClaimSourceLink', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (
    !isFiniteNumber(candidate.relevanceScore) ||
    candidate.relevanceScore < 0 ||
    candidate.relevanceScore > 1
  ) {
    invalidFields.push('relevanceScore (expected number between 0 and 1)');
  }
  if (typeof candidate.supportsClaim !== 'boolean') {
    invalidFields.push('supportsClaim (expected boolean)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as ClaimSourceLink) : undefined,
  };
}

export function validateMetric(candidate: unknown): EntityValidationResult<Metric> {
  const base = verifyRequiredFields<Metric>('Metric', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isFiniteNumber(candidate.value)) {
    invalidFields.push('value (expected finite number)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as Metric) : undefined };
}

export function validateCalculation(candidate: unknown): EntityValidationResult<Calculation> {
  const base = verifyRequiredFields<Calculation>('Calculation', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isPlainObject(candidate.inputs)) {
    invalidFields.push('inputs (expected object)');
  }
  if (!isPlainObject(candidate.outputs)) {
    invalidFields.push('outputs (expected object)');
  }
  if (!Array.isArray(candidate.assumptions)) {
    invalidFields.push('assumptions (expected string[])');
  }
  if (!Array.isArray(candidate.missingInputs)) {
    invalidFields.push('missingInputs (expected string[])');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as Calculation) : undefined };
}

export function validateAgentTask(candidate: unknown): EntityValidationResult<AgentTask> {
  const base = verifyRequiredFields<AgentTask>('AgentTask', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isFiniteNumber(candidate.agentNumber) || candidate.agentNumber < 1) {
    invalidFields.push('agentNumber (expected positive integer)');
  }
  if (!Array.isArray(candidate.dependencies)) {
    invalidFields.push('dependencies (expected number[])');
  }
  if (!Array.isArray(candidate.allowedTools)) {
    invalidFields.push('allowedTools (expected string[])');
  }
  if (!Array.isArray(candidate.acceptanceCriteria)) {
    invalidFields.push('acceptanceCriteria (expected string[])');
  }
  if (typeof candidate.schemaValidated !== 'boolean') {
    invalidFields.push('schemaValidated (expected boolean)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as AgentTask) : undefined };
}

export function validateEvaluation(candidate: unknown): EntityValidationResult<Evaluation> {
  const base = verifyRequiredFields<Evaluation>('Evaluation', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isFiniteNumber(candidate.claimAccuracyPct)) {
    invalidFields.push('claimAccuracyPct (expected number)');
  }
  if (typeof candidate.securityPass !== 'boolean') {
    invalidFields.push('securityPass (expected boolean)');
  }
  if (!Array.isArray(candidate.findings)) {
    invalidFields.push('findings (expected array)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as Evaluation) : undefined };
}

export function validateCostEvent(candidate: unknown): EntityValidationResult<CostEvent> {
  const base = verifyRequiredFields<CostEvent>('CostEvent', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isFiniteNumber(candidate.inputTokens) || candidate.inputTokens < 0) {
    invalidFields.push('inputTokens (expected non-negative number)');
  }
  if (!isFiniteNumber(candidate.outputTokens) || candidate.outputTokens < 0) {
    invalidFields.push('outputTokens (expected non-negative number)');
  }
  if (!isFiniteNumber(candidate.estimatedCostUsd) || candidate.estimatedCostUsd < 0) {
    invalidFields.push('estimatedCostUsd (expected non-negative number)');
  }
  if (typeof candidate.qualityCheckPassed !== 'boolean') {
    invalidFields.push('qualityCheckPassed (expected boolean)');
  }

  const valid = invalidFields.length === 0;
  return { ...base, valid, invalidFields, value: valid ? (candidate as CostEvent) : undefined };
}

export function validateSecurityEvent(candidate: unknown): EntityValidationResult<SecurityEvent> {
  return verifyRequiredFields<SecurityEvent>('SecurityEvent', candidate);
}

export function validateRecommendation(
  candidate: unknown
): EntityValidationResult<Recommendation> {
  const base = verifyRequiredFields<Recommendation>('Recommendation', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.supportingClaimIds)) {
    invalidFields.push('supportingClaimIds (expected string[])');
  }
  if (!Array.isArray(candidate.keyRisks)) {
    invalidFields.push('keyRisks (expected string[])');
  }
  if (!Array.isArray(candidate.validationMetrics)) {
    invalidFields.push('validationMetrics (expected string[])');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as Recommendation) : undefined,
  };
}

export function validateReportVersion(candidate: unknown): EntityValidationResult<ReportVersion> {
  const base = verifyRequiredFields<ReportVersion>('ReportVersion', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.contradictionsResolved)) {
    invalidFields.push('contradictionsResolved (expected array)');
  }
  if (!Array.isArray(candidate.limitationsAndUncertainties)) {
    invalidFields.push('limitationsAndUncertainties (expected string[])');
  }
  if (!isPlainObject(candidate.qualityGateSummary)) {
    invalidFields.push('qualityGateSummary (expected object)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as ReportVersion) : undefined,
  };
}

export function validateApprovalRequest(
  candidate: unknown
): EntityValidationResult<ApprovalRequest> {
  const base = verifyRequiredFields<ApprovalRequest>('ApprovalRequest', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isFiniteNumber(candidate.estimatedCostImpactUsd)) {
    invalidFields.push('estimatedCostImpactUsd (expected number)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as ApprovalRequest) : undefined,
  };
}

export function validateRepairLoopRecord(
  candidate: unknown
): EntityValidationResult<RepairLoopRecord> {
  const base = verifyRequiredFields<RepairLoopRecord>('RepairLoopRecord', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (typeof candidate.accepted !== 'boolean') {
    invalidFields.push('accepted (expected boolean)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as RepairLoopRecord) : undefined,
  };
}

export function validateUseCaseRubricScores(
  candidate: unknown
): EntityValidationResult<UseCaseRubricScores> {
  const base = verifyRequiredFields<UseCaseRubricScores>('UseCaseRubricScores', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  for (const field of REQUIRED_ENTITY_FIELDS.UseCaseRubricScores.nonNullFields) {
    const val = candidate[field];
    if (!isFiniteNumber(val) || val < 1 || val > 10) {
      invalidFields.push(`${field} (expected score between 1 and 10)`);
    }
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as UseCaseRubricScores) : undefined,
  };
}

export function validateUseCaseEvaluation(
  candidate: unknown
): EntityValidationResult<UseCaseEvaluation> {
  const base = verifyRequiredFields<UseCaseEvaluation>('UseCaseEvaluation', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  const rubricRes = validateUseCaseRubricScores(candidate.rubricScores);
  if (!rubricRes.valid) {
    invalidFields.push(
      `rubricScores (${[...rubricRes.missingFields, ...rubricRes.invalidFields].join(', ')})`
    );
  }
  if (!isFiniteNumber(candidate.weightedScore) || candidate.weightedScore < 0 || candidate.weightedScore > 100) {
    invalidFields.push('weightedScore (expected number between 0 and 100)');
  }
  if (!isPlainObject(candidate.pilotSpec)) {
    invalidFields.push('pilotSpec (expected object)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as UseCaseEvaluation) : undefined,
  };
}

export function validateTechnologyOption(
  candidate: unknown
): EntityValidationResult<TechnologyOption> {
  return verifyRequiredFields<TechnologyOption>('TechnologyOption', candidate);
}

export function validateRiskRegisterEntry(
  candidate: unknown
): EntityValidationResult<RiskRegisterEntry> {
  const base = verifyRequiredFields<RiskRegisterEntry>('RiskRegisterEntry', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.source_urls) || candidate.source_urls.length === 0) {
    invalidFields.push('source_urls (expected non-empty string[])');
  }
  if (!Array.isArray(candidate.evidence_ids) || candidate.evidence_ids.length === 0) {
    invalidFields.push('evidence_ids (expected non-empty string[])');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as RiskRegisterEntry) : undefined,
  };
}

export function validateImplementationTask(
  candidate: unknown
): EntityValidationResult<ImplementationTask> {
  return verifyRequiredFields<ImplementationTask>('ImplementationTask', candidate);
}

export function validateCostModelItem(candidate: unknown): EntityValidationResult<CostModelItem> {
  const base = verifyRequiredFields<CostModelItem>('CostModelItem', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isFiniteNumber(candidate.quantity)) {
    invalidFields.push('quantity (expected finite number)');
  }
  if (!isFiniteNumber(candidate.unit_cost)) {
    invalidFields.push('unit_cost (expected finite number)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as CostModelItem) : undefined,
  };
}

export function validateIndustrialAgentContract(
  candidate: unknown
): EntityValidationResult<IndustrialAgentContract> {
  const base = verifyRequiredFields<IndustrialAgentContract>(
    'IndustrialAgentContract',
    candidate
  );
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!isFiniteNumber(candidate.roleNumber) || candidate.roleNumber < 1 || candidate.roleNumber > 34) {
    invalidFields.push('roleNumber (expected integer 1..34)');
  }
  if (!Array.isArray(candidate.allowedTools)) {
    invalidFields.push('allowedTools (expected string[])');
  }
  if (!Array.isArray(candidate.prohibitedActions)) {
    invalidFields.push('prohibitedActions (expected string[])');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as IndustrialAgentContract) : undefined,
  };
}

export function validateGraphWorkflowNode(
  candidate: unknown
): EntityValidationResult<GraphWorkflowNode> {
  const base = verifyRequiredFields<GraphWorkflowNode>('GraphWorkflowNode', candidate);
  if (!base.valid || !isPlainObject(candidate)) return base;

  const invalidFields = [...base.invalidFields];
  if (!Array.isArray(candidate.dependencies)) {
    invalidFields.push('dependencies (expected string[])');
  }
  if (!Array.isArray(candidate.assignedAgentRoles)) {
    invalidFields.push('assignedAgentRoles (expected number[])');
  }
  if (typeof candidate.checkpointSaved !== 'boolean') {
    invalidFields.push('checkpointSaved (expected boolean)');
  }

  const valid = invalidFields.length === 0;
  return {
    ...base,
    valid,
    invalidFields,
    value: valid ? (candidate as GraphWorkflowNode) : undefined,
  };
}

// ============================================================================
// AGGREGATE EVIDENCE REGISTRY BUNDLE CONSISTENCY VALIDATOR
// ============================================================================

export interface EvidenceRegistryBundleConsistencyResult {
  valid: boolean;
  totalEntitiesChecked: number;
  entityErrors: {
    entityName: string;
    entityId: string;
    missingFields: string[];
    invalidFields: string[];
  }[];
  brokenProvenanceReferences: string[];
}

/**
 * Validates runtime consistency for an entire Evidence Registry project bundle,
 * checking every entity's required fields as well as cross-entity provenance links
 * (e.g., every Claim.sourceIds entry and ClaimSourceLink must reference an existing Source).
 */
export function validateEvidenceRegistryBundle(bundle: {
  project: unknown;
  company?: unknown | null;
  competitors?: unknown[];
  sources?: unknown[];
  extractedDocuments?: unknown[];
  claims?: unknown[];
  claimSourceLinks?: unknown[];
  metrics?: unknown[];
  calculations?: unknown[];
  agentTasks?: unknown[];
  evaluations?: unknown[];
  costEvents?: unknown[];
  securityEvents?: unknown[];
  recommendations?: unknown[];
  reportVersions?: unknown[];
  approvalRequests?: unknown[];
  repairHistory?: unknown[];
}): EvidenceRegistryBundleConsistencyResult {
  const entityErrors: EvidenceRegistryBundleConsistencyResult['entityErrors'] = [];
  const brokenProvenanceReferences: string[] = [];
  let totalEntitiesChecked = 0;

  const recordResult = (res: EntityValidationResult<any>, rawObj: any) => {
    totalEntitiesChecked += 1;
    if (!res.valid) {
      entityErrors.push({
        entityName: res.entityName,
        entityId: String(
          rawObj?.id ||
            rawObj?.use_case_id ||
            rawObj?.technology_id ||
            rawObj?.risk_id ||
            rawObj?.task_id ||
            rawObj?.cost_id ||
            rawObj?.agent_id ||
            rawObj?.nodeId ||
            'unknown'
        ),
        missingFields: res.missingFields,
        invalidFields: res.invalidFields,
      });
    }
  };

  recordResult(validateResearchProject(bundle.project), bundle.project);

  if (bundle.company) {
    recordResult(validateCompany(bundle.company), bundle.company);
  }

  const validSourceIds = new Set<string>();
  const validClaimIds = new Set<string>();

  for (const src of bundle.sources || []) {
    const res = validateSource(src);
    recordResult(res, src);
    if (res.valid && res.value) {
      validSourceIds.add(res.value.id);
    }
  }

  for (const comp of bundle.competitors || []) {
    const res = validateCompetitor(comp);
    recordResult(res, comp);
    if (res.valid && res.value) {
      for (const sid of res.value.sourceIds) {
        if (!validSourceIds.has(sid)) {
          brokenProvenanceReferences.push(
            `Competitor ${res.value.id} references non-existent sourceId '${sid}'`
          );
        }
      }
    }
  }

  for (const doc of bundle.extractedDocuments || []) {
    const res = validateExtractedDocument(doc);
    recordResult(res, doc);
    if (res.valid && res.value && !validSourceIds.has(res.value.sourceId)) {
      brokenProvenanceReferences.push(
        `ExtractedDocument ${res.value.id} references non-existent sourceId '${res.value.sourceId}'`
      );
    }
  }

  for (const clm of bundle.claims || []) {
    const res = validateClaim(clm);
    recordResult(res, clm);
    if (res.valid && res.value) {
      validClaimIds.add(res.value.id);
      for (const sid of res.value.sourceIds) {
        if (!validSourceIds.has(sid)) {
          brokenProvenanceReferences.push(
            `Claim ${res.value.id} references non-existent sourceId '${sid}'`
          );
        }
      }
    }
  }

  for (const link of bundle.claimSourceLinks || []) {
    const res = validateClaimSourceLink(link);
    recordResult(res, link);
    if (res.valid && res.value) {
      if (!validClaimIds.has(res.value.claimId)) {
        brokenProvenanceReferences.push(
          `ClaimSourceLink ${res.value.id} references non-existent claimId '${res.value.claimId}'`
        );
      }
      if (!validSourceIds.has(res.value.sourceId)) {
        brokenProvenanceReferences.push(
          `ClaimSourceLink ${res.value.id} references non-existent sourceId '${res.value.sourceId}'`
        );
      }
    }
  }

  for (const m of bundle.metrics || []) {
    const res = validateMetric(m);
    recordResult(res, m);
    if (res.valid && res.value && !validSourceIds.has(res.value.sourceId)) {
      brokenProvenanceReferences.push(
        `Metric ${res.value.id} references non-existent sourceId '${res.value.sourceId}'`
      );
    }
  }

  for (const calc of bundle.calculations || []) {
    recordResult(validateCalculation(calc), calc);
  }
  for (const task of bundle.agentTasks || []) {
    recordResult(validateAgentTask(task), task);
  }
  for (const ev of bundle.evaluations || []) {
    recordResult(validateEvaluation(ev), ev);
  }
  for (const ce of bundle.costEvents || []) {
    recordResult(validateCostEvent(ce), ce);
  }
  for (const se of bundle.securityEvents || []) {
    recordResult(validateSecurityEvent(se), se);
  }
  for (const rec of bundle.recommendations || []) {
    recordResult(validateRecommendation(rec), rec);
  }
  for (const rv of bundle.reportVersions || []) {
    recordResult(validateReportVersion(rv), rv);
  }
  for (const ar of bundle.approvalRequests || []) {
    recordResult(validateApprovalRequest(ar), ar);
  }
  for (const rl of bundle.repairHistory || []) {
    recordResult(validateRepairLoopRecord(rl), rl);
  }

  return {
    valid: entityErrors.length === 0 && brokenProvenanceReferences.length === 0,
    totalEntitiesChecked,
    entityErrors,
    brokenProvenanceReferences,
  };
}
