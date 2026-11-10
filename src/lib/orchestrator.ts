/**
 * Specialist Agent Architecture & Dependency-Aware Orchestration Graph — Sections 4, 5, 10
 * Defines the 20 logically independent specialist roles, their DAG dependencies,
 * allowed tools, budgets, timeouts, and the bounded self-correction loop.
 */

import { AgentGroup, AgentTask } from '../types/intelligence';
import { ModelIdentifier } from './costEngine';

export interface SpecialistAgentDefinition {
  agentNumber: number;
  agentName: string;
  group: AgentGroup;
  objective: string;
  dependencies: number[];
  allowedTools: string[];
  defaultModel: ModelIdentifier;
  budgetLimitUsd: number;
  timeoutMs: number;
  maxRetries: number;
  acceptanceCriteria: string[];
}

export const SPECIALIST_AGENTS_CATALOG: SpecialistAgentDefinition[] = [
  // A. Research and extraction agents
  {
    agentNumber: 1,
    agentName: 'Company Profile Researcher',
    group: 'A_RESEARCH_EXTRACTION',
    objective: 'Extract company identity, products, services, customers, geography, ownership, pricing, and value propositions; distinguish official claims from independently verified facts.',
    dependencies: [2, 20],
    allowedTools: ['read_extracted_docs', 'register_claim', 'classify_fact_vs_claim'],
    defaultModel: 'gemini-3.1-flash-lite',
    budgetLimitUsd: 0.15,
    timeoutMs: 15000,
    maxRetries: 3,
    acceptanceCriteria: ['Company profile populated', 'Official claims separated from independent facts'],
  },
  {
    agentNumber: 2,
    agentName: 'Website Extraction Specialist',
    group: 'A_RESEARCH_EXTRACTION',
    objective: 'Discover relevant public pages, extract clean text, structured metadata, tables, canonical URLs, and timestamps while respecting SSRF controls, robots directives, and rate limits.',
    dependencies: [20],
    allowedTools: ['validate_public_url', 'fetch_public_page', 'sanitize_untrusted_html', 'extract_tables'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 12000,
    maxRetries: 2,
    acceptanceCriteria: ['Canonical URLs validated', 'Untrusted text isolated from system prompts'],
  },
  {
    agentNumber: 3,
    agentName: 'Evidence Provenance Analyst',
    group: 'A_RESEARCH_EXTRACTION',
    objective: 'Maintain claim-to-source relationships; detect missing citations, weak evidence, duplicate claims, and unsupported conclusions.',
    dependencies: [1, 5, 7],
    allowedTools: ['link_claim_to_source', 'deduplicate_claims', 'flag_missing_citation'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 8000,
    maxRetries: 2,
    acceptanceCriteria: ['100% of claims linked to source IDs or labelled as hypothesis'],
  },
  {
    agentNumber: 4,
    agentName: 'Source Verification Auditor',
    group: 'A_RESEARCH_EXTRACTION',
    objective: 'Reopen available sources and check whether cited material actually supports each material claim; flag inaccessible, outdated, ambiguous, or contradictory sources.',
    dependencies: [3],
    allowedTools: ['verify_passage_overlap', 'check_source_freshness', 'flag_contradiction'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 8000,
    maxRetries: 2,
    acceptanceCriteria: ['Every citation checked for passage relevance, not merely URL syntax'],
  },

  // B. Market and competition agents
  {
    agentNumber: 5,
    agentName: 'Market Research Analyst',
    group: 'B_MARKET_COMPETITION',
    objective: 'Define the relevant market by geography, customer segment, product category, and time period; investigate demand, growth, regulation, adoption, and trends.',
    dependencies: [2, 20],
    allowedTools: ['read_extracted_docs', 'register_claim', 'define_market_boundary'],
    defaultModel: 'gemini-3.8-flash',
    budgetLimitUsd: 0.25,
    timeoutMs: 18000,
    maxRetries: 3,
    acceptanceCriteria: ['Market boundary explicitly scoped by geography, segment, and period'],
  },
  {
    agentNumber: 6,
    agentName: 'Market Sizing Analyst',
    group: 'B_MARKET_COMPETITION',
    objective: 'Calculate TAM, SAM, and SOM using documented bottom-up or top-down methodologies via the deterministic calculation engine; prevent misrepresenting total market revenue as company SOM.',
    dependencies: [5],
    allowedTools: ['invoke_calculation_engine', 'register_metric'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.10,
    timeoutMs: 10000,
    maxRetries: 2,
    acceptanceCriteria: ['TAM >= SAM >= SOM', 'Explicit customer population and ACV assumptions recorded'],
  },
  {
    agentNumber: 7,
    agentName: 'Competitor Discovery Analyst',
    group: 'B_MARKET_COMPETITION',
    objective: 'Identify direct competitors, indirect competitors, substitutes, incumbents, and emerging challengers; document inclusion criteria and potential omissions.',
    dependencies: [2, 5],
    allowedTools: ['read_extracted_docs', 'register_competitor', 'register_claim'],
    defaultModel: 'gemini-3.1-flash-lite',
    budgetLimitUsd: 0.20,
    timeoutMs: 15000,
    maxRetries: 3,
    acceptanceCriteria: ['Competitors classified by type', 'Inclusion criteria and omission risks documented'],
  },
  {
    agentNumber: 8,
    agentName: 'Competitive Benchmarking Analyst',
    group: 'B_MARKET_COMPETITION',
    objective: 'Compare products, pricing, positioning, distribution, customer segments, capabilities, and defensibility using comparable periods, units, and geographies.',
    dependencies: [1, 7],
    allowedTools: ['compare_competitor_matrix', 'invoke_calculation_engine', 'register_claim'],
    defaultModel: 'gemini-3.8-flash',
    budgetLimitUsd: 0.25,
    timeoutMs: 18000,
    maxRetries: 3,
    acceptanceCriteria: ['Normalized feature & pricing comparison', 'Market share checked for scope compatibility'],
  },
  {
    agentNumber: 9,
    agentName: 'Industry Structure Analyst',
    group: 'B_MARKET_COMPETITION',
    objective: 'Evaluate competitive rivalry, supplier power, buyer power, substitutes, barriers to entry (Five Forces), and relevant PESTLE factors.',
    dependencies: [5, 7],
    allowedTools: ['evaluate_five_forces', 'evaluate_pestle', 'register_claim'],
    defaultModel: 'gemini-3.1-flash-lite',
    budgetLimitUsd: 0.15,
    timeoutMs: 15000,
    maxRetries: 2,
    acceptanceCriteria: ['Five forces rated with evidence rationale', 'PESTLE factors mapped to strategic impact'],
  },

  // C. Business and financial agents
  {
    agentNumber: 10,
    agentName: 'Product Strategy Analyst',
    group: 'C_BUSINESS_FINANCIAL',
    objective: 'Identify customer problems, product gaps, differentiation, adoption barriers, and potential product opportunities.',
    dependencies: [1, 8],
    allowedTools: ['analyze_product_portfolio', 'register_claim'],
    defaultModel: 'gemini-3.8-flash',
    budgetLimitUsd: 0.20,
    timeoutMs: 15000,
    maxRetries: 2,
    acceptanceCriteria: ['Product portfolio mapped to verification status and differentiation'],
  },
  {
    agentNumber: 11,
    agentName: 'Business Model Analyst',
    group: 'C_BUSINESS_FINANCIAL',
    objective: 'Analyse monetisation, customer acquisition channels, pricing, distribution, recurring revenue, and scalability where evidence supports conclusions.',
    dependencies: [1, 8],
    allowedTools: ['analyze_monetisation', 'register_claim'],
    defaultModel: 'gemini-3.1-flash-lite',
    budgetLimitUsd: 0.15,
    timeoutMs: 15000,
    maxRetries: 2,
    acceptanceCriteria: ['Monetisation and GTM motion documented with confidence labels'],
  },
  {
    agentNumber: 12,
    agentName: 'Financial Analyst',
    group: 'C_BUSINESS_FINANCIAL',
    objective: 'Analyse available financial statements, historical trends, margins, liquidity, leverage, and cash flows; distinguish audited values, company-reported values, estimates, and hypotheses.',
    dependencies: [1, 4],
    allowedTools: ['invoke_calculation_engine', 'register_metric', 'register_claim'],
    defaultModel: 'gemini-3.8-flash',
    budgetLimitUsd: 0.25,
    timeoutMs: 18000,
    maxRetries: 3,
    acceptanceCriteria: ['Every financial metric tagged as AUDITED, COMPANY_REPORTED, ESTIMATE, or HYPOTHESIS'],
  },
  {
    agentNumber: 13,
    agentName: 'Unit Economics Analyst',
    group: 'C_BUSINESS_FINANCIAL',
    objective: 'Calculate contribution margin, CAC, LTV, payback period, and break-even point via the deterministic calculation engine only when required inputs are available; never invent missing inputs.',
    dependencies: [11, 12],
    allowedTools: ['invoke_calculation_engine'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 8000,
    maxRetries: 2,
    acceptanceCriteria: ['Deterministic execution of CM, Break-Even, and LTV/CAC formulas'],
  },
  {
    agentNumber: 14,
    agentName: 'Scenario and Sensitivity Analyst',
    group: 'C_BUSINESS_FINANCIAL',
    objective: 'Model downside, base, and upside cases using documented assumptions; test variable sensitivity without presenting conditional scenarios as unconditional forecasts.',
    dependencies: [12, 13],
    allowedTools: ['invoke_calculation_engine'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 8000,
    maxRetries: 2,
    acceptanceCriteria: ['Downside, Base, and Upside scenarios + 5x5 sensitivity grid computed deterministically'],
  },

  // D. Synthesis and strategic decision agents
  {
    agentNumber: 15,
    agentName: 'SWOT Analyst',
    group: 'D_SYNTHESIS_STRATEGY',
    objective: 'Classify evidence-backed internal strengths and weaknesses and external opportunities and threats; reject unsupported or misclassified findings.',
    dependencies: [4, 8, 9, 10, 12],
    allowedTools: ['classify_swot', 'verify_claim_links'],
    defaultModel: 'gemini-3.8-flash',
    budgetLimitUsd: 0.25,
    timeoutMs: 18000,
    maxRetries: 3,
    acceptanceCriteria: ['All 4 SWOT quadrants populated with source-linked claims'],
  },
  {
    agentNumber: 16,
    agentName: 'Strategic Recommendation Analyst',
    group: 'D_SYNTHESIS_STRATEGY',
    objective: 'Convert findings into specific, prioritised strategic initiatives connected to evidence, expected value, feasibility, risks, and validation metrics.',
    dependencies: [13, 14, 15],
    allowedTools: ['generate_recommendations', 'link_claim_to_recommendation'],
    defaultModel: 'gemini-3.8-flash',
    budgetLimitUsd: 0.25,
    timeoutMs: 18000,
    maxRetries: 3,
    acceptanceCriteria: ['Prioritised initiatives linked to claim IDs and measurable KPIs'],
  },
  {
    agentNumber: 17,
    agentName: 'Executive Synthesis Agent',
    group: 'D_SYNTHESIS_STRATEGY',
    objective: 'Create an executive summary and integrated narrative; resolve contradictions transparently rather than hiding disagreements.',
    dependencies: [15, 16],
    allowedTools: ['compile_report_version', 'document_contradictions'],
    defaultModel: 'gemini-3.8-flash',
    budgetLimitUsd: 0.30,
    timeoutMs: 20000,
    maxRetries: 3,
    acceptanceCriteria: ['Executive narrative synthesized', 'Conflicting sources transparently documented'],
  },

  // E. Quality, cost, and security agents
  {
    agentNumber: 18,
    agentName: 'Independent Quality Evaluator',
    group: 'E_QUALITY_COST_SECURITY',
    objective: 'Independently assess claim accuracy, citation support, reasoning, coverage, calculation integrity, and recommendation quality; trigger bounded repair loop if checks fail.',
    dependencies: [17],
    allowedTools: ['run_quality_evaluation', 'trigger_bounded_repair', 'set_release_decision'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 10000,
    maxRetries: 1,
    acceptanceCriteria: ['Independent audit completed', 'Release decision recorded'],
  },
  {
    agentNumber: 19,
    agentName: 'AI Cost and Routing Optimiser',
    group: 'E_QUALITY_COST_SECURITY',
    objective: 'Select suitable models and tools for each task; measure token usage, retries, latency, and billed cost; enforce budget caps.',
    dependencies: [18],
    allowedTools: ['audit_cost_ledger', 'optimize_model_routing'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 5000,
    maxRetries: 1,
    acceptanceCriteria: ['Complete cost ledger reconciled against project budget'],
  },
  {
    agentNumber: 20,
    agentName: 'Security and Governance Reviewer',
    group: 'E_QUALITY_COST_SECURITY',
    objective: 'Inspect tool permissions, data exposure, SSRF & prompt-injection risks, secret handling, access controls, and human approval gates.',
    dependencies: [],
    allowedTools: ['validate_public_url', 'scan_prompt_injection', 'enforce_tool_allowlist', 'enforce_approval_gate'],
    defaultModel: 'deterministic-engine',
    budgetLimitUsd: 0.05,
    timeoutMs: 5000,
    maxRetries: 1,
    acceptanceCriteria: ['Zero unmitigated SSRF, prompt-injection, or unauthorized tool calls'],
  },
];

/**
 * Topologically sorts the 20 specialist agents into parallel execution waves
 * so independent tasks run concurrently and downstream tasks wait for dependencies.
 */
export function buildExecutionWaves(agents: SpecialistAgentDefinition[] = SPECIALIST_AGENTS_CATALOG): number[][] {
  const completed = new Set<number>();
  const remaining = new Map<number, SpecialistAgentDefinition>(agents.map((a) => [a.agentNumber, a]));
  const waves: number[][] = [];

  let safetyCounter = 0;
  while (remaining.size > 0 && safetyCounter < 25) {
    safetyCounter++;
    const currentWave: number[] = [];

    for (const [num, agent] of remaining.entries()) {
      const depsSatisfied = agent.dependencies.every((dep) => completed.has(dep));
      if (depsSatisfied) {
        currentWave.push(num);
      }
    }

    if (currentWave.length === 0) {
      throw new Error('Circular dependency detected in Specialist Agent Execution Graph');
    }

    currentWave.sort((a, b) => a - b);
    waves.push(currentWave);

    for (const num of currentWave) {
      completed.add(num);
      remaining.delete(num);
    }
  }

  return waves;
}

export function initializeProjectAgentTasks(projectId: string): AgentTask[] {
  return SPECIALIST_AGENTS_CATALOG.map((def) => ({
    id: `task-${projectId}-agent-${def.agentNumber}`,
    projectId,
    agentNumber: def.agentNumber,
    agentName: def.agentName,
    group: def.group,
    objective: def.objective,
    dependencies: def.dependencies,
    allowedTools: def.allowedTools,
    assignedModel: def.defaultModel,
    status: 'PENDING',
    budgetLimitUsd: def.budgetLimitUsd,
    actualCostUsd: 0,
    timeoutMs: def.timeoutMs,
    retryCount: 0,
    maxRetries: def.maxRetries,
    startedAt: null,
    completedAt: null,
    latencyMs: 0,
    inputSummary: `Awaiting upstream dependencies: [${def.dependencies.length > 0 ? def.dependencies.map((d) => `Agent ${d}`).join(', ') : 'None (Root Node)'}]`,
    outputSummary: 'Not yet executed',
    acceptanceCriteria: def.acceptanceCriteria,
    schemaValidated: false,
  }));
}
