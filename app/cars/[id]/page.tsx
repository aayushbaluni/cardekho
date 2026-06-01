import { CarDetail } from "@/components/car-detail";
import { notFound } from "next/navigation";
import carsData from "@/data/cars.json";
import type { Car } from "@/lib/agents/types";

const USE_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

interface Props {
  params: { id: string };
}

export default async function CarDetailPage({ params }: Props) {
  if (USE_SUPABASE) {
    const { createServerClient } = await import("@/lib/supabase/server");
    const supabase = createServerClient();
    const { data: car, error } = await supabase
      .from("cars")
      .select("*")
      .eq("id", params.id)
      .single();

    if (error || !car) {
      notFound();
    }

    const { data: similar } = await supabase
      .from("cars")
      .select("*")
      .eq("body_type", car.body_type)
      .neq("id", car.id)
      .gte("price_lakh", car.price_lakh - 5)
      .lte("price_lakh", car.price_lakh + 5)
      .limit(4);

    return <CarDetail car={car} similarCars={similar || []} />;
  }

  // Local JSON fallback
  const allCars = carsData as Car[];
  const car = allCars.find((c) => c.id === params.id);

  if (!car) {
    notFound();
  }

  const similar = allCars
    .filter(
      (c) =>
        c.body_type === car.body_type &&
        c.id !== car.id &&
        c.price_lakh >= car.price_lakh - 5 &&
        c.price_lakh <= car.price_lakh + 5
    )
    .slice(0, 4);

  return <CarDetail car={car} similarCars={similar} />;
}
