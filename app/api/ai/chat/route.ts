import { NextRequest, NextResponse } from "next/server";
import { invokeAgent } from "@/lib/agents";
import { buildWeightedPreferences } from "@/lib/agents/chains/preference.chain";
import carsData from "@/data/cars.json";
import type { FilterState, Car } from "@/lib/agents/types";

const USE_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

async function getCarsForChat(filters?: FilterState, shortlistIds?: string[]) {
  if (USE_SUPABASE) {
    const { createServerClient } = await import("@/lib/supabase/server");
    const supabase = createServerClient();

    let carQuery = supabase.from("cars").select("*").order("user_rating", { ascending: false }).limit(20);
    if (filters?.bodyTypes?.length) carQuery = carQuery.in("body_type", filters.bodyTypes);
    if (filters?.fuelTypes?.length) carQuery = carQuery.in("fuel_type", filters.fuelTypes);
    const { data: carSubset } = await carQuery;

    let shortlist: Car[] = [];
    if (shortlistIds && shortlistIds.length > 0) {
      const { data } = await supabase.from("cars").select("*").in("id", shortlistIds);
      shortlist = (data as Car[]) || [];
    }

    return { carSubset: (carSubset as Car[]) || [], shortlist };
  }

  // Local JSON fallback
  let cars = (carsData as Car[]).sort((a, b) => b.user_rating - a.user_rating);
  if (filters?.bodyTypes?.length) cars = cars.filter((c) => filters.bodyTypes.includes(c.body_type));
  if (filters?.fuelTypes?.length) cars = cars.filter((c) => filters.fuelTypes.includes(c.fuel_type));
  const carSubset = cars.slice(0, 20);

  const allCars = carsData as Car[];
  const shortlist = (shortlistIds || []).map((id) => allCars.find((c) => c.id === id)).filter(Boolean) as Car[];

  return { carSubset, shortlist };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, message, filters, shortlistIds } = body as {
      sessionId: string;
      message: string;
      filters?: FilterState;
      shortlistIds?: string[];
    };

    if (!sessionId || !message) {
      return NextResponse.json({ error: "sessionId and message required" }, { status: 400 });
    }

    if (message.length > 500) {
      return NextResponse.json({ error: "Message too long (max 500 chars)" }, { status: 400 });
    }

    const { carSubset, shortlist } = await getCarsForChat(filters, shortlistIds);

    const defaultFilters: FilterState = filters || {
      priceRange: [0, 60],
      bodyTypes: [],
      fuelTypes: [],
      transmission: null,
      minSafetyStars: 0,
      useCaseTags: [],
      searchQuery: "",
    };

    const preferences = buildWeightedPreferences(defaultFilters, shortlist);

    const result = await invokeAgent("chat", {
      sessionId,
      userMessage: message,
      filters: defaultFilters,
      shortlist,
      carSubset,
      preferenceWeights: preferences,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || "Chat failed" }, { status: 500 });
    }

    return NextResponse.json({ response: result.data });
  } catch (err: unknown) {
    console.error("Chat API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
