"use client";

import { useEffect, useState } from "react";
import { useShortlistStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import type { Car } from "@/lib/agents/types";
import { AICompare } from "@/components/ai-compare";

export default function ShortlistPage() {
  const { items, removeFromShortlist, clearShortlist } = useShortlistStore();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchShortlistedCars() {
      if (items.length === 0) {
        setCars([]);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/cars/batch`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: items }),
        });
        const data = await res.json();
        setCars(data.cars || []);
      } catch {
        setCars([]);
      }
      setLoading(false);
    }
    fetchShortlistedCars();
  }, [items]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-sm font-medium">My Shortlist ({items.length})</h1>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearShortlist} className="ml-auto text-destructive">
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Clear All
            </Button>
          )}
        </div>
      </header>

      <div className="container py-6">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Heart className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No cars shortlisted yet</p>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Browse cars and tap the heart icon to add them here
            </p>
            <Link href="/">
              <Button>Explore Cars</Button>
            </Link>
          </div>
        ) : loading ? (
          <div className="space-y-6">
            <div className="h-24 rounded-lg border bg-muted/50 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: items.length }).map((_, i) => (
                <div key={i} className="h-36 rounded-lg border bg-muted/50 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <AICompare />

            {/* Comparison Table */}
            {cars.length >= 2 && (
              <Card>
                <CardContent className="p-0 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="p-3 text-left font-medium text-muted-foreground w-32">Spec</th>
                        {cars.map((car) => (
                          <th key={car.id} className="p-3 text-left font-medium min-w-[160px]">
                            <div>
                              <p className="font-semibold">{car.make} {car.model}</p>
                              <p className="text-xs text-muted-foreground font-normal">{car.variant}</p>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <CompareRow label="Price" values={cars.map((c) => `₹${c.price_lakh}L`)} />
                      <CompareRow label="Body Type" values={cars.map((c) => c.body_type)} />
                      <CompareRow label="Fuel" values={cars.map((c) => c.fuel_type)} />
                      <CompareRow label="Transmission" values={cars.map((c) => c.transmission)} />
                      <CompareRow label="Mileage" values={cars.map((c) => c.fuel_type === "Electric" ? `${c.range_km}km range` : `${c.mileage_kmpl} kmpl`)} />
                      <CompareRow label="Engine" values={cars.map((c) => c.engine_cc > 0 ? `${c.engine_cc}cc` : "Electric")} />
                      <CompareRow label="Safety" values={cars.map((c) => `${c.safety_stars} ★`)} />
                      <CompareRow label="Rating" values={cars.map((c) => `${c.user_rating}/5`)} />
                      <CompareRow label="Use Cases" values={cars.map((c) => c.use_case_tags.join(", "))} />
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            )}

            {/* Individual Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cars.map((car) => (
                <Card key={car.id} className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7 text-destructive"
                    onClick={() => removeFromShortlist(car.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                  <Link href={`/cars/${car.id}`}>
                    <CardContent className="p-4">
                      <p className="font-semibold text-sm">{car.make} {car.model}</p>
                      <p className="text-xs text-muted-foreground">{car.variant}</p>
                      <p className="text-lg font-bold mt-2">₹{car.price_lakh}L</p>
                      <div className="flex gap-1 mt-2 flex-wrap">
                        <Badge variant="outline" className="text-[10px]">{car.fuel_type}</Badge>
                        <Badge variant="outline" className="text-[10px]">{car.transmission}</Badge>
                        <Badge variant="outline" className="text-[10px]">{car.safety_stars}★</Badge>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr className="border-b">
      <td className="p-3 text-muted-foreground font-medium">{label}</td>
      {values.map((val, i) => (
        <td key={i} className="p-3">{val}</td>
      ))}
    </tr>
  );
}
