import { NextRequest, NextResponse } from "next/server";
import carsData from "@/data/cars.json";
import type { Car } from "@/lib/agents/types";

const USE_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

export async function POST(request: NextRequest) {
  try {
    const { ids } = await request.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ cars: [] });
    }

    if (USE_SUPABASE) {
      const { createServerClient } = await import("@/lib/supabase/server");
      const supabase = createServerClient();
      const { data, error } = await supabase
        .from("cars")
        .select("*")
        .in("id", ids);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const ordered = ids
        .map((id: string) => data?.find((car) => car.id === id))
        .filter(Boolean);

      return NextResponse.json({ cars: ordered });
    }

    // Local JSON fallback
    const allCars = carsData as Car[];
    const ordered = ids
      .map((id: string) => allCars.find((car) => car.id === id))
      .filter(Boolean);

    return NextResponse.json({ cars: ordered });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
