"use client";

import { useEffect, useState, useCallback } from "react";
import { useFilterStore } from "@/lib/store";
import { CarCard } from "@/components/car-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Car } from "@/lib/agents/types";
import { Loader2 } from "lucide-react";

export function CarGrid() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const {
    priceRange,
    bodyTypes,
    fuelTypes,
    transmission,
    minSafetyStars,
    useCaseTags,
    searchQuery,
    sortBy,
    page,
    pageSize,
    setPage,
  } = useFilterStore();

  const fetchCars = useCallback(async (pageNum: number, append: boolean = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);

    const params = new URLSearchParams();
    if (priceRange[0] > 0) params.set("priceMin", priceRange[0].toString());
    if (priceRange[1] < 60) params.set("priceMax", priceRange[1].toString());
    if (bodyTypes.length > 0) params.set("bodyTypes", bodyTypes.join(","));
    if (fuelTypes.length > 0) params.set("fuelTypes", fuelTypes.join(","));
    if (transmission) params.set("transmission", transmission);
    if (minSafetyStars > 0) params.set("minSafety", minSafetyStars.toString());
    if (useCaseTags.length > 0) params.set("useCaseTags", useCaseTags.join(","));
    if (searchQuery) params.set("search", searchQuery);
    params.set("sortBy", sortBy);
    params.set("page", pageNum.toString());
    params.set("pageSize", pageSize.toString());

    try {
      const res = await fetch(`/api/cars?${params.toString()}`);
      const data = await res.json();
      if (append) {
        setCars((prev) => [...prev, ...(data.cars || [])]);
      } else {
        setCars(data.cars || []);
      }
      setHasMore((data.cars || []).length === pageSize);
    } catch {
      if (!append) setCars([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [priceRange, bodyTypes, fuelTypes, transmission, minSafetyStars, useCaseTags, searchQuery, sortBy, pageSize]);

  useEffect(() => {
    setCars([]);
    setPage(1);
    fetchCars(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceRange, bodyTypes, fuelTypes, transmission, minSafetyStars, useCaseTags, searchQuery, sortBy]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchCars(nextPage, true);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (cars.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg font-medium text-muted-foreground">No cars match your filters</p>
        <p className="text-sm text-muted-foreground mt-1">Try adjusting your criteria or reset filters</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">{cars.length} cars found</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} />
        ))}
      </div>
      {hasMore && (
        <div className="flex justify-center pt-4">
          <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
            {loadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}
