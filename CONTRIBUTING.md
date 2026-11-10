# Contributing to Strategic Intelligence OS

## Engineering Standards

1. **No Unverified Features**: Every calculation formula, security guardrail, or orchestration change must include deterministic tests in `/src/lib/intelligence.test.ts`.
2. **Deterministic Math First**: Never use an LLM to compute financial ratios, CAGR, TAM/SAM/SOM, market share, or token costs. Add formulas to `/src/lib/calculations.ts` with typed input validation and version bumps.
3. **Specialist Agent Discipline**: Do not add extra agents unless they have a distinct contract, explicit upstream dependencies, allowlisted tools, and independent evaluation criteria in `/src/lib/orchestrator.ts`.
4. **Pre-Commit Verification**:
   ```bash
   npx --yes tsx --test src/lib/intelligence.test.ts
   npm run lint
   npm run build
   ```
5. **Zero Secrets in Git**: Never commit `.env` files, API keys, or private customer data.
