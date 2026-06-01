export interface Car {
  id: string;
  make: string;
  model: string;
  variant: string;
  price_lakh: number;
  fuel_type: string;
  transmission: string;
  mileage_kmpl: number;
  engine_cc: number;
  safety_stars: number;
  body_type: string;
  use_case_tags: string[];
  user_rating: number;
  review_count: number;
  user_reviews: {
    author: string;
    rating: number;
    review: string;
    helpful_votes: number;
  }[];
  range_km?: number;
}

export interface FilterState {
  priceRange: [number, number];
  bodyTypes: string[];
  fuelTypes: string[];
  transmission: string | null;
  minSafetyStars: number;
  useCaseTags: string[];
  searchQuery: string;
}

export interface WeightedPreferences {
  explicit: {
    priceRange: [number, number];
    bodyTypes: string[];
    fuelTypes: string[];
    transmission: string | null;
    minSafetyStars: number;
    useCaseTags: string[];
  };
  implicit: {
    dominantBodyType: string | null;
    avgPrice: number;
    commonTags: string[];
    preferredMakes: string[];
    transmissionPreference: string | null;
  };
  weights: {
    price: number;
    bodyType: number;
    fuelType: number;
    safety: number;
    mileage: number;
    rating: number;
    useCaseTags: number;
  };
}

export interface IntentResult {
  intent: "recommend" | "compare" | "detail" | "filter_adjust" | "opinion" | "off_topic" | "unclear";
  entities: string[];
  confidence: number;
  filters?: Record<string, string | number | string[]>;
  clarification?: string;
}

export interface Recommendation {
  carId: string;
  rank: number;
  matchScore: number;
  reasoning: string;
  topMatchFactors: string[];
}

export interface GuardrailResult {
  safe: boolean;
  sanitizedInput: string;
  reason: "injection" | "rate_limit" | null;
}

export interface AgentInput {
  sessionId: string;
  userMessage?: string;
  filters?: FilterState;
  shortlist?: Car[];
  carSubset?: Car[];
  preferenceWeights?: WeightedPreferences;
  carId?: string;
  carsToCompare?: Car[];
}

export interface AgentOutput {
  success: boolean;
  data: unknown;
  error?: string;
}

export type AgentId = "recommend" | "chat" | "compare" | "summarize";

export interface Message {
  role: "user" | "assistant";
  content: string;
}
