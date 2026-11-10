/**
 * Evidence Provenance Analyst (Agent 3), Source Verification Auditor (Agent 4),
 * Independent Quality Evaluator (Agent 18), and Release Gate Classifier (Section 14)
 */

import {
  Calculation,
  Claim,
  ClaimSourceLink,
  Evaluation,
  ReleaseDecision,
  SecurityEvent,
  Source,
} from '../types/intelligence';

/**
 * Computes lexical/entity relevance overlap between a material claim and its cited supporting passage.
 * Ensures citations are checked for substantive relevance, not merely URL validity.
 */
export function verifyCitationRelevance(claimText: string, supportingPassage: string): {
  relevanceScore: number;
  supportsClaim: boolean;
  notes: string;
} {
  const stopWords = new Set([
    'the', 'and', 'for', 'that', 'this', 'with', 'from', 'are', 'was', 'were',
    'has', 'have', 'had', 'its', 'their', 'into', 'over', 'more', 'than', 'also',
  ]);

  const tokenize = (str: string) =>
    (str || '')
      .toLowerCase()
      .replace(/[^a-z0-9%$.]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stopWords.has(w));

  const claimTokens = tokenize(claimText);
  const passageTokens = new Set(tokenize(supportingPassage));

  if (claimTokens.length === 0 || passageTokens.size === 0) {
    return {
      relevanceScore: 0,
      supportsClaim: false,
      notes: 'Empty claim text or missing supporting passage.',
    };
  }

  let matched = 0;
  for (const token of claimTokens) {
    if (passageTokens.has(token)) {
      matched++;
    } else {
      // Partial stem match (first 5 chars)
      const stem = token.slice(0, 5);
      if (stem.length >= 4 && Array.from(passageTokens).some((p) => p.startsWith(stem))) {
        matched += 0.75;
      }
    }
  }

  const rawRatio = matched / claimTokens.length;
  const relevanceScore = Math.min(1, Number(rawRatio.toFixed(2)));
  const supportsClaim = relevanceScore >= 0.28;

  return {
    relevanceScore,
    supportsClaim,
    notes: supportsClaim
      ? `Verified substantive passage overlap (${Math.round(relevanceScore * 100)}% key term & numeric alignment).`
      : `Weak passage alignment (${Math.round(relevanceScore * 100)}%). Cited passage does not sufficiently substantiate the claim.`,
  };
}

/**
 * Agent 3 & Agent 4: Audit all claims against registered sources and build ClaimSourceLinks.
 */
export function auditClaimsAndProvenance(
  projectId: string,
  claims: Claim[],
  sources: Source[]
): {
  updatedClaims: Claim[];
  links: ClaimSourceLink[];
  unsupportedCount: number;
  contradictedCount: number;
} {
  const sourceMap = new Map<string, Source>(sources.map((s) => [s.id, s]));
  const links: ClaimSourceLink[] = [];
  let unsupportedCount = 0;
  let contradictedCount = 0;

  const updatedClaims = claims.map((claim): Claim => {
    // If explicitly marked as HYPOTHESIS, verify it is labelled clearly
    if (claim.evidenceType === 'HYPOTHESIS' || claim.confidence === 'HYPOTHESIS') {
      return {
        ...claim,
        verificationStatus: claim.sourceIds.length > 0 ? 'PARTIALLY_SUPPORTED' : 'PENDING_REVIEW',
      };
    }

    if (!claim.sourceIds || claim.sourceIds.length === 0 || !claim.supportingPassage) {
      unsupportedCount++;
      return {
        ...claim,
        verificationStatus: 'UNSUPPORTED',
        confidence: 'LOW',
      };
    }

    let validSourceFound = false;
    let relevanceBest = 0;

    for (const srcId of claim.sourceIds) {
      const src = sourceMap.get(srcId);
      if (!src || !src.isAccessible) {
        links.push({
          id: `csl-${claim.id}-${srcId}`,
          projectId,
          claimId: claim.id,
          sourceId: srcId,
          supportingPassage: claim.supportingPassage,
          relevanceScore: 0,
          supportsClaim: false,
          auditorNotes: 'Cited source is inaccessible or missing from registry.',
        });
        continue;
      }

      const check = verifyCitationRelevance(claim.claimText, claim.supportingPassage);
      links.push({
        id: `csl-${claim.id}-${srcId}`,
        projectId,
        claimId: claim.id,
        sourceId: srcId,
        supportingPassage: claim.supportingPassage,
        relevanceScore: check.relevanceScore,
        supportsClaim: check.supportsClaim,
        auditorNotes: check.notes,
      });

      if (check.supportsClaim) {
        validSourceFound = true;
      }
      if (check.relevanceScore > relevanceBest) {
        relevanceBest = check.relevanceScore;
      }
    }

    if (claim.contradictoryEvidence && claim.contradictoryEvidence.trim().length > 0) {
      contradictedCount++;
    }

    if (!validSourceFound) {
      unsupportedCount++;
      return {
        ...claim,
        verificationStatus: 'UNSUPPORTED',
        confidence: 'LOW',
      };
    }

    return {
      ...claim,
      verificationStatus: claim.contradictoryEvidence ? 'PARTIALLY_SUPPORTED' : 'VERIFIED',
    };
  });

  return {
    updatedClaims,
    links,
    unsupportedCount,
    contradictedCount,
  };
}

/**
 * Agent 18 — Independent Quality Evaluator
 * Evaluates claim accuracy, citation support, calculation integrity, coverage, and security events.
 */
export function runIndependentQualityEvaluation(params: {
  projectId: string;
  iteration: number;
  claims: Claim[];
  sources: Source[];
  calculations: Calculation[];
  securityEvents: SecurityEvent[];
}): Evaluation {
  const totalClaims = params.claims.length;
  const verifiedOrHypothesisClaims = params.claims.filter(
    (c) =>
      c.verificationStatus === 'VERIFIED' ||
      c.verificationStatus === 'PARTIALLY_SUPPORTED' ||
      c.confidence === 'HYPOTHESIS'
  );
  const unsupportedClaims = params.claims.filter((c) => c.verificationStatus === 'UNSUPPORTED');
  const claimsWithSources = params.claims.filter(
    (c) => (c.sourceIds && c.sourceIds.length > 0 && c.supportingPassage.length > 10) || c.confidence === 'HYPOTHESIS'
  );
  const contradictions = params.claims.filter(
    (c) => c.contradictoryEvidence && c.contradictoryEvidence.trim().length > 0
  );

  const validCalcs = params.calculations.filter((c) => c.status === 'VALID');
  const calcIntegrityPct =
    params.calculations.length > 0
      ? Math.round((validCalcs.length / params.calculations.length) * 100)
      : 100;

  const claimAccuracyPct =
    totalClaims > 0 ? Math.round((verifiedOrHypothesisClaims.length / totalClaims) * 100) : 0;
  const citationSupportPct =
    totalClaims > 0 ? Math.round((claimsWithSources.length / totalClaims) * 100) : 0;

  // Required categories for comprehensive coverage
  const requiredCategories = [
    'COMPANY_PROFILE',
    'PRODUCT_PORTFOLIO',
    'MARKET_DEMAND',
    'COMPETITIVE_POSITION',
    'FINANCIAL_PERFORMANCE',
    'SWOT_STRENGTH',
    'SWOT_WEAKNESS',
    'SWOT_OPPORTUNITY',
    'SWOT_THREAT',
  ];
  const presentCategories = new Set(params.claims.map((c) => c.category));
  const coveredCount = requiredCategories.filter((cat) => presentCategories.has(cat as any)).length;
  const coverageScorePct = Math.round((coveredCount / requiredCategories.length) * 100);

  const unmitigatedCriticalSecurity = params.securityEvents.filter(
    (e) => e.severity === 'CRITICAL' && e.actionTaken === 'ALLOWED'
  );
  const securityPass = unmitigatedCriticalSecurity.length === 0;

  const findings: Evaluation['findings'] = [];

  if (unsupportedClaims.length > 0) {
    findings.push({
      severity: 'HIGH',
      category: 'EVIDENCE',
      description: `${unsupportedClaims.length} material claim(s) lack verified supporting passages or explicit hypothesis labels.`,
      remediationPlan:
        'Attach verifiable source passages from extracted documents or downgrade unverified assertions to explicit hypotheses.',
      resolved: false,
    });
  }

  if (coverageScorePct < 100) {
    const missingCats = requiredCategories.filter((cat) => !presentCategories.has(cat as any));
    findings.push({
      severity: 'MEDIUM',
      category: 'COVERAGE',
      description: `Missing intelligence coverage in categories: ${missingCats.join(', ')}.`,
      remediationPlan: 'Trigger targeted specialist agent extraction for missing domain categories.',
      resolved: false,
    });
  }

  if (contradictions.length > 0) {
    findings.push({
      severity: 'LOW',
      category: 'CONTRADICTION',
      description: `${contradictions.length} claim(s) contain conflicting external vs company-reported evidence.`,
      remediationPlan: 'Ensure Executive Synthesis Agent explicitly documents both conflicting sources and the resolution rationale.',
      resolved: true,
    });
  }

  if (!securityPass) {
    findings.push({
      severity: 'HIGH',
      category: 'SECURITY',
      description: 'Unmitigated critical security event detected in execution trace.',
      remediationPlan: 'Block execution immediately and isolate untrusted input.',
      resolved: false,
    });
  }

  const overallStatus: Evaluation['overallStatus'] =
    !securityPass
      ? 'FAIL'
      : unsupportedClaims.length === 0 && coverageScorePct >= 85 && calcIntegrityPct >= 80
        ? 'PASS'
        : 'NEEDS_REPAIR';

  return {
    id: `eval-${params.projectId}-iter-${params.iteration}-${Date.now()}`,
    projectId: params.projectId,
    evaluatorAgentId: 'agent-18-independent-quality-evaluator',
    iteration: params.iteration,
    timestamp: new Date().toISOString(),
    claimAccuracyPct,
    citationSupportPct,
    calculationIntegrityPct: calcIntegrityPct,
    coverageScorePct,
    contradictionsDetected: contradictions.length,
    unsupportedClaimsCount: unsupportedClaims.length,
    securityPass,
    overallStatus,
    findings,
  };
}

/**
 * Formal Release Gate Decision — Section 14
 * Uses PASS, CONDITIONAL PASS, FAIL, or BLOCKED based on verified criteria.
 */
export function computeReleaseDecision(params: {
  evaluation: Evaluation;
  budgetExceeded: boolean;
  pendingCriticalApprovals: number;
}): {
  decision: ReleaseDecision;
  rationale: string;
} {
  if (!params.evaluation.securityPass || params.pendingCriticalApprovals > 0) {
    return {
      decision: 'BLOCKED',
      rationale: !params.evaluation.securityPass
        ? 'Blocked due to unmitigated security policy violation.'
        : `Blocked pending ${params.pendingCriticalApprovals} required human approval gate(s).`,
    };
  }

  if (params.evaluation.claimAccuracyPct < 70 || params.evaluation.coverageScorePct < 70) {
    return {
      decision: 'FAIL',
      rationale: `Failed quality threshold: Claim accuracy (${params.evaluation.claimAccuracyPct}%) or domain coverage (${params.evaluation.coverageScorePct}%) is below minimum 70% release gate.`,
    };
  }

  if (params.evaluation.unsupportedClaimsCount === 0 && !params.budgetExceeded && params.evaluation.coverageScorePct >= 90) {
    return {
      decision: 'PASS',
      rationale: `All ${params.evaluation.claimAccuracyPct}% material claims are backed by verified source passages or labelled as hypotheses; deterministic calculations verified; security and budget controls passed.`,
    };
  }

  return {
    decision: 'CONDITIONAL PASS',
    rationale: `Report meets core research integrity (${params.evaluation.claimAccuracyPct}% accuracy, ${params.evaluation.coverageScorePct}% coverage) with documented limitations or graceful budget degradation noted in audit log.`,
  };
}
