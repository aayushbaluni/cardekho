import { createServerClient } from "./server";
import carsData from "../../data/cars.json";

export async function seedCars() {
  const supabase = createServerClient();

  const { count } = await supabase
    .from("cars")
    .select("*", { count: "exact", head: true });

  if (count && count > 0) {
    console.log(`Cars table already has ${count} records. Skipping seed.`);
    return { seeded: false, count };
  }

  const { error } = await supabase.from("cars").insert(
    carsData.map((car) => ({
      id: car.id,
      make: car.make,
      model: car.model,
      variant: car.variant,
      price_lakh: car.price_lakh,
      fuel_type: car.fuel_type,
      transmission: car.transmission,
      mileage_kmpl: car.mileage_kmpl,
      engine_cc: car.engine_cc,
      safety_stars: car.safety_stars,
      body_type: car.body_type,
      use_case_tags: car.use_case_tags,
      user_rating: car.user_rating,
      review_count: car.review_count,
      user_reviews: car.user_reviews,
      range_km: car.range_km || null,
    }))
  );

  if (error) {
    console.error("Seed error:", error);
    throw error;
  }

  console.log(`Seeded ${carsData.length} cars successfully.`);
  return { seeded: true, count: carsData.length };
}
