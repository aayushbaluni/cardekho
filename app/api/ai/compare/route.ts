import { NextRequest, NextResponse } from "next/server";
import { invokeAgent } from "@/lib/agents";
import { buildWeightedPreferences } from "@/lib/agents/chains/preference.chain";
import carsData from "@/data/cars.json";
import type { FilterState, Car } from "@/lib/agents/types";

const USE_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, carIds, filters } = body as {
      sessionId: string;
      carIds: string[];
      filters?: FilterState;
    };

    if (!sessionId || !carIds || carIds.length < 2) {
      return NextResponse.json({ error: "sessionId and at least 2 carIds required" }, { status: 400 });
    }

    let cars: Car[];

    if (USE_SUPABASE) {
      const { createServerClient } = await import("@/lib/supabase/server");
      const supabase = createServerClient();
      const { data } = await supabase.from("cars").select("*").in("id", carIds);
      cars = (data as Car[]) || [];
    } else {
      const allCars = carsData as Car[];
      cars = carIds.map((id) => allCars.find((c) => c.id === id)).filter(Boolean) as Car[];
    }

    if (cars.length < 2) {
      return NextResponse.json({ error: "Could not find the specified cars" }, { status: 404 });
    }

    const defaultFilters: FilterState = filters || {
      priceRange: [0, 60],
      bodyTypes: [],
      fuelTypes: [],
      transmission: null,
      minSafetyStars: 0,
      useCaseTags: [],
      searchQuery: "",
    };

    const preferences = buildWeightedPreferences(defaultFilters, cars);

    const result = await invokeAgent("compare", {
      sessionId,
      shortlist: cars,
      preferenceWeights: preferences,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || "Comparison failed" }, { status: 500 });
    }

    return NextResponse.json({ comparison: result.data });
  } catch (err: unknown) {
    console.error("Compare API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
