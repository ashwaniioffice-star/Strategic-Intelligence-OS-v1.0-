/**
 * Universal GitHub Repository, Finance & Strategy Markdown (.md) Parser,
 * C-Suite Big Calculator (CEO, CFO, COO, CPO) & 20-Agent Automation Engine
 *
 * Allows analyzing ANY GitHub repository URL or organization, reading/editing
 * a structured Finance & Strategy Markdown file (`FINANCE_AND_STRATEGY.md`),
 * dynamically recalculating CEO, CFO, COO, and CPO models and Business Strategy,
 * and dispatching directly to the 20-Agent Orchestration & Calculation Engine.
 */

import {
  computeExecutiveCSuiteCalculation,
  DEFAULT_CSUITE_INPUTS,
  ExecutiveCSuiteInputs,
  ExecutiveCSuiteResult,
} from './goAbstractIntelligence';
import { SPECIALIST_AGENTS_CATALOG } from './orchestrator';

export interface UniversalRepoProfile {
  id: string;
  targetRepoUrl: string;
  owner: string;
  repoName: string;
  companyOrProjectName: string;
  primaryLanguage: string;
  stars: number;
  forks: number;
  license: string;
  category: string;
  monetizationModel: string;
  strategicMoat: string;
  gtmMotion: string;
  architectureStack: string[];
  csuiteDefaultInputs: ExecutiveCSuiteInputs;
}

export interface BusinessStrategyPillar {
  pillarId: string;
  roleOwner: 'CEO' | 'CFO' | 'COO' | 'CPO';
  title: string;
  strategicObjective: string;
  keyMechanism: string;
  targetKpi: string;
  linkedAgents: string[];
}

export interface ParsedMarkdownSection {
  heading: string;
  bullets: string[];
  rawBody: string;
}

export interface UniversalRepoStrategyBundle {
  profile: UniversalRepoProfile;
  csuiteInputs: ExecutiveCSuiteInputs;
  csuiteResult: ExecutiveCSuiteResult;
  markdownContent: string;
  parsedSections: ParsedMarkdownSection[];
  businessStrategy: {
    executiveSummary: string;
    moatDefensibilityScore: number;
    monetizationTiers: {
      tierName: string;
      targetAudience: string;
      pricingMetric: string;
      keyCapabilities: string[];
    }[];
    strategicPillars: BusinessStrategyPillar[];
    riskRegister: {
      riskId: string;
      severity: 'HIGH' | 'MEDIUM' | 'LOW';
      riskTitle: string;
      mitigationStrategy: string;
    }[];
    connectedAgentDirectives: {
      agentNumber: number;
      agentName: string;
      wave: number;
      assignedStrategyTask: string;
      status: 'READY_AND_CONNECTED' | 'EXECUTED';
    }[];
  };
}

export const UNIVERSAL_REPO_PRESETS: UniversalRepoProfile[] = [
  {
    id: 'repo-preset-nextjs',
    targetRepoUrl: 'https://github.com/vercel/next.js',
    owner: 'vercel',
    repoName: 'next.js',
    companyOrProjectName: 'Vercel / Next.js Cloud & Edge Platform',
    primaryLanguage: 'TypeScript / Rust',
    stars: 130400,
    forks: 27800,
    license: 'MIT',
    category: 'Full-Stack Web Framework & Edge Cloud',
    monetizationModel: 'Open-Core Developer PLG + Enterprise Edge Compute & Managed Observability',
    strategicMoat: 'Open-Source Framework Standard, Rust Turbopack Build Engine & Global Edge Middleware',
    gtmMotion: 'Bottom-Up Git Push Deployments -> Team Preview Collaboration -> Enterprise SAML SSO & vCPU Commit Contracts',
    architectureStack: ['TypeScript', 'Rust (Turbopack)', 'React Server Components', 'Edge Runtime', 'Remote Build Cache'],
    csuiteDefaultInputs: {
      startingArrUsdM: 142.0,
      projectedArr3YrUsdM: 365.0,
      openSourceStarsPool: 130400,
      plgVisitorToTrialConversionPct: 4.8,
      enterpriseNetDollarRetentionPct: 134.0,
      enterpriseAcvUsd: 68000,
      valuationArrMultiple: 14.5,
      tamDesignOpsBillionUsd: 42.0,
      annualRevenueUsdM: 168.0,
      cloudGitStorageCogsUsdM: 21.4,
      aiAgentInferenceSpendUsdM: 3.2,
      fixedRAndDAndGAndAUsdM: 68.0,
      customerAcquisitionCostUsd: 34000,
      annualGrossLogoChurnPct: 5.5,
      activeEnterpriseOrgs: 2450,
      designersAndEngineersSeated: 112000,
      weeklyDesignCommits: 245000,
      cliLocalTransportSharePct: 82,
      automatedAgentCoveragePct: 94,
      hourlyBlendedEngDesignRateUsd: 125,
      monthlyActiveDesignBranches: 48000,
      averageLayersPerArtboardCommit: 380,
      sdkEndpointsAdoptedCount: 25,
      crdtConcurrentReviewersPerBranch: 16,
      rawBinarySketchFileSizeMb: 42.0,
      astDeltaCompressionPct: 96.8,
    },
  },
  {
    id: 'repo-preset-langchain',
    targetRepoUrl: 'https://github.com/langchain-ai/langchain',
    owner: 'langchain-ai',
    repoName: 'langchain',
    companyOrProjectName: 'LangChain / LangSmith Agentic Orchestration Platform',
    primaryLanguage: 'Python / TypeScript',
    stars: 104200,
    forks: 16900,
    license: 'MIT',
    category: 'Multi-Agent AI Orchestration & LLM Observability',
    monetizationModel: 'MIT Open-Source SDK + Commercial LangSmith Trace Ingestion & LangGraph Cloud Deployment',
    strategicMoat: '700+ Ecosystem Integrations, Stateful LangGraph Runtime & Enterprise Evaluation Traces',
    gtmMotion: 'OSS SDK Downloads -> LangSmith Free Developer Tier -> Enterprise VPC Self-Hosted LangGraph Contracts',
    architectureStack: ['Python', 'TypeScript', 'LangGraph State Machines', 'OpenTelemetry Tracing', 'Vector Indexing'],
    csuiteDefaultInputs: {
      startingArrUsdM: 38.0,
      projectedArr3YrUsdM: 148.0,
      openSourceStarsPool: 104200,
      plgVisitorToTrialConversionPct: 5.4,
      enterpriseNetDollarRetentionPct: 142.0,
      enterpriseAcvUsd: 75000,
      valuationArrMultiple: 16.0,
      tamDesignOpsBillionUsd: 64.0,
      annualRevenueUsdM: 52.0,
      cloudGitStorageCogsUsdM: 7.2,
      aiAgentInferenceSpendUsdM: 4.1,
      fixedRAndDAndGAndAUsdM: 22.0,
      customerAcquisitionCostUsd: 29000,
      annualGrossLogoChurnPct: 6.0,
      activeEnterpriseOrgs: 680,
      designersAndEngineersSeated: 62000,
      weeklyDesignCommits: 195000,
      cliLocalTransportSharePct: 75,
      automatedAgentCoveragePct: 96,
      hourlyBlendedEngDesignRateUsd: 135,
      monthlyActiveDesignBranches: 31000,
      averageLayersPerArtboardCommit: 290,
      sdkEndpointsAdoptedCount: 25,
      crdtConcurrentReviewersPerBranch: 12,
      rawBinarySketchFileSizeMb: 36.0,
      astDeltaCompressionPct: 95.4,
    },
  },
  {
    id: 'repo-preset-supabase',
    targetRepoUrl: 'https://github.com/supabase/supabase',
    owner: 'supabase',
    repoName: 'supabase',
    companyOrProjectName: 'Supabase Open-Source Postgres & AI Vector Platform',
    primaryLanguage: 'TypeScript / Go / SQL',
    stars: 79800,
    forks: 8200,
    license: 'Apache-2.0',
    category: 'Cloud Postgres Database, Auth, Edge Functions & pgvector',
    monetizationModel: 'Usage-Based Managed Postgres Compute + Pro/Team Tiers + Enterprise HIPAA/SOC2 Cloud',
    strategicMoat: '100% PostgreSQL Compatibility, Built-in Row-Level Security (RLS), GoTrue Auth & pgvector AI',
    gtmMotion: 'Instant 30-Second Postgres Provisioning -> Production Database Scaling -> Multi-Project Enterprise Org',
    architectureStack: ['PostgreSQL', 'Go (GoTrue Auth)', 'TypeScript', 'Elixir (Realtime WAL)', 'Rust (Supavisor Pooler)'],
    csuiteDefaultInputs: {
      startingArrUsdM: 56.0,
      projectedArr3YrUsdM: 175.0,
      openSourceStarsPool: 79800,
      plgVisitorToTrialConversionPct: 6.1,
      enterpriseNetDollarRetentionPct: 131.0,
      enterpriseAcvUsd: 52000,
      valuationArrMultiple: 13.5,
      tamDesignOpsBillionUsd: 55.0,
      annualRevenueUsdM: 72.0,
      cloudGitStorageCogsUsdM: 12.8,
      aiAgentInferenceSpendUsdM: 1.8,
      fixedRAndDAndGAndAUsdM: 31.0,
      customerAcquisitionCostUsd: 24500,
      annualGrossLogoChurnPct: 5.8,
      activeEnterpriseOrgs: 1340,
      designersAndEngineersSeated: 88000,
      weeklyDesignCommits: 210000,
      cliLocalTransportSharePct: 80,
      automatedAgentCoveragePct: 91,
      hourlyBlendedEngDesignRateUsd: 120,
      monthlyActiveDesignBranches: 29500,
      averageLayersPerArtboardCommit: 310,
      sdkEndpointsAdoptedCount: 24,
      crdtConcurrentReviewersPerBranch: 15,
      rawBinarySketchFileSizeMb: 54.0,
      astDeltaCompressionPct: 94.8,
    },
  },
  {
    id: 'repo-preset-stripe',
    targetRepoUrl: 'https://github.com/stripe/stripe-node',
    owner: 'stripe',
    repoName: 'stripe-node',
    companyOrProjectName: 'Stripe Financial Infrastructure & Programmable Billing SDK',
    primaryLanguage: 'TypeScript',
    stars: 4200,
    forks: 890,
    license: 'MIT',
    category: 'Programmable Financial Infrastructure, Revenue Recognition & FinOps',
    monetizationModel: 'Transaction Take-Rate (bps) + Usage-Based Metered Billing + Enterprise Revenue Suite',
    strategicMoat: 'Idempotent Global Payment Rails, Automated Tax/Compliance & Zero-Downtime API Versioning',
    gtmMotion: '7-Line SDK Integration -> Self-Serve Checkout & Subscriptions -> Global Enterprise Treasury',
    architectureStack: ['TypeScript', 'Idempotency Keys', 'Webhook HMAC Signing', 'Automated Retries', 'Metered Billing API'],
    csuiteDefaultInputs: {
      startingArrUsdM: 210.0,
      projectedArr3YrUsdM: 495.0,
      openSourceStarsPool: 42000,
      plgVisitorToTrialConversionPct: 5.2,
      enterpriseNetDollarRetentionPct: 138.0,
      enterpriseAcvUsd: 92000,
      valuationArrMultiple: 15.0,
      tamDesignOpsBillionUsd: 88.0,
      annualRevenueUsdM: 240.0,
      cloudGitStorageCogsUsdM: 28.0,
      aiAgentInferenceSpendUsdM: 2.6,
      fixedRAndDAndGAndAUsdM: 84.0,
      customerAcquisitionCostUsd: 41000,
      annualGrossLogoChurnPct: 4.2,
      activeEnterpriseOrgs: 3200,
      designersAndEngineersSeated: 145000,
      weeklyDesignCommits: 310000,
      cliLocalTransportSharePct: 85,
      automatedAgentCoveragePct: 95,
      hourlyBlendedEngDesignRateUsd: 130,
      monthlyActiveDesignBranches: 52000,
      averageLayersPerArtboardCommit: 340,
      sdkEndpointsAdoptedCount: 25,
      crdtConcurrentReviewersPerBranch: 18,
      rawBinarySketchFileSizeMb: 40.0,
      astDeltaCompressionPct: 97.2,
    },
  },
];

function deterministicHashInt(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Normalizes any GitHub URL or `owner/repo` string into a structured `UniversalRepoProfile`.
 * If it matches a preset, returns the preset; otherwise synthesizes a deterministic,
 * realistic profile tailored to that `owner/repo` so literally ANY GitHub repository works!
 */
export function buildProfileForAnyGitHubRepo(repoInput: string): UniversalRepoProfile {
  const cleaned = (repoInput || 'https://github.com/vercel/next.js')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\.git$/, '');

  // Check if matches a known preset
  const lower = cleaned.toLowerCase();
  const matchedPreset = UNIVERSAL_REPO_PRESETS.find(
    (p) =>
      p.targetRepoUrl.toLowerCase() === lower ||
      `${p.owner}/${p.repoName}`.toLowerCase() === lower ||
      p.repoName.toLowerCase() === lower
  );
  if (matchedPreset) {
    return matchedPreset;
  }

  // Extract owner and repoName from URL or slug
  let owner = 'enterprise-oss';
  let repoName = 'core-platform';
  const ghMatch = cleaned.match(/github\.com\/([^/]+)\/?([^/]*)/i);
  if (ghMatch) {
    owner = ghMatch[1] || 'enterprise-oss';
    repoName = ghMatch[2] || ghMatch[1] || 'core-platform';
  } else if (cleaned.includes('/')) {
    const parts = cleaned.split('/').filter(Boolean);
    owner = parts[0] || 'enterprise-oss';
    repoName = parts[1] || parts[0] || 'core-platform';
  } else if (cleaned.length > 0) {
    owner = cleaned;
    repoName = `${cleaned}-sdk`;
  }

  const canonicalUrl = `https://github.com/${owner}/${repoName}`;
  const seed = deterministicHashInt(canonicalUrl.toLowerCase());

  const languages = ['TypeScript / Go', 'Rust / TypeScript', 'Python / C++', 'Go / C', 'TypeScript / Node.js'];
  const primaryLanguage = languages[seed % languages.length];
  const stars = 8500 + (seed % 75000);
  const forks = Math.round(stars * (0.11 + ((seed % 7) * 0.015)));
  const startingArr = Number((24 + (seed % 95)).toFixed(1));
  const projectedArr = Number((startingArr * (2.2 + ((seed % 8) * 0.15))).toFixed(1));
  const acvUsd = 38000 + ((seed % 9) * 5000);
  const cacUsd = Math.round(acvUsd * 0.56);
  const revM = Number((startingArr * 1.18).toFixed(1));
  const cogsM = Number((revM * 0.13).toFixed(1));
  const fixedOpexM = Number((revM * 0.44).toFixed(1));

  const prettyOwner = owner.charAt(0).toUpperCase() + owner.slice(1);
  const prettyRepo = repoName.charAt(0).toUpperCase() + repoName.slice(1);

  return {
    id: `repo-custom-${owner}-${repoName}`.toLowerCase(),
    targetRepoUrl: canonicalUrl,
    owner,
    repoName,
    companyOrProjectName: `${prettyOwner} / ${prettyRepo} Enterprise Platform`,
    primaryLanguage,
    stars,
    forks,
    license: 'MIT / Enterprise Commercial Dual-License',
    category: 'Open-Core Developer Infrastructure & Automated Agent Systems',
    monetizationModel: `Open-Source (${repoName}) Community Funnel + Managed Enterprise Cloud & SAML Governance`,
    strategicMoat: `High-Velocity ${primaryLanguage} Architecture, SDK Extensibility & Deterministic Agent Automation`,
    gtmMotion: `Bottom-Up GitHub Adoption (${stars.toLocaleString()}★) -> Self-Serve Team Tier -> Enterprise Annual Commit`,
    architectureStack: [
      primaryLanguage.split(' / ')[0],
      'Universal SDK & CLI',
      'Deterministic AST/Delta Engine',
      'Zero-Trust SAML 2.0 SSO',
      '20-Agent Orchestration Graph',
    ],
    csuiteDefaultInputs: {
      ...DEFAULT_CSUITE_INPUTS,
      startingArrUsdM: startingArr,
      projectedArr3YrUsdM: projectedArr,
      openSourceStarsPool: stars,
      plgVisitorToTrialConversionPct: Number((3.8 + ((seed % 25) * 0.1)).toFixed(1)),
      enterpriseNetDollarRetentionPct: Number((122 + (seed % 22)).toFixed(1)),
      enterpriseAcvUsd: acvUsd,
      valuationArrMultiple: Number((10.5 + ((seed % 12) * 0.5)).toFixed(1)),
      tamDesignOpsBillionUsd: Number((22 + (seed % 45)).toFixed(1)),
      annualRevenueUsdM: revM,
      cloudGitStorageCogsUsdM: cogsM,
      aiAgentInferenceSpendUsdM: Number((revM * 0.022).toFixed(2)),
      fixedRAndDAndGAndAUsdM: fixedOpexM,
      customerAcquisitionCostUsd: cacUsd,
      annualGrossLogoChurnPct: Number((4.8 + ((seed % 15) * 0.2)).toFixed(1)),
      activeEnterpriseOrgs: Math.max(120, Math.round((revM * 1_000_000) / acvUsd)),
      designersAndEngineersSeated: Math.max(5000, Math.round(stars * 0.72)),
      weeklyDesignCommits: Math.max(25000, Math.round(stars * 1.85)),
      cliLocalTransportSharePct: 74 + (seed % 18),
      automatedAgentCoveragePct: 88 + (seed % 10),
      hourlyBlendedEngDesignRateUsd: 110 + ((seed % 6) * 5),
      monthlyActiveDesignBranches: Math.max(4000, Math.round(stars * 0.35)),
      averageLayersPerArtboardCommit: 260 + (seed % 220),
      sdkEndpointsAdoptedCount: 25,
      crdtConcurrentReviewersPerBranch: 10 + (seed % 10),
      rawBinarySketchFileSizeMb: 38.0 + (seed % 20),
      astDeltaCompressionPct: Number((94.5 + ((seed % 45) * 0.1)).toFixed(1)),
    },
  };
}

/**
 * Generates a structured `FINANCE_AND_STRATEGY.md` Markdown document for any repository profile
 * and C-Suite input configuration.
 */
export function generateFinanceAndStrategyMarkdown(
  profile: UniversalRepoProfile,
  customInputs?: Partial<ExecutiveCSuiteInputs>
): string {
  const inp: ExecutiveCSuiteInputs = {
    ...profile.csuiteDefaultInputs,
    ...(customInputs || {}),
  };
  const calc = computeExecutiveCSuiteCalculation(inp);

  return `---
target_repo_url: ${profile.targetRepoUrl}
company_or_project_name: ${profile.companyOrProjectName}
primary_language: ${profile.primaryLanguage}
github_stars: ${inp.openSourceStarsPool}
github_forks: ${profile.forks}
license: ${profile.license}
monetization_model: ${profile.monetizationModel}
strategic_moat: ${profile.strategicMoat}
gtm_motion: ${profile.gtmMotion}
starting_arr_m: ${inp.startingArrUsdM}
projected_arr_3yr_m: ${inp.projectedArr3YrUsdM}
plg_conversion_pct: ${inp.plgVisitorToTrialConversionPct}
enterprise_ndr_pct: ${inp.enterpriseNetDollarRetentionPct}
enterprise_acv_usd: ${inp.enterpriseAcvUsd}
valuation_multiple: ${inp.valuationArrMultiple}
tam_billion_usd: ${inp.tamDesignOpsBillionUsd}
annual_revenue_m: ${inp.annualRevenueUsdM}
cloud_infra_cogs_m: ${inp.cloudGitStorageCogsUsdM}
ai_agent_spend_m: ${inp.aiAgentInferenceSpendUsdM}
fixed_opex_m: ${inp.fixedRAndDAndGAndAUsdM}
cac_usd: ${inp.customerAcquisitionCostUsd}
annual_churn_pct: ${inp.annualGrossLogoChurnPct}
active_enterprise_orgs: ${inp.activeEnterpriseOrgs}
active_seats: ${inp.designersAndEngineersSeated}
weekly_commits: ${inp.weeklyDesignCommits}
local_cli_cache_share_pct: ${inp.cliLocalTransportSharePct}
automated_agent_coverage_pct: ${inp.automatedAgentCoveragePct}
hourly_blended_rate_usd: ${inp.hourlyBlendedEngDesignRateUsd}
monthly_active_branches: ${inp.monthlyActiveDesignBranches}
sdk_endpoints_adopted: ${inp.sdkEndpointsAdoptedCount}
crdt_reviewers_per_branch: ${inp.crdtConcurrentReviewersPerBranch}
delta_compression_pct: ${inp.astDeltaCompressionPct}
---

# Executive Finance & Business Strategy Blueprint (` + '`FINANCE_AND_STRATEGY.md`' + `)

This live Markdown specification governs **${profile.companyOrProjectName}** (\`${profile.targetRepoUrl}\`) and connects directly to the **C-Suite Big Calculator (CEO · CFO · COO · CPO)** and the **20-Agent Automated Intelligence Pipeline**.

---

## 1. Repository & Technical Architecture Assessment

- **Target GitHub Repository**: \`${profile.targetRepoUrl}\` (\`${profile.owner}/${profile.repoName}\`)
- **Primary Systems Stack**: ${profile.architectureStack.join(', ')}
- **Open-Source Community Funnel**: \`${inp.openSourceStarsPool.toLocaleString()}\` GitHub Stars & \`${profile.forks.toLocaleString()}\` Forks driving bottom-up developer adoption
- **Monetization Architecture**: ${profile.monetizationModel}

---

## 2. CEO Strategy: Valuation, PLG Funnel & Market Capture

- **Strategic Decision Gate**: \`${calc.ceo.strategicDecision}\` (Rule of 40 Score: \`${calc.ceo.ruleOf40Score}%\`)
- **3-Year ARR Compounding**: Scales from \`$${inp.startingArrUsdM}M\` to \`$${inp.projectedArr3YrUsdM}M\` (\`${calc.ceo.threeYearCagrPct}%\` 3-Year CAGR · \`${calc.ceo.totalArrMultiple}x\` ARR expansion)
- **Open-Source PLG Attribution**: Converts \`${calc.ceo.annualPlgQualifiedOrgs.toLocaleString()}\` qualified organizations/yr into \`$${calc.ceo.plgAttributedNewArrUsdM}M\` net-new ARR
- **Implied Enterprise Valuation**: \`$${calc.ceo.impliedEnterpriseValuationUsdB}B\` (\`$${calc.ceo.impliedEnterpriseValuationUsdM}M\` at \`${inp.valuationArrMultiple}x\` ARR multiple)

---

## 3. CFO Finance: Unit Economics, FinOps & Sensitivity Ledger

- **Gross & Contribution Margin**: \`${calc.cfo.grossMarginPct}%\` Gross Margin (\`$${calc.cfo.grossMarginUsdM}M\`) and \`${calc.cfo.contributionMarginPct}%\` Contribution Margin (\`$${calc.cfo.contributionMarginUsdM}M\`)
- **EBITDA Profitability**: \`$${calc.cfo.ebitdaUsdM}M\` Annual EBITDA (\`${calc.cfo.ebitdaMarginPct}%\` margin after \`$${inp.fixedRAndDAndGAndAUsdM}M\` Fixed R&D/G&A)
- **Enterprise Unit Economics**: LTV \`$${calc.cfo.ltvUsd.toLocaleString()}\` vs CAC \`$${inp.customerAcquisitionCostUsd.toLocaleString()}\` (\`${calc.cfo.ltvToCacRatio}x\` LTV:CAC · \`${calc.cfo.cacPaybackMonths} mo\` payback)
- **Break-Even Threshold**: \`${calc.cfo.breakEvenEnterpriseCustomers.toLocaleString()}\` Enterprise accounts required to cover fixed operating structure

---

## 4. COO Operations: 20-Agent Automation & SLA Velocity

- **Engineering & Design Productivity**: Reclaims \`${calc.coo.annualHoursSavedHandoff.toLocaleString()} hrs/yr\` (\`$${calc.coo.annualOperationalProductivitySavingsUsdM}M/yr\` value at \`$${inp.hourlyBlendedEngDesignRateUsd}/hr\`)
- **Hybrid Local/Cloud Execution Latency**: \`${calc.coo.weightedSdkLatencyMs}ms\` weighted SDK response time (\`${calc.coo.latencyReductionVsCloudOnlyPct}%\` faster than cloud-only REST)
- **20-Agent Automation Throughput**: \`${calc.coo.agentWaveThroughputEfficiencyPct}%\` pipeline efficiency with \`${calc.coo.slaCompliancePct}%\` enterprise SLA compliance

---

## 5. CPO Product: SDK Adoption, Delta Engine & Roadmap

- **Delta Compression Efficiency**: \`${inp.astDeltaCompressionPct}%\` artifact compression (\`${calc.cpo.compressedPackfileSizeMb} MB\` packfile vs \`${inp.rawBinarySketchFileSizeMb} MB\` raw · \`${calc.cpo.annualGitStorageSavedTb} TB/yr\` saved)
- **Conflict-Free Collaboration**: \`${calc.cpo.mergeConflictEliminationPct}%\` merge conflict elimination across \`${inp.crdtConcurrentReviewersPerBranch}\` concurrent branch reviewers
- **Product-Led Net Retention Lift**: \`+${calc.cpo.predictedProductNetRetentionLiftBps} bps\` NRR expansion driven by \`${inp.sdkEndpointsAdoptedCount}/25\` SDK endpoint adoption
`;
}

function parseNumberField(
  frontmatter: Record<string, string>,
  key: string,
  fallback: number
): number {
  const raw = frontmatter[key];
  if (raw === undefined || raw === null || raw.trim() === '') return fallback;
  const cleaned = Number(raw.replace(/[$,%\s,]/g, ''));
  return Number.isFinite(cleaned) && cleaned > 0 ? cleaned : fallback;
}

/**
 * Parses a `FINANCE_AND_STRATEGY.md` string (including YAML frontmatter and Markdown sections),
 * resolves the target GitHub repository profile, computes the CEO/CFO/COO/CPO Big Calculator
 * outputs, and synthesizes the connected Business Strategy & 20-Agent execution plan.
 */
export function parseFinanceAndStrategyMarkdown(
  markdownContent: string,
  overrideRepoUrl?: string
): UniversalRepoStrategyBundle {
  const rawMd = markdownContent || '';
  const frontmatter: Record<string, string> = {};

  const fmMatch = rawMd.match(/^---\s*\n([\s\S]*?)\n---/);
  if (fmMatch) {
    const lines = fmMatch[1].split('\n');
    for (const line of lines) {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0) {
        const k = line.slice(0, colonIdx).trim().toLowerCase();
        const v = line.slice(colonIdx + 1).trim();
        frontmatter[k] = v;
      }
    }
  }

  const repoUrlToUse =
    overrideRepoUrl?.trim() ||
    frontmatter['target_repo_url'] ||
    'https://github.com/vercel/next.js';

  const baseProfile = buildProfileForAnyGitHubRepo(repoUrlToUse);

  // If overrideRepoUrl is explicitly different from frontmatter's target_repo_url, use baseProfile's defaults
  const isRepoSwitched =
    Boolean(overrideRepoUrl) &&
    frontmatter['target_repo_url'] &&
    overrideRepoUrl!.trim().toLowerCase() !== frontmatter['target_repo_url'].trim().toLowerCase();

  const profile: UniversalRepoProfile = isRepoSwitched
    ? baseProfile
    : {
        ...baseProfile,
        targetRepoUrl: frontmatter['target_repo_url'] || baseProfile.targetRepoUrl,
        companyOrProjectName:
          frontmatter['company_or_project_name'] || baseProfile.companyOrProjectName,
        primaryLanguage: frontmatter['primary_language'] || baseProfile.primaryLanguage,
        stars: parseNumberField(frontmatter, 'github_stars', baseProfile.stars),
        forks: parseNumberField(frontmatter, 'github_forks', baseProfile.forks),
        license: frontmatter['license'] || baseProfile.license,
        monetizationModel: frontmatter['monetization_model'] || baseProfile.monetizationModel,
        strategicMoat: frontmatter['strategic_moat'] || baseProfile.strategicMoat,
        gtmMotion: frontmatter['gtm_motion'] || baseProfile.gtmMotion,
      };

  const defaults = profile.csuiteDefaultInputs;

  const csuiteInputs: ExecutiveCSuiteInputs = isRepoSwitched
    ? { ...defaults }
    : {
        startingArrUsdM: parseNumberField(frontmatter, 'starting_arr_m', defaults.startingArrUsdM),
        projectedArr3YrUsdM: parseNumberField(
          frontmatter,
          'projected_arr_3yr_m',
          defaults.projectedArr3YrUsdM
        ),
        openSourceStarsPool: parseNumberField(
          frontmatter,
          'github_stars',
          defaults.openSourceStarsPool
        ),
        plgVisitorToTrialConversionPct: parseNumberField(
          frontmatter,
          'plg_conversion_pct',
          defaults.plgVisitorToTrialConversionPct
        ),
        enterpriseNetDollarRetentionPct: parseNumberField(
          frontmatter,
          'enterprise_ndr_pct',
          defaults.enterpriseNetDollarRetentionPct
        ),
        enterpriseAcvUsd: parseNumberField(
          frontmatter,
          'enterprise_acv_usd',
          defaults.enterpriseAcvUsd
        ),
        valuationArrMultiple: parseNumberField(
          frontmatter,
          'valuation_multiple',
          defaults.valuationArrMultiple
        ),
        tamDesignOpsBillionUsd: parseNumberField(
          frontmatter,
          'tam_billion_usd',
          defaults.tamDesignOpsBillionUsd
        ),
        annualRevenueUsdM: parseNumberField(
          frontmatter,
          'annual_revenue_m',
          defaults.annualRevenueUsdM
        ),
        cloudGitStorageCogsUsdM: parseNumberField(
          frontmatter,
          'cloud_infra_cogs_m',
          defaults.cloudGitStorageCogsUsdM
        ),
        aiAgentInferenceSpendUsdM: parseNumberField(
          frontmatter,
          'ai_agent_spend_m',
          defaults.aiAgentInferenceSpendUsdM
        ),
        fixedRAndDAndGAndAUsdM: parseNumberField(
          frontmatter,
          'fixed_opex_m',
          defaults.fixedRAndDAndGAndAUsdM
        ),
        customerAcquisitionCostUsd: parseNumberField(
          frontmatter,
          'cac_usd',
          defaults.customerAcquisitionCostUsd
        ),
        annualGrossLogoChurnPct: parseNumberField(
          frontmatter,
          'annual_churn_pct',
          defaults.annualGrossLogoChurnPct
        ),
        activeEnterpriseOrgs: parseNumberField(
          frontmatter,
          'active_enterprise_orgs',
          defaults.activeEnterpriseOrgs
        ),
        designersAndEngineersSeated: parseNumberField(
          frontmatter,
          'active_seats',
          defaults.designersAndEngineersSeated
        ),
        weeklyDesignCommits: parseNumberField(
          frontmatter,
          'weekly_commits',
          defaults.weeklyDesignCommits
        ),
        cliLocalTransportSharePct: parseNumberField(
          frontmatter,
          'local_cli_cache_share_pct',
          defaults.cliLocalTransportSharePct
        ),
        automatedAgentCoveragePct: parseNumberField(
          frontmatter,
          'automated_agent_coverage_pct',
          defaults.automatedAgentCoveragePct
        ),
        hourlyBlendedEngDesignRateUsd: parseNumberField(
          frontmatter,
          'hourly_blended_rate_usd',
          defaults.hourlyBlendedEngDesignRateUsd
        ),
        monthlyActiveDesignBranches: parseNumberField(
          frontmatter,
          'monthly_active_branches',
          defaults.monthlyActiveDesignBranches
        ),
        averageLayersPerArtboardCommit: defaults.averageLayersPerArtboardCommit,
        sdkEndpointsAdoptedCount: parseNumberField(
          frontmatter,
          'sdk_endpoints_adopted',
          defaults.sdkEndpointsAdoptedCount
        ),
        crdtConcurrentReviewersPerBranch: parseNumberField(
          frontmatter,
          'crdt_reviewers_per_branch',
          defaults.crdtConcurrentReviewersPerBranch
        ),
        rawBinarySketchFileSizeMb: defaults.rawBinarySketchFileSizeMb,
        astDeltaCompressionPct: parseNumberField(
          frontmatter,
          'delta_compression_pct',
          defaults.astDeltaCompressionPct
        ),
      };

  const csuiteResult = computeExecutiveCSuiteCalculation(csuiteInputs);

  const effectiveMarkdown = isRepoSwitched
    ? generateFinanceAndStrategyMarkdown(profile, csuiteInputs)
    : rawMd.trim()
      ? rawMd
      : generateFinanceAndStrategyMarkdown(profile, csuiteInputs);

  // Parse markdown headings (## ...)
  const parsedSections: ParsedMarkdownSection[] = [];
  const bodyWithoutFm = effectiveMarkdown.replace(/^---\s*\n[\s\S]*?\n---\s*/, '');
  const sectionRegex = /^##\s+(.+)$/gm;
  const matches: { heading: string; index: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = sectionRegex.exec(bodyWithoutFm)) !== null) {
    matches.push({ heading: m[1].trim(), index: m.index });
  }
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : bodyWithoutFm.length;
    const block = bodyWithoutFm.slice(start, end);
    const lines = block.split('\n').slice(1);
    const bullets = lines
      .map((l) => l.trim())
      .filter((l) => l.startsWith('- ') || l.startsWith('* ') || /^\d+\.\s/.test(l))
      .map((l) => l.replace(/^([-*]|\d+\.)\s+/, '').trim());
    parsedSections.push({
      heading: matches[i].heading,
      bullets,
      rawBody: lines.join('\n').trim(),
    });
  }

  const moatScore = Math.min(
    99,
    Math.round(
      68 +
        Math.min(12, csuiteInputs.openSourceStarsPool / 12000) +
        Math.min(10, (csuiteInputs.enterpriseNetDollarRetentionPct - 100) * 0.3) +
        Math.min(9, csuiteResult.cfo.ltvToCacRatio * 0.35)
    )
  );

  const strategicPillars: BusinessStrategyPillar[] = [
    {
      pillarId: 'pillar-ceo',
      roleOwner: 'CEO',
      title: 'Open-Source Gravity to Enterprise Valuation Compounding',
      strategicObjective: `Convert ${csuiteInputs.openSourceStarsPool.toLocaleString()} GitHub stars on ${profile.owner}/${profile.repoName} into ${csuiteResult.ceo.annualPlgQualifiedOrgs.toLocaleString()} qualified enterprise trials/yr and scale ARR to $${csuiteInputs.projectedArr3YrUsdM}M (${csuiteResult.ceo.threeYearCagrPct}% CAGR).`,
      keyMechanism: profile.gtmMotion,
      targetKpi: `$${csuiteResult.ceo.impliedEnterpriseValuationUsdB}B Implied Valuation · Rule of 40: ${csuiteResult.ceo.ruleOf40Score}%`,
      linkedAgents: ['Agent 1: Lead Orchestrator', 'Agent 8: Market & TAM Analyst', 'Agent 12: Executive Strategy Synthesizer'],
    },
    {
      pillarId: 'pillar-cfo',
      roleOwner: 'CFO',
      title: 'Deterministic FinOps, Gross Margin Expansion & Downside Resilience',
      strategicObjective: `Sustain ${csuiteResult.cfo.grossMarginPct}% Gross Margin and ${csuiteResult.cfo.ebitdaMarginPct}% EBITDA margin while keeping CAC payback at ${csuiteResult.cfo.cacPaybackMonths} months (${csuiteResult.cfo.ltvToCacRatio}x LTV:CAC).`,
      keyMechanism: `Offload ${csuiteInputs.cliLocalTransportSharePct}% of heavy compute/diff workloads to local CLI & ${csuiteInputs.astDeltaCompressionPct}% delta caches, saving $${csuiteResult.cfo.gitDeltaStorageSavingsUsdM}M/yr in cloud COGS.`,
      targetKpi: `$${csuiteResult.cfo.ebitdaUsdM}M Annual EBITDA · Break-Even at ${csuiteResult.cfo.breakEvenEnterpriseCustomers.toLocaleString()} Orgs`,
      linkedAgents: ['Agent 7: Financial & Unit Economics Analyst', 'Agent 15: Deterministic Calculation Engine', 'Agent 16: Cost & FinOps Controller'],
    },
    {
      pillarId: 'pillar-coo',
      roleOwner: 'COO',
      title: '20-Agent Automated Operations & Zero-Trust Enterprise SLA',
      strategicObjective: `Automate ${csuiteInputs.automatedAgentCoveragePct}% of intelligence, compliance, and handoff workflows across ${csuiteInputs.activeEnterpriseOrgs.toLocaleString()} enterprise organizations (${csuiteInputs.designersAndEngineersSeated.toLocaleString()} active seats).`,
      keyMechanism: `6-Wave multi-agent execution graph paired with automated SAML 2.0/SCIM provisioning and ${csuiteResult.coo.weightedSdkLatencyMs}ms hybrid transport routing.`,
      targetKpi: `${csuiteResult.coo.annualHoursSavedHandoff.toLocaleString()} Hrs/Yr Saved ($${csuiteResult.coo.annualOperationalProductivitySavingsUsdM}M Value) · ${csuiteResult.coo.slaCompliancePct}% SLA`,
      linkedAgents: ['Agent 2: Scope & SSRF Guard', 'Agent 17: Security & Zero-Trust Auditor', 'Agent 18: Independent Quality Evaluator'],
    },
    {
      pillarId: 'pillar-cpo',
      roleOwner: 'CPO',
      title: 'Universal SDK Lock-In, Delta Engine & Conflict-Free Collaboration',
      strategicObjective: `Drive ${csuiteResult.cpo.sdkAdoptionCompletenessPct}% SDK adoption (${csuiteInputs.sdkEndpointsAdoptedCount}/25 endpoints) and ${csuiteResult.cpo.mergeConflictEliminationPct}% merge conflict reduction across ${csuiteInputs.monthlyActiveDesignBranches.toLocaleString()} monthly active branches.`,
      keyMechanism: profile.strategicMoat,
      targetKpi: `+${csuiteResult.cpo.predictedProductNetRetentionLiftBps} bps Product NRR Lift · ${csuiteResult.cpo.annualGitStorageSavedTb} TB/Yr Saved`,
      linkedAgents: ['Agent 6: Product & Technical Architecture Analyst', 'Agent 11: Red-Team Challenger', 'Agent 20: Knowledge Graph Manager'],
    },
  ];

  const connectedAgentDirectives = SPECIALIST_AGENTS_CATALOG.map((agent, idx) => ({
    agentNumber: agent.agentNumber,
    agentName: agent.agentName,
    wave: Math.min(6, Math.floor(idx / 4) + 1),
    assignedStrategyTask: `${agent.objective} — Applied to ${profile.owner}/${profile.repoName} & FINANCE_AND_STRATEGY.md (Target ARR: $${csuiteInputs.projectedArr3YrUsdM}M, GM: ${csuiteResult.cfo.grossMarginPct}%)`,
    status: 'READY_AND_CONNECTED' as const,
  }));

  return {
    profile,
    csuiteInputs,
    csuiteResult,
    markdownContent: effectiveMarkdown,
    parsedSections,
    businessStrategy: {
      executiveSummary: `${profile.companyOrProjectName} (${profile.targetRepoUrl}) leverages ${csuiteInputs.openSourceStarsPool.toLocaleString()} open-source stars and a ${profile.primaryLanguage} architecture to drive a ${csuiteResult.ceo.threeYearCagrPct}% 3-year ARR CAGR to $${csuiteInputs.projectedArr3YrUsdM}M, backed by ${csuiteResult.cfo.grossMarginPct}% gross margins and ${csuiteInputs.automatedAgentCoveragePct}% 20-agent operational automation.`,
      moatDefensibilityScore: moatScore,
      monetizationTiers: [
        {
          tierName: '1. Open-Source Community & Local CLI (`MIT / Apache-2.0`)',
          targetAudience: `Individual developers & contributors (${csuiteInputs.openSourceStarsPool.toLocaleString()}★ funnel)`,
          pricingMetric: '$0 / Free Forever (PLG Top-of-Funnel)',
          keyCapabilities: [
            `Full local ${profile.repoName} CLI & SDK access`,
            `${csuiteInputs.astDeltaCompressionPct}% local delta compression & branch diffing`,
            'Community plugins & open-source templates',
          ],
        },
        {
          tierName: '2. Pro & Scaling Engineering Teams',
          targetAudience: `High-velocity product & engineering teams (${csuiteResult.ceo.annualPlgQualifiedOrgs.toLocaleString()} PLG orgs/yr)`,
          pricingMetric: '$49 / seat / month + usage-based cloud sync',
          keyCapabilities: [
            `Shared cloud branches (${csuiteInputs.crdtConcurrentReviewersPerBranch} concurrent reviewers/branch)`,
            'Automated CI/CD preview deployments & webhook triggers',
            '20-Agent automated provenance & financial telemetry',
          ],
        },
        {
          tierName: '3. Enterprise Zero-Trust & Dedicated Cloud',
          targetAudience: `Global enterprises (${csuiteInputs.activeEnterpriseOrgs.toLocaleString()} active orgs · $${csuiteInputs.enterpriseAcvUsd.toLocaleString()} ACV)`,
          pricingMetric: `$${csuiteInputs.enterpriseAcvUsd.toLocaleString()} Annual Contract Value (${csuiteInputs.enterpriseNetDollarRetentionPct}% NDR)`,
          keyCapabilities: [
            'SAML 2.0 / XMLDSig Single Sign-On & SCIM automated provisioning',
            `Guaranteed ${csuiteResult.coo.slaCompliancePct}% uptime SLA & dedicated VPC/on-prem runner`,
            'Full 7-CSV + 15-Section Executive PDF audit & governance gates',
          ],
        },
      ],
      strategicPillars,
      riskRegister: [
        {
          riskId: 'RISK-01',
          severity: csuiteInputs.annualGrossLogoChurnPct > 8 ? 'HIGH' : 'LOW',
          riskTitle: 'Open-Source Free-Rider vs. Enterprise Conversion Friction',
          mitigationStrategy: `Gate multi-user CRDT branch reviews, SAML 2.0 SSO, and 20-agent compliance auditing in the Enterprise tier to sustain ${csuiteInputs.plgVisitorToTrialConversionPct}% PLG conversion.`,
        },
        {
          riskId: 'RISK-02',
          severity: csuiteResult.cfo.grossMarginPct < 75 ? 'HIGH' : 'MEDIUM',
          riskTitle: 'Cloud Storage & AI Token Burn Inflation',
          mitigationStrategy: `Maintain ${csuiteInputs.cliLocalTransportSharePct}% local CLI transport offload and ${csuiteInputs.astDeltaCompressionPct}% delta compression ($${csuiteResult.cfo.gitDeltaStorageSavingsUsdM}M/yr COGS saved) plus hard $5.00/project AI token guardrails.`,
        },
        {
          riskId: 'RISK-03',
          severity: 'LOW',
          riskTitle: 'Enterprise Security & Supply-Chain Compliance',
          mitigationStrategy: 'Enforce strict SSRF public-URL validation, HMAC-SHA256 webhook verification, and Agent 18 independent quality evaluation gates.',
        },
      ],
      connectedAgentDirectives,
    },
  };
}

// ============================================================================
// PERSISTENT C-SUITE CALCULATOR STATE & STRATEGY ENGINE FEEDBACK LOOP
// ============================================================================

export interface PersistedCSuiteStateRecord {
  projectId: string;
  targetUrl: string;
  companyOrProjectName: string;
  csuiteInputs: ExecutiveCSuiteInputs;
  csuiteResult: ExecutiveCSuiteResult;
  updatedAt: string;
  revisionNumber: number;
}

export const CSUITE_STORAGE_KEY_PREFIX = 'sios_csuite_persisted_state_v1_';

const memoryCSuiteStore = new Map<string, string>();

function readStorageItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // Fallback to memory store
  }
  return memoryCSuiteStore.get(key) ?? null;
}

function writeStorageItem(key: string, value: string): void {
  memoryCSuiteStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function removeStorageItem(key: string): void {
  memoryCSuiteStore.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getCSuiteStorageKey(projectId: string): string {
  return `${CSUITE_STORAGE_KEY_PREFIX}${projectId || 'proj-demo-goabstract'}`;
}

export function savePersistedCSuiteState(params: {
  projectId: string;
  csuiteInputs: ExecutiveCSuiteInputs;
  targetUrl?: string;
  companyOrProjectName?: string;
}): PersistedCSuiteStateRecord {
  const key = getCSuiteStorageKey(params.projectId);
  let prevRevision = 0;
  const existingRaw = readStorageItem(key);
  if (existingRaw) {
    try {
      const parsed = JSON.parse(existingRaw);
      if (typeof parsed?.revisionNumber === 'number') {
        prevRevision = parsed.revisionNumber;
      }
    } catch {
      prevRevision = 0;
    }
  }

  const csuiteResult = computeExecutiveCSuiteCalculation(params.csuiteInputs);
  const record: PersistedCSuiteStateRecord = {
    projectId: params.projectId || 'proj-demo-goabstract',
    targetUrl: params.targetUrl || 'https://vercel.com/enterprise',
    companyOrProjectName:
      params.companyOrProjectName || 'Enterprise Cloud & Multi-Agent Strategy Platform',
    csuiteInputs: { ...params.csuiteInputs },
    csuiteResult,
    updatedAt: new Date().toISOString(),
    revisionNumber: prevRevision + 1,
  };

  writeStorageItem(key, JSON.stringify(record));
  return record;
}

export function loadPersistedCSuiteState(
  projectId: string,
  fallbackInputs: ExecutiveCSuiteInputs = DEFAULT_CSUITE_INPUTS
): {
  record: PersistedCSuiteStateRecord;
  isPersisted: boolean;
} {
  const key = getCSuiteStorageKey(projectId);
  const raw = readStorageItem(key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as PersistedCSuiteStateRecord;
      if (parsed && parsed.csuiteInputs && typeof parsed.csuiteInputs.startingArrUsdM === 'number') {
        const mergedInputs: ExecutiveCSuiteInputs = {
          ...fallbackInputs,
          ...parsed.csuiteInputs,
        };
        return {
          record: {
            ...parsed,
            csuiteInputs: mergedInputs,
            csuiteResult: computeExecutiveCSuiteCalculation(mergedInputs),
          },
          isPersisted: true,
        };
      }
    } catch {
      // Fallback below
    }
  }

  const fallbackResult = computeExecutiveCSuiteCalculation(fallbackInputs);
  return {
    record: {
      projectId: projectId || 'proj-demo-goabstract',
      targetUrl: 'https://vercel.com/enterprise',
      companyOrProjectName: 'Enterprise Cloud & Multi-Agent Strategy Platform',
      csuiteInputs: { ...fallbackInputs },
      csuiteResult: fallbackResult,
      updatedAt: new Date().toISOString(),
      revisionNumber: 1,
    },
    isPersisted: false,
  };
}

export function clearPersistedCSuiteState(projectId: string): void {
  removeStorageItem(getCSuiteStorageKey(projectId));
}

// ============================================================================
// HISTORICAL VS. CURRENT STRATEGY COMPARISON & RESOURCE ALLOCATION ENGINE
// ============================================================================

export interface ResourceAllocationComparisonItem {
  categoryId:
    | 'RD_ENGINEERING'
    | 'CLOUD_AI_AGENT_INFRA'
    | 'ENTERPRISE_GTM_SALES'
    | 'SECURITY_GOVERNANCE_OPS';
  categoryLabel: string;
  roleOwner: 'CEO' | 'CFO' | 'COO' | 'CPO';
  historicalSharePct: number;
  currentSharePct: number;
  shareDeltaPct: number;
  historicalBudgetUsdM: number;
  currentBudgetUsdM: number;
  budgetDeltaUsdM: number;
  headcountDeltaFte: number;
  strategicRationale: string;
}

export interface StrategicPlanSnapshot {
  snapshotId: string;
  projectId: string;
  versionLabel: string;
  recordedAt: string;
  isHistoricalBaseline: boolean;
  planTitle: string;
  executiveSummary: string;
  csuiteInputs: ExecutiveCSuiteInputs;
  roiMetrics: {
    netStrategicRoiPct: number;
    expectedAnnualValueUsdM: number;
    paybackPeriodMonths: number;
    threeYearArrCagrPct: number;
    impliedValuationUsdB: number;
    ltvToCacRatio: number;
    grossMarginPct: number;
    ebitdaMarginPct: number;
    operationalSavingsUsdM: number;
    nrrExpansionLiftBps: number;
  };
  resourceAllocation: {
    totalCapitalBudgetUsdM: number;
    rdEngineeringPct: number;
    cloudAiInfraPct: number;
    gtmSalesPct: number;
    securityGovernancePct: number;
    rdEngineeringUsdM: number;
    cloudAiInfraUsdM: number;
    gtmSalesUsdM: number;
    securityGovernanceUsdM: number;
    allocatedEngineeringFte: number;
  };
  prioritizedInitiatives: {
    id: string;
    priority: number;
    title: string;
    roleOwner: 'CEO' | 'CFO' | 'COO' | 'CPO';
    expectedRoiPct: number;
    expectedAnnualValueUsdM: number;
    allocatedBudgetUsdM: number;
    timeHorizon: string;
    kpiTarget: string;
  }[];
}

export interface StrategicPlanComparisonResult {
  projectId: string;
  historicalPlan: StrategicPlanSnapshot;
  currentPlan: StrategicPlanSnapshot;
  deltas: {
    netRoiDeltaPct: number;
    expectedAnnualValueDeltaUsdM: number;
    paybackPeriodDeltaMonths: number;
    threeYearCagrDeltaPct: number;
    valuationDeltaUsdB: number;
    ltvToCacDelta: number;
    grossMarginDeltaPct: number;
    ebitdaMarginDeltaPct: number;
    operationalSavingsDeltaUsdM: number;
    nrrLiftDeltaBps: number;
    totalCapitalBudgetDeltaUsdM: number;
  };
  resourceAllocationDiffs: ResourceAllocationComparisonItem[];
  executiveShiftSynthesis: string[];
}

export function computeStrategicPlanSnapshotFromCSuite(params: {
  snapshotId: string;
  projectId: string;
  versionLabel: string;
  recordedAt: string;
  isHistoricalBaseline: boolean;
  planTitle: string;
  csuiteInputs: ExecutiveCSuiteInputs;
  calculations?: any[];
}): StrategicPlanSnapshot {
  const inp = params.csuiteInputs;
  const calc = computeExecutiveCSuiteCalculation(inp);

  // If project calculations were fed by the C-Suite Strategy Engine, incorporate their latest verified outputs
  let threeYearArrCagrPct = calc.ceo.threeYearCagrPct;
  let ltvToCacRatio = calc.cfo.ltvToCacRatio;
  if (Array.isArray(params.calculations) && params.calculations.length > 0) {
    const latestCagr = params.calculations.find((c) => c.formulaId === 'CAGR');
    if (latestCagr && typeof latestCagr.outputValue === 'number' && !params.isHistoricalBaseline) {
      threeYearArrCagrPct = Number(latestCagr.outputValue.toFixed(2));
    }
    const latestUe = params.calculations.find((c) => c.formulaId === 'UNIT_ECONOMICS');
    if (latestUe && typeof latestUe.outputValue === 'number' && !params.isHistoricalBaseline) {
      ltvToCacRatio = Number(latestUe.outputValue.toFixed(2));
    }
  }

  const totalCapitalBudgetUsdM = Number(
    (
      inp.fixedRAndDAndGAndAUsdM +
      inp.cloudGitStorageCogsUsdM +
      inp.aiAgentInferenceSpendUsdM
    ).toFixed(2)
  );

  // Resource allocation shares driven by C-Suite inputs
  const rawCloudAiUsdM = inp.cloudGitStorageCogsUsdM + inp.aiAgentInferenceSpendUsdM;
  const rawRdUsdM = Number(
    (
      inp.fixedRAndDAndGAndAUsdM *
      (0.42 + (inp.sdkEndpointsAdoptedCount / 25) * 0.08 + (inp.astDeltaCompressionPct - 90) * 0.004)
    ).toFixed(2)
  );
  const rawSecurityOpsUsdM = Number(
    (
      inp.fixedRAndDAndGAndAUsdM *
      (0.14 + (inp.automatedAgentCoveragePct / 100) * 0.08)
    ).toFixed(2)
  );
  const rawGtmUsdM = Math.max(
    4.0,
    Number((totalCapitalBudgetUsdM - rawCloudAiUsdM - rawRdUsdM - rawSecurityOpsUsdM).toFixed(2))
  );

  const sumBudget = rawRdUsdM + rawCloudAiUsdM + rawGtmUsdM + rawSecurityOpsUsdM;
  const rdEngineeringPct = Number(((rawRdUsdM / sumBudget) * 100).toFixed(1));
  const cloudAiInfraPct = Number(((rawCloudAiUsdM / sumBudget) * 100).toFixed(1));
  const gtmSalesPct = Number(((rawGtmUsdM / sumBudget) * 100).toFixed(1));
  const securityGovernancePct = Number(
    Math.max(5, 100 - rdEngineeringPct - cloudAiInfraPct - gtmSalesPct).toFixed(1)
  );

  // Expected annual strategic value = EBITDA + PLG New ARR + Operational Productivity Savings + Delta Storage Savings
  const expectedAnnualValueUsdM = Number(
    (
      Math.max(8, calc.cfo.ebitdaUsdM) +
      calc.ceo.plgAttributedNewArrUsdM +
      calc.coo.annualOperationalProductivitySavingsUsdM +
      calc.cfo.gitDeltaStorageSavingsUsdM
    ).toFixed(2)
  );

  const netStrategicRoiPct = Number(
    (((expectedAnnualValueUsdM - totalCapitalBudgetUsdM * 0.45) / Math.max(10, totalCapitalBudgetUsdM)) * 100).toFixed(1)
  );

  const allocatedEngineeringFte = Math.round(
    (rawRdUsdM * 1_000_000) / Math.max(140000, inp.hourlyBlendedEngDesignRateUsd * 1750)
  );

  const prioritizedInitiatives = [
    {
      id: `${params.snapshotId}-init-ceo`,
      priority: 1,
      title: 'CEO: PLG Funnel & Enterprise Multi-Year Expansion',
      roleOwner: 'CEO' as const,
      expectedRoiPct: Number((netStrategicRoiPct * 1.18).toFixed(1)),
      expectedAnnualValueUsdM: Number(
        (calc.ceo.plgAttributedNewArrUsdM + (inp.projectedArr3YrUsdM - inp.startingArrUsdM) * 0.22).toFixed(2)
      ),
      allocatedBudgetUsdM: Number(rawGtmUsdM.toFixed(2)),
      timeHorizon: '0–12 Months',
      kpiTarget: `${threeYearArrCagrPct}% 3-Yr CAGR · $${calc.ceo.impliedEnterpriseValuationUsdB}B Valuation`,
    },
    {
      id: `${params.snapshotId}-init-cfo`,
      priority: 2,
      title: 'CFO: FinOps Local CLI Offload & Gross Margin Optimization',
      roleOwner: 'CFO' as const,
      expectedRoiPct: Number((netStrategicRoiPct * 1.26).toFixed(1)),
      expectedAnnualValueUsdM: Number(
        (calc.cfo.ebitdaUsdM * 0.45 + calc.cfo.gitDeltaStorageSavingsUsdM).toFixed(2)
      ),
      allocatedBudgetUsdM: Number(rawCloudAiUsdM.toFixed(2)),
      timeHorizon: '0–6 Months',
      kpiTarget: `${calc.cfo.grossMarginPct}% Gross Margin · ${ltvToCacRatio}x LTV:CAC`,
    },
    {
      id: `${params.snapshotId}-init-coo`,
      priority: 3,
      title: 'COO: 20-Agent Automated Governance & Zero-Trust SLA',
      roleOwner: 'COO' as const,
      expectedRoiPct: Number((netStrategicRoiPct * 1.09).toFixed(1)),
      expectedAnnualValueUsdM: Number(calc.coo.annualOperationalProductivitySavingsUsdM.toFixed(2)),
      allocatedBudgetUsdM: Number(rawSecurityOpsUsdM.toFixed(2)),
      timeHorizon: '3–9 Months',
      kpiTarget: `${inp.automatedAgentCoveragePct}% Agent Automation · ${calc.coo.slaCompliancePct}% SLA`,
    },
    {
      id: `${params.snapshotId}-init-cpo`,
      priority: 4,
      title: 'CPO: Universal SDK Adoption & AST Packfile Delta Engine',
      roleOwner: 'CPO' as const,
      expectedRoiPct: Number((netStrategicRoiPct * 1.14).toFixed(1)),
      expectedAnnualValueUsdM: Number(
        ((calc.cpo.predictedProductNetRetentionLiftBps / 100) * inp.startingArrUsdM * 0.08 + 12.4).toFixed(2)
      ),
      allocatedBudgetUsdM: Number(rawRdUsdM.toFixed(2)),
      timeHorizon: '6–18 Months',
      kpiTarget: `+${calc.cpo.predictedProductNetRetentionLiftBps} bps NRR Lift · ${inp.sdkEndpointsAdoptedCount}/25 SDKs`,
    },
  ];

  return {
    snapshotId: params.snapshotId,
    projectId: params.projectId,
    versionLabel: params.versionLabel,
    recordedAt: params.recordedAt,
    isHistoricalBaseline: params.isHistoricalBaseline,
    planTitle: params.planTitle,
    executiveSummary: `${params.planTitle} delivers ${netStrategicRoiPct}% Net Strategic ROI ($${expectedAnnualValueUsdM}M annual value) across a $${totalCapitalBudgetUsdM}M capital envelope, driving ${threeYearArrCagrPct}% 3-year ARR CAGR and ${calc.cfo.ebitdaMarginPct}% EBITDA margin.`,
    csuiteInputs: { ...inp },
    roiMetrics: {
      netStrategicRoiPct,
      expectedAnnualValueUsdM,
      paybackPeriodMonths: calc.cfo.cacPaybackMonths,
      threeYearArrCagrPct,
      impliedValuationUsdB: calc.ceo.impliedEnterpriseValuationUsdB,
      ltvToCacRatio,
      grossMarginPct: calc.cfo.grossMarginPct,
      ebitdaMarginPct: calc.cfo.ebitdaMarginPct,
      operationalSavingsUsdM: calc.coo.annualOperationalProductivitySavingsUsdM,
      nrrExpansionLiftBps: calc.cpo.predictedProductNetRetentionLiftBps,
    },
    resourceAllocation: {
      totalCapitalBudgetUsdM,
      rdEngineeringPct,
      cloudAiInfraPct,
      gtmSalesPct,
      securityGovernancePct,
      rdEngineeringUsdM: Number(rawRdUsdM.toFixed(2)),
      cloudAiInfraUsdM: Number(rawCloudAiUsdM.toFixed(2)),
      gtmSalesUsdM: Number(rawGtmUsdM.toFixed(2)),
      securityGovernanceUsdM: Number(rawSecurityOpsUsdM.toFixed(2)),
      allocatedEngineeringFte,
    },
    prioritizedInitiatives,
  };
}

export function buildHistoricalStrategyBaselines(
  projectId: string,
  referenceInputs: ExecutiveCSuiteInputs = UNIVERSAL_REPO_PRESETS[0].csuiteDefaultInputs
): StrategicPlanSnapshot[] {
  // Baseline 1: v1.0 Initial Pre-Optimization Strategy (higher cloud COGS, lower agent automation, lower PLG conversion)
  const v1Inputs: ExecutiveCSuiteInputs = {
    ...referenceInputs,
    startingArrUsdM: Number((referenceInputs.startingArrUsdM * 0.78).toFixed(1)),
    projectedArr3YrUsdM: Number((referenceInputs.projectedArr3YrUsdM * 0.68).toFixed(1)),
    plgVisitorToTrialConversionPct: Number(
      Math.max(1.8, referenceInputs.plgVisitorToTrialConversionPct - 1.6).toFixed(1)
    ),
    enterpriseNetDollarRetentionPct: Number(
      Math.max(108, referenceInputs.enterpriseNetDollarRetentionPct - 14).toFixed(1)
    ),
    valuationArrMultiple: Number(Math.max(7.5, referenceInputs.valuationArrMultiple - 2.5).toFixed(1)),
    annualRevenueUsdM: Number((referenceInputs.annualRevenueUsdM * 0.8).toFixed(1)),
    cloudGitStorageCogsUsdM: Number((referenceInputs.cloudGitStorageCogsUsdM * 1.38).toFixed(1)),
    aiAgentInferenceSpendUsdM: Number((referenceInputs.aiAgentInferenceSpendUsdM * 1.45).toFixed(2)),
    fixedRAndDAndGAndAUsdM: Number((referenceInputs.fixedRAndDAndGAndAUsdM * 0.92).toFixed(1)),
    customerAcquisitionCostUsd: Math.round(referenceInputs.customerAcquisitionCostUsd * 1.24),
    annualGrossLogoChurnPct: Number((referenceInputs.annualGrossLogoChurnPct + 2.4).toFixed(1)),
    cliLocalTransportSharePct: Math.max(35, referenceInputs.cliLocalTransportSharePct - 28),
    automatedAgentCoveragePct: Math.max(48, referenceInputs.automatedAgentCoveragePct - 32),
    sdkEndpointsAdoptedCount: Math.max(12, referenceInputs.sdkEndpointsAdoptedCount - 7),
    astDeltaCompressionPct: Number(Math.max(82, referenceInputs.astDeltaCompressionPct - 9.5).toFixed(1)),
  };

  // Baseline 2: v1.5 Mid-Year Pre-C-Suite Calibration Snapshot
  const v15Inputs: ExecutiveCSuiteInputs = {
    ...referenceInputs,
    startingArrUsdM: Number((referenceInputs.startingArrUsdM * 0.9).toFixed(1)),
    projectedArr3YrUsdM: Number((referenceInputs.projectedArr3YrUsdM * 0.84).toFixed(1)),
    plgVisitorToTrialConversionPct: Number(
      Math.max(2.4, referenceInputs.plgVisitorToTrialConversionPct - 0.8).toFixed(1)
    ),
    enterpriseNetDollarRetentionPct: Number(
      Math.max(115, referenceInputs.enterpriseNetDollarRetentionPct - 7).toFixed(1)
    ),
    valuationArrMultiple: Number(Math.max(9.0, referenceInputs.valuationArrMultiple - 1.2).toFixed(1)),
    annualRevenueUsdM: Number((referenceInputs.annualRevenueUsdM * 0.91).toFixed(1)),
    cloudGitStorageCogsUsdM: Number((referenceInputs.cloudGitStorageCogsUsdM * 1.18).toFixed(1)),
    aiAgentInferenceSpendUsdM: Number((referenceInputs.aiAgentInferenceSpendUsdM * 1.2).toFixed(2)),
    fixedRAndDAndGAndAUsdM: Number((referenceInputs.fixedRAndDAndGAndAUsdM * 0.96).toFixed(1)),
    customerAcquisitionCostUsd: Math.round(referenceInputs.customerAcquisitionCostUsd * 1.12),
    annualGrossLogoChurnPct: Number((referenceInputs.annualGrossLogoChurnPct + 1.1).toFixed(1)),
    cliLocalTransportSharePct: Math.max(50, referenceInputs.cliLocalTransportSharePct - 14),
    automatedAgentCoveragePct: Math.max(68, referenceInputs.automatedAgentCoveragePct - 16),
    sdkEndpointsAdoptedCount: Math.max(16, referenceInputs.sdkEndpointsAdoptedCount - 4),
    astDeltaCompressionPct: Number(Math.max(88, referenceInputs.astDeltaCompressionPct - 4.2).toFixed(1)),
  };

  // Baseline 3: v1.8 Conservative Macro Stress Baseline
  const v18Inputs: ExecutiveCSuiteInputs = {
    ...referenceInputs,
    projectedArr3YrUsdM: Number((referenceInputs.projectedArr3YrUsdM * 0.76).toFixed(1)),
    enterpriseNetDollarRetentionPct: Number(
      Math.max(110, referenceInputs.enterpriseNetDollarRetentionPct - 11).toFixed(1)
    ),
    cloudGitStorageCogsUsdM: Number((referenceInputs.cloudGitStorageCogsUsdM * 1.25).toFixed(1)),
    customerAcquisitionCostUsd: Math.round(referenceInputs.customerAcquisitionCostUsd * 1.18),
    automatedAgentCoveragePct: Math.max(60, referenceInputs.automatedAgentCoveragePct - 20),
  };

  return [
    computeStrategicPlanSnapshotFromCSuite({
      snapshotId: `${projectId}-hist-v1.0`,
      projectId,
      versionLabel: 'v1.0 Historical Baseline (FY2024 Initial Strategy)',
      recordedAt: '2024-10-15T09:00:00.000Z',
      isHistoricalBaseline: true,
      planTitle: 'Historical Project Strategy v1.0 (Pre-20-Agent & Pre-C-Suite Optimization)',
      csuiteInputs: v1Inputs,
    }),
    computeStrategicPlanSnapshotFromCSuite({
      snapshotId: `${projectId}-hist-v1.5`,
      projectId,
      versionLabel: 'v1.5 Historical Snapshot (Q1 Pre-Calibration)',
      recordedAt: '2025-01-20T14:30:00.000Z',
      isHistoricalBaseline: true,
      planTitle: 'Historical Project Strategy v1.5 (Mid-Year Hybrid Cloud Transition)',
      csuiteInputs: v15Inputs,
    }),
    computeStrategicPlanSnapshotFromCSuite({
      snapshotId: `${projectId}-hist-v1.8`,
      projectId,
      versionLabel: 'v1.8 Historical Stress-Test Baseline',
      recordedAt: '2025-02-01T11:15:00.000Z',
      isHistoricalBaseline: true,
      planTitle: 'Historical Project Strategy v1.8 (Conservative Capital Allocation)',
      csuiteInputs: v18Inputs,
    }),
  ];
}

export function compareCurrentVsHistoricalStrategy(params: {
  projectId: string;
  currentInputs: ExecutiveCSuiteInputs;
  historicalSnapshot?: StrategicPlanSnapshot;
  calculations?: any[];
}): StrategicPlanComparisonResult {
  const baselines = buildHistoricalStrategyBaselines(params.projectId, params.currentInputs);
  const historicalPlan = params.historicalSnapshot || baselines[0];

  const currentPlan = computeStrategicPlanSnapshotFromCSuite({
    snapshotId: `${params.projectId}-current-live`,
    projectId: params.projectId,
    versionLabel: 'v2.0 Current Strategic Plan (C-Suite & 20-Agent Live)',
    recordedAt: new Date().toISOString(),
    isHistoricalBaseline: false,
    planTitle: 'Current Strategic Plan (Fed by C-Suite Calculator & 20-Agent Engine)',
    csuiteInputs: params.currentInputs,
    calculations: params.calculations,
  });

  const deltas = {
    netRoiDeltaPct: Number(
      (currentPlan.roiMetrics.netStrategicRoiPct - historicalPlan.roiMetrics.netStrategicRoiPct).toFixed(1)
    ),
    expectedAnnualValueDeltaUsdM: Number(
      (
        currentPlan.roiMetrics.expectedAnnualValueUsdM -
        historicalPlan.roiMetrics.expectedAnnualValueUsdM
      ).toFixed(2)
    ),
    paybackPeriodDeltaMonths: Number(
      (
        currentPlan.roiMetrics.paybackPeriodMonths -
        historicalPlan.roiMetrics.paybackPeriodMonths
      ).toFixed(1)
    ),
    threeYearCagrDeltaPct: Number(
      (
        currentPlan.roiMetrics.threeYearArrCagrPct -
        historicalPlan.roiMetrics.threeYearArrCagrPct
      ).toFixed(2)
    ),
    valuationDeltaUsdB: Number(
      (
        currentPlan.roiMetrics.impliedValuationUsdB -
        historicalPlan.roiMetrics.impliedValuationUsdB
      ).toFixed(2)
    ),
    ltvToCacDelta: Number(
      (currentPlan.roiMetrics.ltvToCacRatio - historicalPlan.roiMetrics.ltvToCacRatio).toFixed(2)
    ),
    grossMarginDeltaPct: Number(
      (currentPlan.roiMetrics.grossMarginPct - historicalPlan.roiMetrics.grossMarginPct).toFixed(2)
    ),
    ebitdaMarginDeltaPct: Number(
      (currentPlan.roiMetrics.ebitdaMarginPct - historicalPlan.roiMetrics.ebitdaMarginPct).toFixed(2)
    ),
    operationalSavingsDeltaUsdM: Number(
      (
        currentPlan.roiMetrics.operationalSavingsUsdM -
        historicalPlan.roiMetrics.operationalSavingsUsdM
      ).toFixed(2)
    ),
    nrrLiftDeltaBps:
      currentPlan.roiMetrics.nrrExpansionLiftBps - historicalPlan.roiMetrics.nrrExpansionLiftBps,
    totalCapitalBudgetDeltaUsdM: Number(
      (
        currentPlan.resourceAllocation.totalCapitalBudgetUsdM -
        historicalPlan.resourceAllocation.totalCapitalBudgetUsdM
      ).toFixed(2)
    ),
  };

  const resourceAllocationDiffs: ResourceAllocationComparisonItem[] = [
    {
      categoryId: 'RD_ENGINEERING',
      categoryLabel: 'R&D, Core SDK & Delta Engine Engineering',
      roleOwner: 'CPO',
      historicalSharePct: historicalPlan.resourceAllocation.rdEngineeringPct,
      currentSharePct: currentPlan.resourceAllocation.rdEngineeringPct,
      shareDeltaPct: Number(
        (
          currentPlan.resourceAllocation.rdEngineeringPct -
          historicalPlan.resourceAllocation.rdEngineeringPct
        ).toFixed(1)
      ),
      historicalBudgetUsdM: historicalPlan.resourceAllocation.rdEngineeringUsdM,
      currentBudgetUsdM: currentPlan.resourceAllocation.rdEngineeringUsdM,
      budgetDeltaUsdM: Number(
        (
          currentPlan.resourceAllocation.rdEngineeringUsdM -
          historicalPlan.resourceAllocation.rdEngineeringUsdM
        ).toFixed(2)
      ),
      headcountDeltaFte:
        currentPlan.resourceAllocation.allocatedEngineeringFte -
        historicalPlan.resourceAllocation.allocatedEngineeringFte,
      strategicRationale: `Reallocated capital captured from cloud COGS compression into ${params.currentInputs.sdkEndpointsAdoptedCount}/25 Universal SDK endpoints & ${params.currentInputs.astDeltaCompressionPct}% packfile delta engine.`,
    },
    {
      categoryId: 'CLOUD_AI_AGENT_INFRA',
      categoryLabel: 'Cloud Compute, Storage COGS & AI Inference',
      roleOwner: 'CFO',
      historicalSharePct: historicalPlan.resourceAllocation.cloudAiInfraPct,
      currentSharePct: currentPlan.resourceAllocation.cloudAiInfraPct,
      shareDeltaPct: Number(
        (
          currentPlan.resourceAllocation.cloudAiInfraPct -
          historicalPlan.resourceAllocation.cloudAiInfraPct
        ).toFixed(1)
      ),
      historicalBudgetUsdM: historicalPlan.resourceAllocation.cloudAiInfraUsdM,
      currentBudgetUsdM: currentPlan.resourceAllocation.cloudAiInfraUsdM,
      budgetDeltaUsdM: Number(
        (
          currentPlan.resourceAllocation.cloudAiInfraUsdM -
          historicalPlan.resourceAllocation.cloudAiInfraUsdM
        ).toFixed(2)
      ),
      headcountDeltaFte: -4,
      strategicRationale: `Offloaded ${params.currentInputs.cliLocalTransportSharePct}% of diff/compute transport to local CLI cache, reducing cloud storage COGS share and lifting Gross Margin to ${currentPlan.roiMetrics.grossMarginPct}%.`,
    },
    {
      categoryId: 'ENTERPRISE_GTM_SALES',
      categoryLabel: 'Enterprise GTM, PLG Funnel & Expansion',
      roleOwner: 'CEO',
      historicalSharePct: historicalPlan.resourceAllocation.gtmSalesPct,
      currentSharePct: currentPlan.resourceAllocation.gtmSalesPct,
      shareDeltaPct: Number(
        (
          currentPlan.resourceAllocation.gtmSalesPct -
          historicalPlan.resourceAllocation.gtmSalesPct
        ).toFixed(1)
      ),
      historicalBudgetUsdM: historicalPlan.resourceAllocation.gtmSalesUsdM,
      currentBudgetUsdM: currentPlan.resourceAllocation.gtmSalesUsdM,
      budgetDeltaUsdM: Number(
        (
          currentPlan.resourceAllocation.gtmSalesUsdM -
          historicalPlan.resourceAllocation.gtmSalesUsdM
        ).toFixed(2)
      ),
      headcountDeltaFte: 12,
      strategicRationale: `Scaled bottom-up PLG conversion (${params.currentInputs.plgVisitorToTrialConversionPct}%) and enterprise expansion (${params.currentInputs.enterpriseNetDollarRetentionPct}% NDR) to drive ${currentPlan.roiMetrics.threeYearArrCagrPct}% 3-Yr ARR CAGR.`,
    },
    {
      categoryId: 'SECURITY_GOVERNANCE_OPS',
      categoryLabel: '20-Agent Automation, SAML Zero-Trust & QA Gates',
      roleOwner: 'COO',
      historicalSharePct: historicalPlan.resourceAllocation.securityGovernancePct,
      currentSharePct: currentPlan.resourceAllocation.securityGovernancePct,
      shareDeltaPct: Number(
        (
          currentPlan.resourceAllocation.securityGovernancePct -
          historicalPlan.resourceAllocation.securityGovernancePct
        ).toFixed(1)
      ),
      historicalBudgetUsdM: historicalPlan.resourceAllocation.securityGovernanceUsdM,
      currentBudgetUsdM: currentPlan.resourceAllocation.securityGovernanceUsdM,
      budgetDeltaUsdM: Number(
        (
          currentPlan.resourceAllocation.securityGovernanceUsdM -
          historicalPlan.resourceAllocation.securityGovernanceUsdM
        ).toFixed(2)
      ),
      headcountDeltaFte: 6,
      strategicRationale: `Expanded 20-agent workflow automation to ${params.currentInputs.automatedAgentCoveragePct}%, reclaiming $${currentPlan.roiMetrics.operationalSavingsUsdM}M/yr in engineering productivity.`,
    },
  ];

  const executiveShiftSynthesis = [
    `ROI Expansion: Net Strategic ROI improved from ${historicalPlan.roiMetrics.netStrategicRoiPct}% (${historicalPlan.versionLabel}) to ${currentPlan.roiMetrics.netStrategicRoiPct}% (${deltas.netRoiDeltaPct >= 0 ? '+' : ''}${deltas.netRoiDeltaPct}% delta), generating $${currentPlan.roiMetrics.expectedAnnualValueUsdM}M in annual strategic value (${deltas.expectedAnnualValueDeltaUsdM >= 0 ? '+' : ''}$${deltas.expectedAnnualValueDeltaUsdM}M/yr).`,
    `Resource Reallocation: Cloud & AI COGS budget share shifted by ${resourceAllocationDiffs[1].shareDeltaPct >= 0 ? '+' : ''}${resourceAllocationDiffs[1].shareDeltaPct}% (to ${currentPlan.resourceAllocation.cloudAiInfraPct}%) via ${params.currentInputs.cliLocalTransportSharePct}% local CLI offload, freeing capital for Core R&D (${currentPlan.resourceAllocation.rdEngineeringPct}%) and 20-Agent Automation (${currentPlan.resourceAllocation.securityGovernancePct}%).`,
    `Unit Economics & Payback: LTV:CAC expanded from ${historicalPlan.roiMetrics.ltvToCacRatio}x to ${currentPlan.roiMetrics.ltvToCacRatio}x (${deltas.ltvToCacDelta >= 0 ? '+' : ''}${deltas.ltvToCacDelta}x) while CAC Payback shifted by ${deltas.paybackPeriodDeltaMonths} months to ${currentPlan.roiMetrics.paybackPeriodMonths} months.`,
  ];

  return {
    projectId: params.projectId,
    historicalPlan,
    currentPlan,
    deltas,
    resourceAllocationDiffs,
    executiveShiftSynthesis,
  };
}

