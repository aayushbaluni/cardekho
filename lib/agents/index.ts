import { HumanMessage } from "@langchain/core/messages";
import { createRecommendGraph } from "./graphs/recommend.graph";
import { createChatGraph } from "./graphs/chat.graph";
import { createCompareGraph } from "./graphs/compare.graph";
import { createSummarizeGraph } from "./graphs/summarize.graph";
import type { AgentId, AgentInput, AgentOutput } from "./types";

const agents = {
  recommend: { create: createRecommendGraph, description: "Ranked car recommendations" },
  chat: { create: createChatGraph, description: "Conversational car advisor" },
  compare: { create: createCompareGraph, description: "Side-by-side car comparison" },
  summarize: { create: createSummarizeGraph, description: "Why-this-car personalized blurb" },
} as const;

export function getAgent(id: AgentId) {
  const agent = agents[id];
  if (!agent) throw new Error(`Unknown agent: ${id}`);
  return agent.create();
}

export async function invokeAgent(id: AgentId, input: AgentInput): Promise<AgentOutput> {
  try {
    const graph = getAgent(id);

    const state = {
      messages: input.userMessage ? [new HumanMessage(input.userMessage)] : [],
      sessionId: input.sessionId,
      filters: input.filters || null,
      shortlist: input.shortlist || [],
      carSubset: input.carSubset || [],
      preferenceWeights: input.preferenceWeights || null,
    };

    const result = await graph.invoke(state);

    if (id === "recommend" && result.recommendations) {
      return { success: true, data: result.recommendations };
    }

    return { success: true, data: result.response || result.recommendations };
  } catch (error: unknown) {
    console.error(`Agent ${id} error:`, error);
    return { success: false, data: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

export async function* streamAgent(id: AgentId, input: AgentInput) {
  const graph = getAgent(id);

  const state = {
    messages: input.userMessage ? [new HumanMessage(input.userMessage)] : [],
    sessionId: input.sessionId,
    filters: input.filters || null,
    shortlist: input.shortlist || [],
    carSubset: input.carSubset || [],
    preferenceWeights: input.preferenceWeights || null,
  };

  const stream = await graph.stream(state, { streamMode: "values" });

  for await (const chunk of stream) {
    if (chunk.response) {
      yield { type: "response", data: chunk.response };
    }
  }
}

export function listAgents() {
  return Object.entries(agents).map(([id, config]) => ({
    id: id as AgentId,
    description: config.description,
  }));
}

export type { AgentId, AgentInput, AgentOutput } from "./types";
