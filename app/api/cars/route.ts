import { NextRequest, NextResponse } from "next/server";
import carsData from "@/data/cars.json";
import type { Car } from "@/lib/agents/types";

const USE_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

async function getFromSupabase(searchParams: URLSearchParams) {
  const { createServerClient } = await import("@/lib/supabase/server");
  const supabase = createServerClient();
  let query = supabase.from("cars").select("*");

  const priceMin = searchParams.get("priceMin");
  const priceMax = searchParams.get("priceMax");
  if (priceMin) query = query.gte("price_lakh", parseFloat(priceMin));
  if (priceMax) query = query.lte("price_lakh", parseFloat(priceMax));

  const bodyTypes = searchParams.get("bodyTypes");
  if (bodyTypes) query = query.in("body_type", bodyTypes.split(","));

  const fuelTypes = searchParams.get("fuelTypes");
  if (fuelTypes) query = query.in("fuel_type", fuelTypes.split(","));

  const transmission = searchParams.get("transmission");
  if (transmission) query = query.eq("transmission", transmission);

  const minSafety = searchParams.get("minSafety");
  if (minSafety) query = query.gte("safety_stars", parseInt(minSafety));

  const useCaseTags = searchParams.get("useCaseTags");
  if (useCaseTags) {
    query = query.overlaps("use_case_tags", useCaseTags.split(","));
  }

  const search = searchParams.get("search");
  if (search) {
    query = query.or(`make.ilike.%${search}%,model.ilike.%${search}%`);
  }

  const sortBy = searchParams.get("sortBy") || "relevance";
  switch (sortBy) {
    case "price_asc":
      query = query.order("price_lakh", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price_lakh", { ascending: false });
      break;
    case "rating":
      query = query.order("user_rating", { ascending: false });
      break;
    case "mileage":
      query = query.order("mileage_kmpl", { ascending: false });
      break;
    default:
      query = query.order("user_rating", { ascending: false });
  }

  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "12");
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);
  return { cars: data || [], page, pageSize, total: count || data?.length || 0 };
}

function getFromLocal(searchParams: URLSearchParams) {
  let cars = carsData as Car[];

  const priceMin = searchParams.get("priceMin");
  const priceMax = searchParams.get("priceMax");
  if (priceMin) cars = cars.filter((c) => c.price_lakh >= parseFloat(priceMin));
  if (priceMax) cars = cars.filter((c) => c.price_lakh <= parseFloat(priceMax));

  const bodyTypes = searchParams.get("bodyTypes");
  if (bodyTypes) {
    const types = bodyTypes.split(",");
    cars = cars.filter((c) => types.includes(c.body_type));
  }

  const fuelTypes = searchParams.get("fuelTypes");
  if (fuelTypes) {
    const types = fuelTypes.split(",");
    cars = cars.filter((c) => types.includes(c.fuel_type));
  }

  const transmission = searchParams.get("transmission");
  if (transmission) cars = cars.filter((c) => c.transmission === transmission);

  const minSafety = searchParams.get("minSafety");
  if (minSafety) cars = cars.filter((c) => c.safety_stars >= parseInt(minSafety));

  const useCaseTags = searchParams.get("useCaseTags");
  if (useCaseTags) {
    const tags = useCaseTags.split(",");
    cars = cars.filter((c) => c.use_case_tags.some((t) => tags.includes(t)));
  }

  const search = searchParams.get("search");
  if (search) {
    const q = search.toLowerCase();
    cars = cars.filter(
      (c) => c.make.toLowerCase().includes(q) || c.model.toLowerCase().includes(q)
    );
  }

  const sortBy = searchParams.get("sortBy") || "relevance";
  switch (sortBy) {
    case "price_asc":
      cars.sort((a, b) => a.price_lakh - b.price_lakh);
      break;
    case "price_desc":
      cars.sort((a, b) => b.price_lakh - a.price_lakh);
      break;
    case "rating":
      cars.sort((a, b) => b.user_rating - a.user_rating);
      break;
    case "mileage":
      cars.sort((a, b) => b.mileage_kmpl - a.mileage_kmpl);
      break;
    default:
      cars.sort((a, b) => b.user_rating - a.user_rating);
  }

  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "12");
  const from = (page - 1) * pageSize;
  const paginated = cars.slice(from, from + pageSize);

  return { cars: paginated, page, pageSize, total: cars.length };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    if (USE_SUPABASE) {
      const result = await getFromSupabase(searchParams);
      return NextResponse.json(result);
    }

    const result = getFromLocal(searchParams);
    return NextResponse.json(result);
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Server error" }, { status: 500 });
  }
}
