import { NextRequest, NextResponse } from "next/server";
import { invokeAgent } from "@/lib/agents";
import { buildWeightedPreferences } from "@/lib/agents/chains/preference.chain";
import carsData from "@/data/cars.json";
import type { FilterState, Car } from "@/lib/agents/types";

const USE_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

const defaultFilters: FilterState = {
  priceRange: [0, 60],
  bodyTypes: [],
  fuelTypes: [],
  transmission: null,
  minSafetyStars: 0,
  useCaseTags: [],
  searchQuery: "",
};

async function getCarById(carId: string): Promise<Car | null> {
  if (USE_SUPABASE) {
    const { createServerClient } = await import("@/lib/supabase/server");
    const supabase = createServerClient();
    const { data } = await supabase.from("cars").select("*").eq("id", carId).single();
    return (data as Car) || null;
  }

  const allCars = carsData as Car[];
  return allCars.find((c) => c.id === carId) || null;
}

async function getShortlistCars(shortlistIds: string[]): Promise<Car[]> {
  if (shortlistIds.length === 0) return [];

  if (USE_SUPABASE) {
    const { createServerClient } = await import("@/lib/supabase/server");
    const supabase = createServerClient();
    const { data } = await supabase.from("cars").select("*").in("id", shortlistIds);
    return (data as Car[]) || [];
  }

  const allCars = carsData as Car[];
  return shortlistIds.map((id) => allCars.find((c) => c.id === id)).filter(Boolean) as Car[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, carId, filters, shortlistIds } = body as {
      sessionId: string;
      carId: string;
      filters?: FilterState;
      shortlistIds?: string[];
    };

    if (!sessionId || !carId) {
      return NextResponse.json({ error: "sessionId and carId required" }, { status: 400 });
    }

    const car = await getCarById(carId);
    if (!car) {
      return NextResponse.json({ error: "Car not found" }, { status: 404 });
    }

    const resolvedFilters = filters || defaultFilters;
    const shortlist = await getShortlistCars(shortlistIds || []);
    const preferenceWeights = buildWeightedPreferences(resolvedFilters, shortlist);

    const result = await invokeAgent("summarize", {
      sessionId,
      carSubset: [car],
      preferenceWeights,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || "Summarization failed" }, { status: 500 });
    }

    return NextResponse.json({ summary: result.data });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
