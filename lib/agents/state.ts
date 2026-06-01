import { Annotation } from "@langchain/langgraph";
import type { BaseMessage } from "@langchain/core/messages";
import type { Car, FilterState, WeightedPreferences, IntentResult, Recommendation, GuardrailResult } from "./types";

export const AgentState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  sessionId: Annotation<string>({
    reducer: (_, next) => next,
    default: () => "",
  }),
  filters: Annotation<FilterState | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  shortlist: Annotation<Car[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),
  preferenceWeights: Annotation<WeightedPreferences | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  carSubset: Annotation<Car[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),
  intent: Annotation<IntentResult | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  recommendations: Annotation<Recommendation[] | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  guardrailResult: Annotation<GuardrailResult>({
    reducer: (_, next) => next,
    default: () => ({ safe: true, sanitizedInput: "", reason: null }),
  }),
  response: Annotation<string>({
    reducer: (_, next) => next,
    default: () => "",
  }),
  retryCount: Annotation<number>({
    reducer: (_, next) => next,
    default: () => 0,
  }),
});

export type AgentStateType = typeof AgentState.State;
