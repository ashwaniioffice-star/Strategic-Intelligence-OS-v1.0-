# Architecture, Evaluation Methodology, Deployment & Troubleshooting Guide

## 1. System Architecture
Strategic Intelligence OS separates concerns into 10 modular subsystems:
1. **Frontend Workspace (`/src/App.tsx`, `/src/components/*`)**: 8 responsive Business Intelligence views communicating with `/api/*`.
2. **API & Backend Server (`/server.ts`)**: Express server running on port 3000 with Vite middleware in development and static serving in production.
3. **20-Agent Orchestration Graph (`/src/lib/orchestrator.ts`)**: Dependency-aware DAG sorting 20 specialist roles into 6 parallel execution waves.
4. **Controlled Website Extraction (`/src/server/researchEngine.ts`)**: SSRF-protected HTTP fetcher with redirect revalidation, timeout limits, and HTML-to-clean-text normalization.
5. **Evidence Registry (`/src/lib/database.ts`, `/db/migrations/001_initial_schema.sql`)**: Canonical relational storage for all 15+ entities.
6. **Deterministic Calculation Engine (`/src/lib/calculations.ts`)**: Versioned formula execution with FNV-1a reproducible hashing.
7. **Server-Side Model Gateway (`/src/server/researchEngine.ts`)**: Encapsulates `@google/genai` calls on the server.
8. **Cost & Budget Engine (`/src/lib/costEngine.ts`)**: Token accounting, cached token discounting, and hard budget gates.
9. **Independent Quality Evaluator & Bounded Repair Loop (`/src/lib/evidenceValidator.ts`)**: Audits citation passage overlap, calculation integrity, and domain coverage; triggers up to 3 bounded repair iterations.
10. **Security Policy Enforcement (`/src/lib/security.ts`)**: Enforces SSRF, prompt-injection sanitization, tool allowlists, and human approval gates.

## 2. Evaluation Methodology & Release Decision Criteria
Agent 18 (`Independent Quality Evaluator`) computes:
- **Claim Accuracy (%)**: Share of material claims with `VERIFIED` or `PARTIALLY_SUPPORTED` status or explicit `HYPOTHESIS` classification.
- **Citation Support (%)**: Verified lexical and numeric passage overlap via `verifyCitationRelevance()`.
- **Calculation Integrity (%)**: Share of executed formulas in `VALID` status.
- **Coverage Score (%)**: Presence of verified claims across all 9 mandatory intelligence categories.
- **Release Gate**:
  - `PASS`: 0 unsupported claims, >=90% coverage, 100% security pass, within budget.
  - `CONDITIONAL PASS`: >=70% accuracy and coverage with documented limitations or graceful budget degradation.
  - `FAIL`: <70% claim accuracy or coverage.
  - `BLOCKED`: Unmitigated critical security event or pending mandatory human approval gate.

## 3. Deployment Guide
1. Configure environment variables (`.env` based on `.env.example`), ensuring `GEMINI_API_KEY` is injected via managed secrets.
2. Run database migrations (`/db/migrations/001_initial_schema.sql`).
3. Run verification gates:
   ```bash
   npm test
   npm run lint
   npm run build
   ```
4. Launch production server:
   ```bash
   NODE_ENV=production npm start
   ```

## 4. Troubleshooting Guide
- **URL Blocked by SSRF Guard**: Ensure the target company website uses `https://` or `http://` on standard ports (80/443) and does not point to `localhost`, private RFC1918 IPs, or cloud metadata addresses.
- **Market Share Calculation Returns `SCOPE_MISMATCH`**: Verify that `companyCurrency === marketCurrency`, `companyPeriod === marketPeriod`, and `companyGeography === marketGeography`. Silent currency conversion is intentionally prohibited.
- **Project Status `HALTED_BUDGET`**: Increase the project budget ceiling or approve the pending budget threshold gate in the **Security & Audit** view.
