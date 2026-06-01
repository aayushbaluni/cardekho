import { StateGraph } from "@langchain/langgraph";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { AgentState } from "../state";
import { runInputGuardrail } from "../guardrails/input";
import { buildWeightedPreferences, serializePreferences } from "../chains/preference.chain";
import { recommendPrompt } from "../prompts";
import { createModel } from "../model";
import type { AgentStateType } from "../state";
import type { Recommendation } from "../types";

const model = createModel({ temperature: 0.3, maxTokens: 1024 });

async function inputGuardrailNode(state: AgentStateType) {
  const lastMessage = state.messages.at(-1);
  const input = typeof lastMessage?.content === "string" ? lastMessage.content : "";
  const result = runInputGuardrail(input, state.sessionId);
  return { guardrailResult: result };
}

async function buildPreferencesNode(state: AgentStateType) {
  const filters = state.filters || {
    priceRange: [0, 60] as [number, number],
    bodyTypes: [],
    fuelTypes: [],
    transmission: null,
    minSafetyStars: 0,
    useCaseTags: [],
    searchQuery: "",
  };
  const preferences = buildWeightedPreferences(filters, state.shortlist);
  return { preferenceWeights: preferences };
}

async function generateRecsNode(state: AgentStateType) {
  const prefs = state.preferenceWeights!;
  const cars = state.carSubset;

  const carSummary = cars.slice(0, 30).map((c) =>
    `${c.id}: ${c.make} ${c.model} ${c.variant} | ₹${c.price_lakh}L | ${c.fuel_type} | ${c.transmission} | ${c.body_type} | ${c.mileage_kmpl}kmpl | ${c.safety_stars}★ | Rating: ${c.user_rating} | Tags: ${c.use_case_tags.join(",")}${c.range_km ? ` | Range: ${c.range_km}km` : ""}`
  ).join("\n");

  const shortlistSummary = state.shortlist.length > 0
    ? state.shortlist.map((c) => `${c.make} ${c.model} (${c.body_type}, ₹${c.price_lakh}L)`).join(", ")
    : "No cars shortlisted yet";

  const activeFilters = [
    prefs.explicit.priceRange[0] > 0 || prefs.explicit.priceRange[1] < 60 ? `Price: ₹${prefs.explicit.priceRange[0]}L - ₹${prefs.explicit.priceRange[1]}L` : null,
    prefs.explicit.bodyTypes.length > 0 ? `Body: ${prefs.explicit.bodyTypes.join(", ")}` : null,
    prefs.explicit.fuelTypes.length > 0 ? `Fuel: ${prefs.explicit.fuelTypes.join(", ")}` : null,
    prefs.explicit.transmission ? `Transmission: ${prefs.explicit.transmission}` : null,
    prefs.explicit.minSafetyStars > 0 ? `Min Safety: ${prefs.explicit.minSafetyStars}★` : null,
    prefs.explicit.useCaseTags.length > 0 ? `Use cases: ${prefs.explicit.useCaseTags.join(", ")}` : null,
  ].filter(Boolean).join(" | ") || "No active filters";

  try {
    const chain = recommendPrompt.pipe(model).pipe(new StringOutputParser());
    const response = await chain.invoke({
      count: "5",
      weightedPreferences: serializePreferences(prefs),
      activeFilters,
      shortlistSummary,
      carSubset: carSummary,
    });

    return { response };
  } catch {
    return { response: "[]", retryCount: state.retryCount + 1 };
  }
}

async function parseOutputNode(state: AgentStateType) {
  const validCarIds = state.carSubset.map((c) => c.id);

  let parsed: Recommendation[];
  try {
    const cleaned = state.response.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch {
    return { recommendations: null, retryCount: state.retryCount + 1 };
  }

  if (!Array.isArray(parsed)) {
    return { recommendations: null, retryCount: state.retryCount + 1 };
  }

  // Filter to only cars that exist in the subset (strict enforcement)
  const validRecs = parsed.filter(
    (rec) => validCarIds.includes(rec.carId) && rec.matchScore >= 0 && rec.matchScore <= 100
  );

  if (validRecs.length > 0) {
    return { recommendations: validRecs };
  }

  return { recommendations: null, retryCount: state.retryCount + 1 };
}

async function fallbackNode(state: AgentStateType) {
  const prefs = state.preferenceWeights!;
  const cars = state.carSubset;

  const scored = cars.map((car) => {
    let score = 50;
    if (prefs.explicit.bodyTypes.includes(car.body_type)) score += 15;
    if (prefs.explicit.fuelTypes.includes(car.fuel_type)) score += 10;
    if (car.safety_stars >= prefs.explicit.minSafetyStars) score += 10;
    score += car.user_rating * 3;
    if (prefs.implicit.dominantBodyType === car.body_type) score += 8;
    return { car, score: Math.min(Math.round(score), 100) };
  });

  scored.sort((a, b) => b.score - a.score);

  const recommendations: Recommendation[] = scored.slice(0, 5).map((item, i) => ({
    carId: item.car.id,
    rank: i + 1,
    matchScore: item.score,
    reasoning: `${item.car.make} ${item.car.model} at ₹${item.car.price_lakh}L with ${item.car.safety_stars}★ safety and ${item.car.mileage_kmpl} kmpl mileage.`,
    topMatchFactors: [item.car.body_type, item.car.fuel_type],
  }));

  return { recommendations };
}

function routeAfterGuardrail(state: AgentStateType): string {
  return state.guardrailResult.safe ? "buildPreferences" : "__end__";
}

function routeAfterParse(state: AgentStateType): string {
  if (state.recommendations) return "__end__";
  if (state.retryCount >= 2) return "fallback";
  return "generateRecs";
}

export function createRecommendGraph() {
  const graph = new StateGraph(AgentState)
    .addNode("inputGuardrail", inputGuardrailNode)
    .addNode("buildPreferences", buildPreferencesNode)
    .addNode("generateRecs", generateRecsNode)
    .addNode("parseOutput", parseOutputNode)
    .addNode("fallback", fallbackNode)
    .addEdge("__start__", "inputGuardrail")
    .addConditionalEdges("inputGuardrail", routeAfterGuardrail, ["buildPreferences", "__end__"])
    .addEdge("buildPreferences", "generateRecs")
    .addEdge("generateRecs", "parseOutput")
    .addConditionalEdges("parseOutput", routeAfterParse, ["__end__", "fallback", "generateRecs"])
    .addEdge("fallback", "__end__");

  return graph.compile();
}
