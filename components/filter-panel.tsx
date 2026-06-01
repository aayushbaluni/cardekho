"use client";

import { useFilterStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Star, RotateCcw } from "lucide-react";

const BODY_TYPES = ["Hatchback", "Sedan", "SUV", "MUV"];
const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "CNG"];
const USE_CASE_TAGS = ["city", "highway", "budget", "premium", "safety", "family", "first-car", "comfort", "electric", "offroad"];

export function FilterPanel() {
  const {
    priceRange,
    bodyTypes,
    fuelTypes,
    transmission,
    minSafetyStars,
    useCaseTags,
    setPriceRange,
    toggleBodyType,
    toggleFuelType,
    setTransmission,
    setMinSafetyStars,
    toggleUseCaseTag,
    resetFilters,
    hasActiveFilters,
  } = useFilterStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Filters</h2>
        {hasActiveFilters() && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 px-2 text-xs">
            <RotateCcw className="mr-1 h-3 w-3" />
            Reset
          </Button>
        )}
      </div>

      <Separator />

      {/* Price Range */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Budget</h3>
        <Slider
          value={priceRange}
          onValueChange={(val) => setPriceRange(val as [number, number])}
          min={0}
          max={60}
          step={1}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>₹{priceRange[0]}L</span>
          <span>₹{priceRange[1]}L</span>
        </div>
      </div>

      <Separator />

      {/* Body Type */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Body Type</h3>
        <div className="flex flex-wrap gap-2">
          {BODY_TYPES.map((type) => (
            <Badge
              key={type}
              variant={bodyTypes.includes(type) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleBodyType(type)}
            >
              {type}
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      {/* Fuel Type */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Fuel Type</h3>
        <div className="flex flex-wrap gap-2">
          {FUEL_TYPES.map((type) => (
            <Badge
              key={type}
              variant={fuelTypes.includes(type) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleFuelType(type)}
            >
              {type}
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      {/* Transmission */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Transmission</h3>
        <div className="flex gap-2">
          {["Manual", "Automatic"].map((t) => (
            <Badge
              key={t}
              variant={transmission === t ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setTransmission(transmission === t ? null : t)}
            >
              {t}
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      {/* Safety Rating */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Min Safety Rating</h3>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setMinSafetyStars(minSafetyStars === star ? 0 : star)}
              className="p-1"
            >
              <Star
                className={`h-5 w-5 ${star <= minSafetyStars ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
              />
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Use Case Tags */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Use Case</h3>
        <div className="flex flex-wrap gap-2">
          {USE_CASE_TAGS.map((tag) => (
            <Badge
              key={tag}
              variant={useCaseTags.includes(tag) ? "default" : "outline"}
              className="cursor-pointer text-xs"
              onClick={() => toggleUseCaseTag(tag)}
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
