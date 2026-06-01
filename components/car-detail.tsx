"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CarCard } from "@/components/car-card";
import { useShortlistStore } from "@/lib/store";
import type { Car } from "@/lib/agents/types";
import {
  Heart,
  ArrowLeft,
  Fuel,
  Gauge,
  Shield,
  Star,
  Settings2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface CarDetailProps {
  car: Car;
  similarCars: Car[];
}

export function CarDetail({ car, similarCars }: CarDetailProps) {
  const { addToShortlist, removeFromShortlist, isShortlisted } = useShortlistStore();
  const shortlisted = isShortlisted(car.id);
  const [activeTab, setActiveTab] = useState<"specs" | "reviews">("specs");

  const handleShortlist = () => {
    if (shortlisted) removeFromShortlist(car.id);
    else addToShortlist(car.id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-sm font-medium truncate">
            {car.make} {car.model} {car.variant}
          </h1>
        </div>
      </header>

      <div className="container py-6 space-y-8">
        {/* Hero Section */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-64 md:h-80 bg-gradient-to-br from-muted to-muted/50 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <p className="text-5xl font-bold text-muted-foreground/30">{car.make.charAt(0)}{car.model.charAt(0)}</p>
              <p className="text-sm text-muted-foreground/50 mt-2">{car.body_type}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">{car.make}</p>
              <h2 className="text-2xl font-bold">{car.model} {car.variant}</h2>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">₹{car.price_lakh}L</span>
              <span className="text-sm text-muted-foreground">Ex-showroom</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{car.user_rating}</span>
              </div>
              <span className="text-sm text-muted-foreground">({car.review_count} reviews)</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {car.use_case_tags.map((tag) => (
                <Badge key={tag} variant="secondary">{tag}</Badge>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <Button onClick={handleShortlist} variant={shortlisted ? "default" : "outline"} className="flex-1">
                <Heart className={`h-4 w-4 mr-2 ${shortlisted ? "fill-white" : ""}`} />
                {shortlisted ? "Shortlisted" : "Add to Shortlist"}
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Specs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Fuel className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Fuel</p>
                <p className="font-medium text-sm">{car.fuel_type}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Gauge className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Mileage</p>
                <p className="font-medium text-sm">
                  {car.fuel_type === "Electric" ? `${car.range_km} km range` : `${car.mileage_kmpl} kmpl`}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Settings2 className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Transmission</p>
                <p className="font-medium text-sm">{car.transmission}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Safety</p>
                <p className="font-medium text-sm">{car.safety_stars} ★ NCAP</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs: Specs / Reviews */}
        <div>
          <div className="flex gap-4 border-b">
            <button
              className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "specs" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
              onClick={() => setActiveTab("specs")}
            >
              Specifications
            </button>
            <button
              className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "reviews" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
              onClick={() => setActiveTab("reviews")}
            >
              Reviews ({car.review_count})
            </button>
          </div>

          <div className="pt-4">
            {activeTab === "specs" && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <SpecRow label="Make" value={car.make} />
                  <SpecRow label="Model" value={car.model} />
                  <SpecRow label="Variant" value={car.variant} />
                  <SpecRow label="Price" value={`₹${car.price_lakh} Lakh`} />
                  <SpecRow label="Body Type" value={car.body_type} />
                </div>
                <div className="space-y-3">
                  <SpecRow label="Fuel Type" value={car.fuel_type} />
                  <SpecRow label="Transmission" value={car.transmission} />
                  <SpecRow label="Mileage" value={car.fuel_type === "Electric" ? "N/A (Electric)" : `${car.mileage_kmpl} kmpl`} />
                  <SpecRow label="Engine" value={car.engine_cc > 0 ? `${car.engine_cc} cc` : "Electric Motor"} />
                  {car.range_km && <SpecRow label="Range" value={`${car.range_km} km`} />}
                  <SpecRow label="Safety Rating" value={`${car.safety_stars} / 5 Stars`} />
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-4">
                {car.user_reviews.map((review, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{review.author}</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs">{review.rating}/5</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{review.review}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {review.helpful_votes} people found this helpful
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Similar Cars */}
        {similarCars.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Similar Cars</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {similarCars.map((c) => (
                <CarCard key={c.id} car={c} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-dashed">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
