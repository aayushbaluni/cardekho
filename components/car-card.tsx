"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Fuel, Gauge, Shield, Star } from "lucide-react";
import { useShortlistStore } from "@/lib/store";
import type { Car } from "@/lib/agents/types";
import Link from "next/link";

interface CarCardProps {
  car: Car;
}

export function CarCard({ car }: CarCardProps) {
  const { addToShortlist, removeFromShortlist, isShortlisted } = useShortlistStore();
  const shortlisted = isShortlisted(car.id);

  const handleShortlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (shortlisted) {
      removeFromShortlist(car.id);
    } else {
      addToShortlist(car.id);
    }
  };

  return (
    <Link href={`/cars/${car.id}`}>
      <Card className="group h-full transition-all hover:shadow-md hover:border-primary/20">
        {/* Header with image placeholder */}
        <div className="relative h-40 bg-gradient-to-br from-muted to-muted/50 rounded-t-lg flex items-center justify-center">
          <div className="text-center">
            <p className="text-2xl font-bold text-muted-foreground/40">{car.make.charAt(0)}</p>
            <p className="text-xs text-muted-foreground/60">{car.body_type}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm"
            onClick={handleShortlist}
          >
            <Heart className={`h-4 w-4 ${shortlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
          </Button>
          <Badge className="absolute top-2 left-2" variant="secondary">
            {car.fuel_type}
          </Badge>
        </div>

        <CardContent className="p-4 space-y-3">
          {/* Title and Price */}
          <div>
            <h3 className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">
              {car.make} {car.model}
            </h3>
            <p className="text-xs text-muted-foreground">{car.variant}</p>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold">₹{car.price_lakh}L</span>
            <div className="flex items-center gap-0.5">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-medium">{car.user_rating}</span>
            </div>
          </div>

          {/* Key Specs */}
          <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Fuel className="h-3 w-3" />
              <span>{car.fuel_type === "Electric" ? `${car.range_km}km` : `${car.mileage_kmpl}kmpl`}</span>
            </div>
            <div className="flex items-center gap-1">
              <Gauge className="h-3 w-3" />
              <span>{car.transmission === "Automatic" ? "AT" : "MT"}</span>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              <span>{car.safety_stars}★</span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0">
          <div className="flex flex-wrap gap-1">
            {car.use_case_tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0">
                {tag}
              </Badge>
            ))}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
