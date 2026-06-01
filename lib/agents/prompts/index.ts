import { recommendPrompt } from "./templates/recommend";
import { chatPrompt } from "./templates/chat";
import { comparePrompt } from "./templates/compare";
import { summarizePrompt } from "./templates/summarize";
import { classifyPrompt } from "./templates/classify";

export const PROMPT_REGISTRY = {
  recommend: {
    template: recommendPrompt,
    description: "Auto-suggestion engine — ranked car recommendations with reasoning",
    temperature: 0.3,
    maxTokens: 1024,
  },
  chat: {
    template: chatPrompt,
    description: "Conversational car buying advisor with domain guardrails",
    temperature: 0.5,
    maxTokens: 512,
  },
  compare: {
    template: comparePrompt,
    description: "Head-to-head comparison of shortlisted cars",
    temperature: 0.3,
    maxTokens: 768,
  },
  summarize: {
    template: summarizePrompt,
    description: "Personalized why-this-car micro-summary",
    temperature: 0.4,
    maxTokens: 256,
  },
  classify: {
    template: classifyPrompt,
    description: "Intent classifier for chat routing",
    temperature: 0.1,
    maxTokens: 256,
  },
} as const;

export type PromptId = keyof typeof PROMPT_REGISTRY;

export function getPromptTemplate(id: PromptId) {
  return PROMPT_REGISTRY[id];
}

export { recommendPrompt, chatPrompt, comparePrompt, summarizePrompt, classifyPrompt };
