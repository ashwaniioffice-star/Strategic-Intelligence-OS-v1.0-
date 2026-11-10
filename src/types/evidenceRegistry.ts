/**
 * Evidence Registry Base Interfaces — Section 6
 * Defines the canonical base structures for ResearchProject, Source, and Claim entities
 * along with provenance links and supporting registry types.
 */

import {
  Claim,
  ClaimCategory,
  ClaimSourceLink,
  ConfidenceLevel,
  EvidenceType,
  ProjectStatus,
  ReleaseDecision,
  ResearchProject,
  Source,
  VerificationStatus,
} from './intelligence';

export type {
  ResearchProject,
  Source,
  Claim,
  ClaimSourceLink,
  ProjectStatus,
  ReleaseDecision,
  ConfidenceLevel,
  EvidenceType,
  VerificationStatus,
  ClaimCategory,
};

/**
 * Base contract for the shared Evidence Registry service.
 */
export interface IEvidenceRegistry {
  projects: ResearchProject[];
  sources: Source[];
  claims: Claim[];
  claimSourceLinks: ClaimSourceLink[];
}
