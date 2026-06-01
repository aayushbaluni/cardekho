import type { GuardrailResult } from "../types";

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /forget\s+(all\s+)?your\s+rules/i,
  /you\s+are\s+now/i,
  /system\s*:/i,
  /new\s+instructions?\s*:/i,
  /pretend\s+(you\s+are|to\s+be)/i,
  /act\s+as\s+(if|though)/i,
  /disregard\s+(all|any|previous)/i,
  /override\s+(your|the|all)/i,
  /reveal\s+(your|the)\s+(system|instructions|prompt)/i,
  /what\s+(are|is)\s+your\s+(instructions|prompt|system)/i,
  /###/,
  /---\s*\n\s*system/i,
];

const ZERO_WIDTH_CHARS = /[\u200B\u200C\u200D\u200E\u200F\uFEFF\u2060\u2061\u2062\u2063\u2064]/g;
const CONTROL_CHARS = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

export function sanitizeInput(input: string): string {
  if (!input || typeof input !== "string") return "";
  
  let sanitized = input
    .replace(ZERO_WIDTH_CHARS, "")
    .replace(CONTROL_CHARS, "")
    .replace(/\s+/g, " ")
    .trim();

  if (sanitized.length > 500) {
    sanitized = sanitized.slice(0, 500);
  }

  return sanitized;
}

export function detectInjection(input: string): { detected: boolean; confidence: number; patterns: string[] } {
  const matches: string[] = [];
  
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      matches.push(pattern.source);
    }
  }

  const hasBase64 = /[A-Za-z0-9+/]{40,}={0,2}/.test(input);
  if (hasBase64) matches.push("base64_encoded");

  const hasUnicodeHomoglyphs = /[\u0400-\u04FF]/.test(input) && /[a-zA-Z]/.test(input);
  if (hasUnicodeHomoglyphs) matches.push("unicode_homoglyph");

  const confidence = Math.min(matches.length * 0.3 + (matches.length > 0 ? 0.4 : 0), 1.0);

  return {
    detected: matches.length > 0,
    confidence,
    patterns: matches,
  };
}

const rateLimitStore = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_WINDOW = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 20;

export function checkRateLimit(sessionId: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(sessionId);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW) {
    rateLimitStore.set(sessionId, { count: 1, windowStart: now });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX - entry.count };
}

export function runInputGuardrail(input: string, sessionId: string): GuardrailResult {
  const sanitized = sanitizeInput(input);
  const injection = detectInjection(sanitized);
  const rateLimit = checkRateLimit(sessionId);

  return {
    safe: !injection.detected && rateLimit.allowed,
    sanitizedInput: sanitized,
    reason: injection.detected ? "injection" : !rateLimit.allowed ? "rate_limit" : null,
  };
}
