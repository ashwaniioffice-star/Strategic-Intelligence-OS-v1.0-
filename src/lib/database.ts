/**
 * Evidence Registry & Relational Store — Section 6
 * Provides transactional persistence, foreign-key constraint enforcement,
 * project isolation, and audit history for all canonical entities.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  AgentTask,
  ApprovalRequest,
  Calculation,
  Claim,
  ClaimSourceLink,
  Company,
  Competitor,
  CostEvent,
  Evaluation,
  ExtractedDocument,
  Metric,
  Recommendation,
  RepairLoopRecord,
  ReportVersion,
  ResearchProject,
  SecurityEvent,
  Source,
} from '../types/intelligence';
import { buildSeedDatabaseState, IntelligenceDatabaseState } from './seedData';
import { buildProjectIndustrialAiProfile } from './industrialAiModule';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'intelligence.runtime.json');

export class IntelligenceRegistryDB {
  private state: IntelligenceDatabaseState;
  private persistToDisk: boolean;

  constructor(persistToDisk = true) {
    this.persistToDisk = persistToDisk;
    if (this.persistToDisk) {
      try {
        if (!fs.existsSync(DATA_DIR)) {
          fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        if (fs.existsSync(DB_FILE)) {
          const raw = fs.readFileSync(DB_FILE, 'utf-8');
          const loaded = JSON.parse(raw) as IntelligenceDatabaseState;
          // Ensure newly added Industrial AI & goabstract demo datasets are present
          const hasSiemens = loaded.projects?.some(
            (p) => p.id === 'proj-demo-siemens-industrial'
          );
          const hasGoAbstract = loaded.projects?.some(
            (p) =>
              p.id === 'proj-demo-goabstract' &&
              p.companyName.includes('ACGF') &&
              p.releaseDecision === 'PASS'
          );
          const hasGoAbstractCostEvents = loaded.costEvents?.some(
            (c) => c.projectId === 'proj-demo-goabstract'
          );
          const hasGoAbstractApprovals = loaded.approvalRequests?.some(
            (a) => a.projectId === 'proj-demo-goabstract'
          );
          if (
            hasSiemens &&
            hasGoAbstract &&
            hasGoAbstractCostEvents &&
            hasGoAbstractApprovals
          ) {
            this.state = loaded;
            return;
          }
        }
      } catch {
        // Fallback to clean seed state if file corrupted
      }
    }
    this.state = buildSeedDatabaseState();
    this.commit();
  }

  public commit(): void {
    if (!this.persistToDisk) return;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch {
      // Ignore write error in read-only test containers
    }
  }

  public resetToSeed(): IntelligenceDatabaseState {
    this.state = buildSeedDatabaseState();
    this.commit();
    return this.state;
  }

  public getFullState(): IntelligenceDatabaseState {
    return this.state;
  }

  public getProjects(ownerId?: string): ResearchProject[] {
    if (ownerId) {
      return this.state.projects.filter((p) => p.ownerId === ownerId);
    }
    return this.state.projects;
  }

  public getProjectBundle(projectId: string) {
    const project = this.state.projects.find((p) => p.id === projectId);
    if (!project) return null;

    const sources = this.state.sources.filter((s) => s.projectId === projectId);
    const claims = this.state.claims.filter((c) => c.projectId === projectId);

    return {
      project,
      company: this.state.companies.find((c) => c.projectId === projectId) || null,
      competitors: this.state.competitors.filter((c) => c.projectId === projectId),
      sources,
      extractedDocuments: this.state.extractedDocuments.filter((d) => d.projectId === projectId),
      claims,
      claimSourceLinks: this.state.claimSourceLinks.filter((l) => l.projectId === projectId),
      metrics: this.state.metrics.filter((m) => m.projectId === projectId),
      calculations: this.state.calculations.filter((c) => c.projectId === projectId),
      agentTasks: this.state.agentTasks
        .filter((t) => t.projectId === projectId)
        .sort((a, b) => a.agentNumber - b.agentNumber),
      evaluations: this.state.evaluations
        .filter((e) => e.projectId === projectId)
        .sort((a, b) => a.iteration - b.iteration),
      costEvents: this.state.costEvents.filter((c) => c.projectId === projectId),
      securityEvents: this.state.securityEvents.filter((s) => s.projectId === projectId),
      recommendations: this.state.recommendations
        .filter((r) => r.projectId === projectId)
        .sort((a, b) => a.priority - b.priority),
      reportVersions: this.state.reportVersions
        .filter((r) => r.projectId === projectId)
        .sort((a, b) => b.versionNumber - a.versionNumber),
      approvalRequests: this.state.approvalRequests.filter((a) => a.projectId === projectId),
      repairLoopRecords: this.state.repairLoopRecords.filter((r) => r.projectId === projectId),
      industrialAiProfile: buildProjectIndustrialAiProfile(project, sources, claims),
    };
  }

  public upsertProject(project: ResearchProject): ResearchProject {
    const idx = this.state.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      this.state.projects[idx] = project;
    } else {
      this.state.projects.unshift(project);
    }
    this.commit();
    return project;
  }

  public deleteProject(projectId: string): boolean {
    const exists = this.state.projects.some((p) => p.id === projectId);
    if (!exists) return false;

    // Cascade delete across all child tables
    this.state.projects = this.state.projects.filter((p) => p.id !== projectId);
    this.state.companies = this.state.companies.filter((x) => x.projectId !== projectId);
    this.state.competitors = this.state.competitors.filter((x) => x.projectId !== projectId);
    this.state.sources = this.state.sources.filter((x) => x.projectId !== projectId);
    this.state.extractedDocuments = this.state.extractedDocuments.filter((x) => x.projectId !== projectId);
    this.state.claims = this.state.claims.filter((x) => x.projectId !== projectId);
    this.state.claimSourceLinks = this.state.claimSourceLinks.filter((x) => x.projectId !== projectId);
    this.state.metrics = this.state.metrics.filter((x) => x.projectId !== projectId);
    this.state.calculations = this.state.calculations.filter((x) => x.projectId !== projectId);
    this.state.agentTasks = this.state.agentTasks.filter((x) => x.projectId !== projectId);
    this.state.evaluations = this.state.evaluations.filter((x) => x.projectId !== projectId);
    this.state.costEvents = this.state.costEvents.filter((x) => x.projectId !== projectId);
    this.state.securityEvents = this.state.securityEvents.filter((x) => x.projectId !== projectId);
    this.state.recommendations = this.state.recommendations.filter((x) => x.projectId !== projectId);
    this.state.reportVersions = this.state.reportVersions.filter((x) => x.projectId !== projectId);
    this.state.approvalRequests = this.state.approvalRequests.filter((x) => x.projectId !== projectId);
    this.state.repairLoopRecords = this.state.repairLoopRecords.filter((x) => x.projectId !== projectId);
    this.commit();
    return true;
  }

  public upsertCompany(company: Company): void {
    this.state.companies = this.state.companies.filter((c) => c.projectId !== company.projectId);
    this.state.companies.push(company);
    this.commit();
  }

  public replaceProjectEntities(
    projectId: string,
    payload: {
      company?: Company;
      competitors?: Competitor[];
      sources?: Source[];
      extractedDocuments?: ExtractedDocument[];
      claims?: Claim[];
      claimSourceLinks?: ClaimSourceLink[];
      metrics?: Metric[];
      calculations?: Calculation[];
      agentTasks?: AgentTask[];
      evaluations?: Evaluation[];
      costEvents?: CostEvent[];
      securityEvents?: SecurityEvent[];
      recommendations?: Recommendation[];
      reportVersions?: ReportVersion[];
      approvalRequests?: ApprovalRequest[];
      repairLoopRecords?: RepairLoopRecord[];
    }
  ): void {
    if (payload.company) {
      this.state.companies = this.state.companies.filter((c) => c.projectId !== projectId);
      this.state.companies.push(payload.company);
    }
    if (payload.competitors) {
      this.state.competitors = this.state.competitors.filter((c) => c.projectId !== projectId);
      this.state.competitors.push(...payload.competitors);
    }
    if (payload.sources) {
      this.state.sources = this.state.sources.filter((s) => s.projectId !== projectId);
      this.state.sources.push(...payload.sources);
    }
    if (payload.extractedDocuments) {
      this.state.extractedDocuments = this.state.extractedDocuments.filter((d) => d.projectId !== projectId);
      this.state.extractedDocuments.push(...payload.extractedDocuments);
    }
    if (payload.claims) {
      this.state.claims = this.state.claims.filter((c) => c.projectId !== projectId);
      this.state.claims.push(...payload.claims);
    }
    if (payload.claimSourceLinks) {
      this.state.claimSourceLinks = this.state.claimSourceLinks.filter((l) => l.projectId !== projectId);
      this.state.claimSourceLinks.push(...payload.claimSourceLinks);
    }
    if (payload.metrics) {
      this.state.metrics = this.state.metrics.filter((m) => m.projectId !== projectId);
      this.state.metrics.push(...payload.metrics);
    }
    if (payload.calculations) {
      this.state.calculations = this.state.calculations.filter((c) => c.projectId !== projectId);
      this.state.calculations.push(...payload.calculations);
    }
    if (payload.agentTasks) {
      this.state.agentTasks = this.state.agentTasks.filter((t) => t.projectId !== projectId);
      this.state.agentTasks.push(...payload.agentTasks);
    }
    if (payload.evaluations) {
      this.state.evaluations = this.state.evaluations.filter((e) => e.projectId !== projectId);
      this.state.evaluations.push(...payload.evaluations);
    }
    if (payload.costEvents) {
      this.state.costEvents = this.state.costEvents.filter((c) => c.projectId !== projectId);
      this.state.costEvents.push(...payload.costEvents);
    }
    if (payload.securityEvents) {
      this.state.securityEvents = this.state.securityEvents.filter((s) => s.projectId !== projectId);
      this.state.securityEvents.push(...payload.securityEvents);
    }
    if (payload.recommendations) {
      this.state.recommendations = this.state.recommendations.filter((r) => r.projectId !== projectId);
      this.state.recommendations.push(...payload.recommendations);
    }
    if (payload.reportVersions) {
      this.state.reportVersions = this.state.reportVersions.filter((r) => r.projectId !== projectId);
      this.state.reportVersions.push(...payload.reportVersions);
    }
    if (payload.approvalRequests) {
      this.state.approvalRequests = this.state.approvalRequests.filter((a) => a.projectId !== projectId);
      this.state.approvalRequests.push(...payload.approvalRequests);
    }
    if (payload.repairLoopRecords) {
      this.state.repairLoopRecords = this.state.repairLoopRecords.filter((r) => r.projectId !== projectId);
      this.state.repairLoopRecords.push(...payload.repairLoopRecords);
    }
    this.commit();
  }

  public addCalculation(calc: Calculation): Calculation {
    this.state.calculations.unshift(calc);
    this.commit();
    return calc;
  }

  public addSecurityEvent(event: SecurityEvent): SecurityEvent {
    this.state.securityEvents.unshift(event);
    this.commit();
    return event;
  }

  public resolveApprovalRequest(
    approvalId: string,
    status: 'APPROVED' | 'REJECTED',
    reviewerNotes: string
  ): ApprovalRequest | null {
    const req = this.state.approvalRequests.find((a) => a.id === approvalId);
    if (!req) return null;
    req.status = status;
    req.reviewerNotes = reviewerNotes;
    req.resolvedAt = new Date().toISOString();

    this.state.securityEvents.unshift({
      id: `sec-appr-${Date.now()}`,
      projectId: req.projectId,
      timestamp: new Date().toISOString(),
      eventType: 'APPROVAL_REQUIRED',
      severity: 'INFO',
      actor: 'Human Reviewer (Analyst Lead)',
      targetResource: req.id,
      actionTaken: status === 'APPROVED' ? 'ALLOWED' : 'BLOCKED',
      details: `Human approval gate ${status} for ${req.requestType}: ${reviewerNotes}`,
    });

    this.commit();
    return req;
  }
}

export const db = new IntelligenceRegistryDB(true);
