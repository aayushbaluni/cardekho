import { NextRequest, NextResponse } from "next/server";
import { invokeAgent } from "@/lib/agents";
import { buildWeightedPreferences } from "@/lib/agents/chains/preference.chain";
import carsData from "@/data/cars.json";
import type { FilterState, Car } from "@/lib/agents/types";

const USE_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

async function getCarsFromSource(filters: FilterState, shortlistIds: string[]) {
  if (USE_SUPABASE) {
    const { createServerClient } = await import("@/lib/supabase/server");
    const supabase = createServerClient();

    let query = supabase.from("cars").select("*");
    if (filters.priceRange[0] > 0) query = query.gte("price_lakh", filters.priceRange[0]);
    if (filters.priceRange[1] < 60) query = query.lte("price_lakh", filters.priceRange[1]);
    if (filters.bodyTypes.length > 0) query = query.in("body_type", filters.bodyTypes);
    if (filters.fuelTypes.length > 0) query = query.in("fuel_type", filters.fuelTypes);
    if (filters.transmission) query = query.eq("transmission", filters.transmission);
    if (filters.minSafetyStars > 0) query = query.gte("safety_stars", filters.minSafetyStars);

    const { data: carSubset } = await query;

    let shortlist: Car[] = [];
    if (shortlistIds.length > 0) {
      const { data } = await supabase.from("cars").select("*").in("id", shortlistIds);
      shortlist = (data as Car[]) || [];
    }

    return { carSubset: (carSubset as Car[]) || [], shortlist };
  }

  // Local JSON fallback
  let cars = carsData as Car[];
  if (filters.priceRange[0] > 0) cars = cars.filter((c) => c.price_lakh >= filters.priceRange[0]);
  if (filters.priceRange[1] < 60) cars = cars.filter((c) => c.price_lakh <= filters.priceRange[1]);
  if (filters.bodyTypes.length > 0) cars = cars.filter((c) => filters.bodyTypes.includes(c.body_type));
  if (filters.fuelTypes.length > 0) cars = cars.filter((c) => filters.fuelTypes.includes(c.fuel_type));
  if (filters.transmission) cars = cars.filter((c) => c.transmission === filters.transmission);
  if (filters.minSafetyStars > 0) cars = cars.filter((c) => c.safety_stars >= filters.minSafetyStars);

  const allCars = carsData as Car[];
  const shortlist = shortlistIds.map((id) => allCars.find((c) => c.id === id)).filter(Boolean) as Car[];

  return { carSubset: cars, shortlist };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, filters, shortlistIds } = body as {
      sessionId: string;
      filters: FilterState;
      shortlistIds: string[];
    };

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId required" }, { status: 400 });
    }

    const { carSubset, shortlist } = await getCarsFromSource(filters, shortlistIds || []);
    const preferences = buildWeightedPreferences(filters, shortlist);

    const result = await invokeAgent("recommend", {
      sessionId,
      filters,
      shortlist,
      carSubset,
      preferenceWeights: preferences,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || "Recommendation failed" }, { status: 500 });
    }

    return NextResponse.json({ recommendations: result.data });
  } catch (err: unknown) {
    console.error("Recommend API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
