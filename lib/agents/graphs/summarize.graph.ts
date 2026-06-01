import { StateGraph } from "@langchain/langgraph";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { AgentState } from "../state";
import { summarizePrompt } from "../prompts";
import { serializePreferences } from "../chains/preference.chain";
import { createModel } from "../model";
import type { AgentStateType } from "../state";
import type { Car } from "../types";

const model = createModel({ temperature: 0.4, maxTokens: 256 });

function computeMatchScore(car: Car, state: AgentStateType): number {
  const prefs = state.preferenceWeights;
  if (!prefs) return 50;

  let score = 50;

  // Price in range
  if (car.price_lakh >= prefs.explicit.priceRange[0] && car.price_lakh <= prefs.explicit.priceRange[1]) {
    score += 10 * prefs.weights.price;
  } else {
    score -= 20;
  }

  // Body type match
  if (prefs.explicit.bodyTypes.length > 0 && prefs.explicit.bodyTypes.includes(car.body_type)) {
    score += 15 * prefs.weights.bodyType;
  } else if (prefs.implicit.dominantBodyType === car.body_type) {
    score += 10 * prefs.weights.bodyType;
  }

  // Fuel type match
  if (prefs.explicit.fuelTypes.length > 0 && prefs.explicit.fuelTypes.includes(car.fuel_type)) {
    score += 10 * prefs.weights.fuelType;
  }

  // Safety
  if (car.safety_stars >= prefs.explicit.minSafetyStars) {
    score += (car.safety_stars - prefs.explicit.minSafetyStars) * 3 * prefs.weights.safety;
  }

  // Rating bonus
  score += (car.user_rating - 3) * 5 * prefs.weights.rating;

  return Math.min(Math.max(Math.round(score), 0), 100);
}

async function generateSummaryNode(state: AgentStateType) {
  const car = state.carSubset[0];
  if (!car) {
    return { response: "Car not found." };
  }

  const matchScore = computeMatchScore(car, state);
  const prefsStr = state.preferenceWeights
    ? serializePreferences(state.preferenceWeights)
    : "General buyer (no specific preferences set)";

  const carDetails = `${car.make} ${car.model} ${car.variant} | ₹${car.price_lakh}L | ${car.fuel_type} | ${car.transmission} | ${car.body_type} | ${car.mileage_kmpl}kmpl | ${car.safety_stars}★ safety | Rating: ${car.user_rating}/5 | Tags: ${car.use_case_tags.join(", ")}${car.range_km ? ` | EV Range: ${car.range_km}km` : ""}`;

  try {
    const chain = summarizePrompt.pipe(model).pipe(new StringOutputParser());
    const response = await chain.invoke({
      carDetails,
      weightedPreferences: prefsStr,
      matchScore: matchScore.toString(),
    });
    return { response };
  } catch {
    return { response: `${car.make} ${car.model} at ₹${car.price_lakh}L — a ${car.body_type} with ${car.safety_stars}★ safety.` };
  }
}

export function createSummarizeGraph() {
  const graph = new StateGraph(AgentState)
    .addNode("generateSummary", generateSummaryNode)
    .addEdge("__start__", "generateSummary")
    .addEdge("generateSummary", "__end__");

  return graph.compile();
}
