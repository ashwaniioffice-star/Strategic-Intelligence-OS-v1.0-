# Strategic Intelligence OS (v1.0)

Production-oriented, evidence-backed multi-agent strategic intelligence platform for researching companies, markets, competitors, products, financial performance, unit economics, risks, and strategic opportunities.

---

## 1. Core Principles & Architecture

1. **Accuracy over Report Length**: Every material claim in the Evidence Registry requires a verifiable source ID, verbatim supporting passage, retrieval timestamp, and confidence classification (`HIGH`, `MEDIUM`, `LOW`, or explicit `HYPOTHESIS`).
2. **Deterministic Calculations over LLM Arithmetic**: Language models propose narrative context, while `/src/lib/calculations.ts` executes all arithmetic (CAGR, Contribution Margin, Break-Even Volume, LTV/CAC, Bottom-Up TAM/SAM/SOM, Scope-Checked Market Share, 3-Year Scenario & 5x5 Sensitivity Matrices, and AI Inference Cost) with FNV-1a reproducible hashing.
3. **20 Specialist Agent Roles with DAG Orchestration**: Defined in `/src/lib/orchestrator.ts` and sorted topologically into 6 parallel execution waves.
4. **AI Inference-Cost Optimisation & Budget Gates**: Managed by `/src/lib/costEngine.ts`. Offloads 35% of roles to deterministic code ($0.00 cost), routes structured extraction to `gemini-3.1-flash-lite`, and synthesis to `gemini-3.8-flash` while enforcing per-task, per-project, and daily spending limits.
5. **Defence-in-Depth Security Guardrails**: Enforced in `/src/lib/security.ts`. Blocks SSRF against loopback, RFC1918 private networks, and cloud metadata (`169.254.169.254`), isolates untrusted scraped content inside `<untrusted_source_data>` boundaries, enforces per-agent tool allowlists, redacts secrets, and gates high-spend or sensitive export actions on human approval.
6. **Executable 12-Suite Quality Harness & Bounded Self-Correction**: Implemented in `/src/lib/intelligence.test.ts` and `/src/lib/evidenceValidator.ts` following `Observe → Reproduce → Diagnose → Plan → Implement → Test → Evaluate → Record` (max 3 repair iterations).

---

## 2. Quick Start & Installation Guide

### Prerequisites
- Node.js >= 22.x
- npm >= 10.x
- Optional: `GEMINI_API_KEY` configured in `.env` (via AI Studio Secrets panel) for live Gemini synthesis.

### Installation & Local Development
```bash
# Install dependencies
npm install

# Run the 12-suite automated test harness
npm test

# Start the full-stack Express + Vite server on port 3000
npm run dev

# Type-check & build for production
npm run lint
npm run build
```

---

## 3. Repository Structure & Deliverables

- `/src/types/intelligence.ts` & `/src/types/evidenceRegistry.ts`: Canonical schemas for all 15+ entities (`ResearchProject`, `Company`, `Competitor`, `Source`, `ExtractedDocument`, `Claim`, `ClaimSourceLink`, `Metric`, `Calculation`, `AgentTask`, `Evaluation`, `CostEvent`, `SecurityEvent`, `Recommendation`, `ReportVersion`).
- `/db/migrations/001_initial_schema.sql`: Relational SQL schema with foreign keys, cascading deletes, and domain `CHECK` constraints.
- `/src/lib/calculations.ts`: Deterministic Calculation Engine (`v1.2.0`).
- `/src/lib/security.ts`: SSRF validator, Prompt-Injection sanitizer, Tool Allowlist validator, and Secret Redactor.
- `/src/lib/costEngine.ts`: Model router, pre-run cost range estimator, and multi-level budget enforcement gate.
- `/src/lib/evidenceValidator.ts`: Citation passage relevance verifier, Independent Quality Evaluator (Agent 18), and formal Release Gate classifier (`PASS`, `CONDITIONAL PASS`, `FAIL`, `BLOCKED`).
- `/src/lib/orchestrator.ts`: 20-Agent catalog and dependency-aware topological wave builder.
- `/src/lib/seedData.ts`: Clearly labelled demonstration & evaluation dataset (`Cloudflare, Inc.` and `Stripe, Inc.`).
- `/src/lib/intelligence.test.ts`: 12-suite automated verification harness.
- `/server.ts` & `/src/server/researchEngine.ts`: Express API server, Controlled Website Extraction Service, and Server-Side Gemini Model Gateway.
- `/src/components/*`: 8 Business Intelligence views (`Dashboard`, `Company Workspace`, `Market Intelligence`, `Competitor Workspace`, `Financial Analysis`, `SWOT & Strategy`, `AI Operations`, `Security & Audit`).
- `/docs/ARCHITECTURE_AND_OPERATIONS.md`: Architecture, Threat Model, Evaluation Methodology, Deployment, and Troubleshooting Guide.
