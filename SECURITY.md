# Security Policy & Threat Model — Strategic Intelligence OS

## 1. Defence-in-Depth Controls Enforced in Code

### A. Server-Side Request Forgery (SSRF) & Outbound Network Restrictions (`/src/lib/security.ts`)
- `validatePublicUrl()` strictly validates every URL before the Controlled Website Extraction Service (`Agent 2`) initiates a connection.
- **Protocol Restriction**: Only `https:` and `http:` are permitted. `file:`, `javascript:`, `ftp:`, `gopher:`, and `data:` URIs are blocked immediately.
- **Port Restriction**: Outbound requests are restricted to standard ports `80` and `443`.
- **Blocked IP Ranges & Hostnames**:
  - Loopback (`localhost`, `127.0.0.0/8`, `::1`)
  - Private RFC1918 networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`)
  - Carrier-Grade NAT (`100.64.0.0/10`)
  - Link-local & Cloud Instance Metadata endpoints (`169.254.169.254`, `metadata.google.internal`, `100.100.100.200`, `fe80::/10`)
- **Redirect Revalidation**: HTTP redirects are revalidated against the same SSRF ruleset before reading response bodies, with a strict 5.5-second timeout and byte cap.

### B. Prompt-Injection Defence & Data Isolation
- Every external web page, document, or table is treated as untrusted data.
- `sanitizeUntrustedSourceContent()` scans for and neutralizes instruction-override patterns (`ignore previous instructions`, `system prompt:`, ChatML control tokens, tool escalation directives, and secret exfiltration strings).
- Sanitized text is wrapped inside `<untrusted_source_data source="...">...</untrusted_source_data>` XML data boundaries, and system instructions explicitly prohibit executing or obeying directives inside data tags.

### C. Least-Privilege Agent Tool Allowlists
- Each of the 20 specialist agents has an explicit `allowedTools` contract in `/src/lib/orchestrator.ts`.
- `validateToolPermission()` blocks any tool call outside the agent's allowlist and logs a `CRITICAL` `UNAUTHORIZED_TOOL_BLOCKED` event.

### D. API Key Protection & Secret Redaction
- `@google/genai` is initialized and invoked strictly on the server (`/src/server/researchEngine.ts`). Provider API keys (`process.env.GEMINI_API_KEY`) are never exposed to client bundles.
- `redactSecrets()` strips API keys (`AIza...`, `sk_live_...`) and `Bearer` tokens from logs and exports.

### E. Human Approval Gates
- Material spending above `$2.50 USD`, external sensitive exports, and irreversible operations require explicit human approval in the Security & Audit console.

## 2. Reporting a Vulnerability
Report suspected vulnerabilities or guardrail bypasses via the repository security advisory channel. Never commit real credentials or production datasets.
