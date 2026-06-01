import { NextResponse } from "next/server";
import { seedCars } from "@/lib/supabase/seed";

export async function POST() {
  try {
    const result = await seedCars();
    return NextResponse.json(result);
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Seed failed" },
      { status: 500 }
    );
  }
}
