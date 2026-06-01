import { StateGraph } from "@langchain/langgraph";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { AgentState } from "../state";
import { comparePrompt } from "../prompts";
import { serializePreferences } from "../chains/preference.chain";
import { createModel } from "../model";
import type { AgentStateType } from "../state";

const model = createModel({ temperature: 0.3, maxTokens: 768 });

async function validateNode(state: AgentStateType) {
  if (!state.shortlist || state.shortlist.length < 2) {
    return { response: "Please shortlist at least 2 cars to compare." };
  }
  return {};
}

async function generateComparisonNode(state: AgentStateType) {
  const cars = state.shortlist.map((c) =>
    `**${c.make} ${c.model} ${c.variant}** (ID: ${c.id})
    - Price: ₹${c.price_lakh}L | Fuel: ${c.fuel_type} | Transmission: ${c.transmission}
    - Mileage: ${c.mileage_kmpl} kmpl | Engine: ${c.engine_cc}cc | Safety: ${c.safety_stars}★
    - Body: ${c.body_type} | Rating: ${c.user_rating}/5 | Tags: ${c.use_case_tags.join(", ")}${c.range_km ? `\n    - EV Range: ${c.range_km}km` : ""}`
  ).join("\n\n");

  const prefsStr = state.preferenceWeights
    ? serializePreferences(state.preferenceWeights)
    : "No specific preferences provided";

  try {
    const chain = comparePrompt.pipe(model).pipe(new StringOutputParser());
    const response = await chain.invoke({
      cars,
      weightedPreferences: prefsStr,
    });
    return { response };
  } catch {
    return { response: "Unable to generate comparison at this time. Please try again." };
  }
}

function routeAfterValidate(state: AgentStateType): string {
  return state.response ? "__end__" : "generateComparison";
}

export function createCompareGraph() {
  const graph = new StateGraph(AgentState)
    .addNode("validate", validateNode)
    .addNode("generateComparison", generateComparisonNode)
    .addEdge("__start__", "validate")
    .addConditionalEdges("validate", routeAfterValidate, ["generateComparison", "__end__"])
    .addEdge("generateComparison", "__end__");

  return graph.compile();
}
