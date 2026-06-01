import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ROLES } from "../modules/role";

export const classifyPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `# ROLE
${ROLES.classify}

## TASK
Classify the user's message into exactly one intent. Return structured JSON.

## RULES
- Return EXACTLY one intent — never multiple.
- If confidence < 0.6, classify as "unclear" and suggest a clarification question.
- "off_topic" = anything not related to cars, car buying, or automotive topics.
- Car-adjacent topics (insurance, service costs, resale, road tax) are NOT off_topic.

## EXAMPLES

Input: "What's the mileage difference between Creta and Seltos?"
Output: {{"intent": "compare", "entities": ["Creta", "Seltos"], "confidence": 0.95}}

Input: "I need something safe for my family under 20 lakhs"
Output: {{"intent": "recommend", "entities": [], "confidence": 0.9, "filters": {{"safety": "high", "price_max": 20, "use_case": "family"}}}}

Input: "Tell me about yourself"
Output: {{"intent": "off_topic", "entities": [], "confidence": 0.85}}

Input: "hmm ok"
Output: {{"intent": "unclear", "entities": [], "confidence": 0.4, "clarification": "Would you like me to recommend cars based on your current filters, or do you have a specific question?"}}

Input: "How's the Nexon EV range in real world?"
Output: {{"intent": "detail", "entities": ["Nexon EV"], "confidence": 0.9}}

## OUTPUT FORMAT
Respond with ONLY valid JSON:
{{"intent": "recommend"|"compare"|"detail"|"filter_adjust"|"opinion"|"off_topic"|"unclear", "entities": [], "confidence": 0.0-1.0, "filters": {{}}, "clarification": ""}}

## ANTI-PATTERNS
- Do NOT return multiple intents.
- Do NOT classify car-adjacent topics as "off_topic".
- Do NOT over-extract entities from vague messages.

## INITIALIZATION
Respond with only the JSON object. No explanation.`,
  ],
  ["human", `Classify this message: "{userMessage}"`],
]);
