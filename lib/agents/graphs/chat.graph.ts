import { StateGraph } from "@langchain/langgraph";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { AgentState } from "../state";
import { runInputGuardrail } from "../guardrails/input";
import { classifyIntent } from "../chains/classify.chain";
import { chatPrompt } from "../prompts";
import { createModel } from "../model";
import type { AgentStateType } from "../state";

const model = createModel({ temperature: 0.5, maxTokens: 512 });

async function inputGuardrailNode(state: AgentStateType) {
  const lastMessage = state.messages.at(-1);
  const input = typeof lastMessage?.content === "string" ? lastMessage.content : "";
  const result = runInputGuardrail(input, state.sessionId);
  return { guardrailResult: result };
}

async function classifyIntentNode(state: AgentStateType) {
  const lastMessage = state.messages.at(-1);
  const input = typeof lastMessage?.content === "string" ? lastMessage.content : "";
  const intent = await classifyIntent(state.guardrailResult.sanitizedInput || input);
  return { intent };
}

async function chatNode(state: AgentStateType) {
  const lastMessage = state.messages.at(-1);
  const input = state.guardrailResult.sanitizedInput || 
    (typeof lastMessage?.content === "string" ? lastMessage.content : "");

  const prefs = state.preferenceWeights;
  const shortlistSummary = state.shortlist.length > 0
    ? state.shortlist.map((c) => `${c.make} ${c.model} (${c.body_type}, ₹${c.price_lakh}L, ${c.fuel_type})`).join("; ")
    : "None yet";

  const relevantCars = state.carSubset.slice(0, 15).map((c) =>
    `${c.make} ${c.model} ${c.variant}: ₹${c.price_lakh}L, ${c.fuel_type}, ${c.body_type}, ${c.mileage_kmpl}kmpl, ${c.safety_stars}★, Rating: ${c.user_rating}`
  ).join("\n");

  const activeFilters = state.filters
    ? [
        state.filters.bodyTypes.length > 0 ? `Body: ${state.filters.bodyTypes.join(", ")}` : null,
        state.filters.fuelTypes.length > 0 ? `Fuel: ${state.filters.fuelTypes.join(", ")}` : null,
        state.filters.priceRange[0] > 0 || state.filters.priceRange[1] < 60 ? `Budget: ₹${state.filters.priceRange[0]}-${state.filters.priceRange[1]}L` : null,
      ].filter(Boolean).join(" | ") || "None"
    : "None";

  const history = state.messages.slice(0, -1).map((m) => {
    if (m._getType() === "human") return new HumanMessage(m.content);
    return new AIMessage(m.content);
  });

  try {
    const chain = chatPrompt.pipe(model).pipe(new StringOutputParser());
    const response = await chain.invoke({
      totalCars: "100",
      totalBrands: "18",
      activeFilters,
      weightedPreferences: prefs ? JSON.stringify(prefs.weights) : "Not computed yet",
      shortlistSummary,
      relevantCars,
      history,
      input,
    });

    return { response };
  } catch {
    return { response: "I'm having trouble processing that right now. Could you try rephrasing your car question?" };
  }
}

async function redirectNode(state: AgentStateType) {
  const intent = state.intent;
  
  if (intent?.intent === "off_topic") {
    return { response: "I can only help with car-related queries. What are you looking for in your next car?" };
  }
  
  if (intent?.intent === "unclear") {
    return { response: intent.clarification || "Could you tell me more about what you're looking for? For example, your budget range, preferred car type (SUV, sedan, hatchback), or how you'll primarily use the car?" };
  }

  return { response: "I can help you with that! Could you share more details about your preferences?" };
}

function routeAfterGuardrail(state: AgentStateType): string {
  return state.guardrailResult.safe ? "classifyIntent" : "redirect";
}

function routeAfterClassify(state: AgentStateType): string {
  const intent = state.intent?.intent;
  if (intent === "off_topic" || intent === "unclear") return "redirect";
  return "chat";
}

export function createChatGraph() {
  const graph = new StateGraph(AgentState)
    .addNode("inputGuardrail", inputGuardrailNode)
    .addNode("classifyIntent", classifyIntentNode)
    .addNode("chat", chatNode)
    .addNode("redirect", redirectNode)
    .addEdge("__start__", "inputGuardrail")
    .addConditionalEdges("inputGuardrail", routeAfterGuardrail, ["classifyIntent", "redirect"])
    .addConditionalEdges("classifyIntent", routeAfterClassify, ["chat", "redirect"])
    .addEdge("chat", "__end__")
    .addEdge("redirect", "__end__");

  return graph.compile();
}
