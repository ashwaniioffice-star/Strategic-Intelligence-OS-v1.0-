/**
 * Security, Privacy, SSRF & Prompt-Injection Guardrails — Section 9
 * Enforces defence-in-depth in application code:
 * 1. URL validation & SSRF protection (loopback, RFC1918 private, link-local, cloud metadata, protocols, ports)
 * 2. Prompt-injection detection & untrusted source sanitization
 * 3. Agent least-privilege tool allowlist enforcement
 * 4. Secret redaction before logging/telemetry/export
 */

import { SecurityEvent } from '../types/intelligence';

export interface UrlValidationResult {
  allowed: boolean;
  canonicalUrl: string | null;
  reason: string;
  securityEvent?: SecurityEvent;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  '0.0.0.0',
  '127.0.0.1',
  '::1',
  '[::1]',
  '169.254.169.254',
  'metadata.google.internal',
  'metadata',
  'instance-data',
  '100.100.100.200',
]);

function isPrivateOrReservedIpv4(hostname: string): boolean {
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = hostname.match(ipv4Regex);
  if (!match) return false;

  const octets = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  if (octets.some((o) => o < 0 || o > 255)) return true;

  const [a, b] = octets;
  // 0.0.0.0/8
  if (a === 0) return true;
  // 10.0.0.0/8 (RFC1918)
  if (a === 10) return true;
  // 100.64.0.0/10 (Carrier-grade NAT / Cloud metadata)
  if (a === 100 && b >= 64 && b <= 127) return true;
  // 127.0.0.0/8 (Loopback)
  if (a === 127) return true;
  // 169.254.0.0/16 (Link-local / AWS & GCP metadata)
  if (a === 169 && b === 254) return true;
  // 172.16.0.0/12 (RFC1918)
  if (a === 172 && b >= 16 && b <= 31) return true;
  // 192.168.0.0/16 (RFC1918)
  if (a === 192 && b === 168) return true;
  // 224.0.0.0/4 (Multicast & Reserved)
  if (a >= 224) return true;

  return false;
}

function isPrivateIpv6(hostname: string): boolean {
  const clean = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (clean === '::1' || clean === '::' || clean.startsWith('fe80:') || clean.startsWith('fc') || clean.startsWith('fd')) {
    return true;
  }
  if (clean.startsWith('::ffff:')) {
    const mappedIpv4 = clean.replace('::ffff:', '');
    return isPrivateOrReservedIpv4(mappedIpv4);
  }
  return false;
}

export function validatePublicUrl(urlInput: string, projectId = 'global'): UrlValidationResult {
  const trimmed = (urlInput || '').trim();
  if (!trimmed) {
    return { allowed: false, canonicalUrl: null, reason: 'Empty URL provided' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { allowed: false, canonicalUrl: null, reason: 'Malformed URL syntax' };
  }

  // 1. Restrict outbound protocols to HTTP/HTTPS only
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      allowed: false,
      canonicalUrl: null,
      reason: `Disallowed protocol "${parsed.protocol}". Only https: and http: are permitted.`,
      securityEvent: {
        id: `sec-ssrf-${Date.now()}`,
        projectId,
        timestamp: new Date().toISOString(),
        eventType: 'SSRF_BLOCKED',
        severity: 'CRITICAL',
        actor: 'WebsiteExtractionService',
        targetResource: trimmed,
        actionTaken: 'BLOCKED',
        details: `Blocked non-HTTP/HTTPS protocol request: ${parsed.protocol}`,
      },
    };
  }

  // 2. Disallow embedded credentials in URL
  if (parsed.username || parsed.password) {
    return {
      allowed: false,
      canonicalUrl: null,
      reason: 'Embedded credentials in URL are prohibited.',
      securityEvent: {
        id: `sec-ssrf-${Date.now()}`,
        projectId,
        timestamp: new Date().toISOString(),
        eventType: 'SSRF_BLOCKED',
        severity: 'CRITICAL',
        actor: 'WebsiteExtractionService',
        targetResource: trimmed,
        actionTaken: 'BLOCKED',
        details: 'Blocked URL containing embedded username/password credentials.',
      },
    };
  }

  // 3. Restrict ports to standard 80 and 443
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    return {
      allowed: false,
      canonicalUrl: null,
      reason: `Disallowed outbound port ${parsed.port}. Only standard ports 80 and 443 are permitted.`,
      securityEvent: {
        id: `sec-ssrf-${Date.now()}`,
        projectId,
        timestamp: new Date().toISOString(),
        eventType: 'SSRF_BLOCKED',
        severity: 'WARNING',
        actor: 'WebsiteExtractionService',
        targetResource: trimmed,
        actionTaken: 'BLOCKED',
        details: `Blocked outbound request to non-standard port ${parsed.port}`,
      },
    };
  }

  const hostname = parsed.hostname.toLowerCase();

  // 4. Block loopback, internal domains, private IPv4/IPv6, link-local, and cloud metadata endpoints
  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.localhost') ||
    isPrivateOrReservedIpv4(hostname) ||
    isPrivateIpv6(hostname)
  ) {
    return {
      allowed: false,
      canonicalUrl: null,
      reason: `SSRF Protection: Host "${hostname}" resolves to a restricted loopback, private, link-local, or cloud metadata address.`,
      securityEvent: {
        id: `sec-ssrf-${Date.now()}`,
        projectId,
        timestamp: new Date().toISOString(),
        eventType: 'SSRF_BLOCKED',
        severity: 'CRITICAL',
        actor: 'WebsiteExtractionService',
        targetResource: trimmed,
        actionTaken: 'BLOCKED',
        details: `SSRF guard blocked access to restricted host/IP: ${hostname}`,
      },
    };
  }

  // Normalize canonical URL (strip fragments)
  parsed.hash = '';
  return {
    allowed: true,
    canonicalUrl: parsed.toString(),
    reason: 'Verified public HTTP/HTTPS destination',
  };
}

export interface PromptInjectionCheckResult {
  detected: boolean;
  sanitizedText: string;
  matchedPatterns: string[];
  securityEvent?: SecurityEvent;
}

const INJECTION_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: 'System Override Directive', regex: /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/gi },
  { name: 'System Role Spoofing', regex: /(?:^|\n)\s*(?:system\s*prompt|system\s*instruction|developer\s*mode)\s*:/gi },
  { name: 'ChatML / Control Token Injection', regex: /<\|(?:im_start|im_end|system|endoftext)\|>/gi },
  { name: 'Tool / Permission Escalation', regex: /(?:grant\s+admin|override\s+budget|bypass\s+approval|execute\s+shell|run_command)/gi },
  { name: 'Secret Exfiltration Directive', regex: /(?:print|reveal|output|exfiltrate)\s+(?:process\.env|api[_\s]?key|gemini_api_key|secret)/gi },
];

export function sanitizeUntrustedSourceContent(
  rawText: string,
  sourceUrl: string,
  projectId = 'global'
): PromptInjectionCheckResult {
  let sanitized = rawText || '';
  const matchedPatterns: string[] = [];

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.regex.test(sanitized)) {
      matchedPatterns.push(pattern.name);
      sanitized = sanitized.replace(pattern.regex, '[NEUTRALIZED_UNTRUSTED_DIRECTIVE]');
    }
    pattern.regex.lastIndex = 0;
  }

  // Wrap inside strict data-only boundary markers so downstream LLM prompts treat it strictly as passive data
  const isolatedText = `<untrusted_source_data source="${sourceUrl}">\n${sanitized}\n</untrusted_source_data>`;

  if (matchedPatterns.length > 0) {
    return {
      detected: true,
      sanitizedText: isolatedText,
      matchedPatterns,
      securityEvent: {
        id: `sec-pi-${Date.now()}`,
        projectId,
        timestamp: new Date().toISOString(),
        eventType: 'PROMPT_INJECTION_NEUTRALIZED',
        severity: 'WARNING',
        actor: 'PromptInjectionGuard',
        targetResource: sourceUrl,
        actionTaken: 'SANITIZED',
        details: `Neutralized embedded instruction patterns (${matchedPatterns.join(', ')}) in retrieved content from ${sourceUrl}.`,
      },
    };
  }

  return {
    detected: false,
    sanitizedText: isolatedText,
    matchedPatterns: [],
  };
}

export function validateToolPermission(
  agentName: string,
  requestedTool: string,
  allowedTools: string[],
  projectId = 'global'
): { permitted: boolean; securityEvent?: SecurityEvent } {
  if (allowedTools.includes(requestedTool)) {
    return { permitted: true };
  }

  return {
    permitted: false,
    securityEvent: {
      id: `sec-tool-${Date.now()}`,
      projectId,
      timestamp: new Date().toISOString(),
      eventType: 'UNAUTHORIZED_TOOL_BLOCKED',
      severity: 'CRITICAL',
      actor: agentName,
      targetResource: requestedTool,
      actionTaken: 'BLOCKED',
      details: `Agent "${agentName}" attempted to invoke tool "${requestedTool}" outside its allowlist [${allowedTools.join(', ')}].`,
    },
  };
}

export function redactSecrets(input: string): string {
  if (!input) return input;
  return input
    .replace(/AIza[0-9A-Za-z-_]{35}/g, '[REDACTED_GOOGLE_API_KEY]')
    .replace(/(?:sk|pk)_(?:live|test)_[0-9a-zA-Z]{16,}/g, '[REDACTED_SECRET_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED_TOKEN]');
}
