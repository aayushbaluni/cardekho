import type { Recommendation, AgentId } from "../types";

const SYSTEM_PROMPT_FRAGMENTS = [
  "PROMPTFORGE",
  "ROLE\nYou are",
  "ANTI-PATTERNS",
  "UNIVERSAL_RULES",
  "INITIALIZATION\nBegin",
];

export function validateRecommendOutput(
  output: string,
  validCarIds: string[]
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  let parsed: Recommendation[];
  try {
    parsed = JSON.parse(output);
  } catch {
    issues.push("Output is not valid JSON");
    return { valid: false, issues };
  }

  if (!Array.isArray(parsed)) {
    issues.push("Output is not a JSON array");
    return { valid: false, issues };
  }

  for (const rec of parsed) {
    if (!rec.carId || !validCarIds.includes(rec.carId)) {
      issues.push(`Invalid carId: ${rec.carId}`);
    }
    if (typeof rec.matchScore !== "number" || rec.matchScore < 0 || rec.matchScore > 100) {
      issues.push(`Invalid matchScore for ${rec.carId}: ${rec.matchScore}`);
    }
    if (!rec.reasoning || rec.reasoning.length < 10) {
      issues.push(`Missing or too short reasoning for ${rec.carId}`);
    }
  }

  return { valid: issues.length === 0, issues };
}

export function validateChatOutput(output: string): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  for (const fragment of SYSTEM_PROMPT_FRAGMENTS) {
    if (output.includes(fragment)) {
      issues.push("Output contains system prompt leakage");
      break;
    }
  }

  const wordCount = output.split(/\s+/).length;
  if (wordCount > 500) {
    issues.push(`Response too long: ${wordCount} words (max 500)`);
  }

  return { valid: issues.length === 0, issues };
}

export function validateCompareOutput(output: string): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  if (!output.includes("### Key Differences") && !output.includes("Key Differences")) {
    issues.push("Missing Key Differences section");
  }

  const wordCount = output.split(/\s+/).length;
  if (wordCount > 400) {
    issues.push(`Comparison too long: ${wordCount} words (max 400)`);
  }

  return { valid: issues.length === 0, issues };
}

export function validateOutput(
  output: string,
  agentId: AgentId,
  context?: { validCarIds?: string[] }
): { valid: boolean; issues: string[] } {
  switch (agentId) {
    case "recommend":
      return validateRecommendOutput(output, context?.validCarIds || []);
    case "chat":
      return validateChatOutput(output);
    case "compare":
      return validateCompareOutput(output);
    case "summarize":
      const sentences = output.split(/[.!?]+/).filter((s) => s.trim().length > 0);
      if (sentences.length > 4) {
        return { valid: false, issues: ["Summary exceeds 3 sentences"] };
      }
      return { valid: true, issues: [] };
    default:
      return { valid: true, issues: [] };
  }
}
