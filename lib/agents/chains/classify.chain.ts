import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { classifyPrompt } from "../prompts";
import { createModel } from "../model";
import type { IntentResult } from "../types";

const classifyModel = createModel({ temperature: 0.1, maxTokens: 256 });

export const classifyChain = RunnableSequence.from([
  classifyPrompt,
  classifyModel,
  new StringOutputParser(),
]);

export async function classifyIntent(userMessage: string): Promise<IntentResult> {
  try {
    const raw = await classifyChain.invoke({ userMessage });
    
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);
    
    return {
      intent: parsed.intent || "unclear",
      entities: parsed.entities || [],
      confidence: parsed.confidence || 0.5,
      filters: parsed.filters,
      clarification: parsed.clarification,
    };
  } catch {
    return {
      intent: "unclear",
      entities: [],
      confidence: 0.3,
      clarification: "I didn't quite catch that. Could you rephrase your question about cars?",
    };
  }
}
