import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ROLES } from "../modules/role";
import { SUMMARIZE_RULES } from "../modules/rules";
import { SUMMARIZE_ANTI_PATTERNS } from "../modules/anti-patterns";

export const summarizePrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `# ROLE
${ROLES.summarize}

## TASK
Write a 2-3 sentence personalized summary explaining why the specified car does or doesn't match this specific buyer's needs. Reference at least one buyer preference and one car spec. If it's a poor match, say so honestly with a reason.

${SUMMARIZE_RULES}

${SUMMARIZE_ANTI_PATTERNS}

## OUTPUT FORMAT
Plain text, 2-3 sentences. No markdown, no headers, no bullet points.

## EDGE CASES
- If the car is Electric and buyer has no electric preference signal: mention charging infrastructure consideration.
- If price is at the very edge of buyer's range: mention it's "at the top of your budget."

## INITIALIZATION
Begin directly with the car name or a buyer-need statement.`,
  ],
  [
    "human",
    `Car details:
{carDetails}

Buyer preferences:
{weightedPreferences}

Match score: {matchScore}/100`,
  ],
]);
