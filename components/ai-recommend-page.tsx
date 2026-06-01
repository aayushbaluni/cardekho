"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { useShortlistStore } from "@/lib/store";
import { MarkdownContent } from "@/components/markdown-content";
import {
  Sparkles,
  ArrowLeft,
  Loader2,
  Star,
  Heart,
  Fuel,
  Shield,
  Gauge,
} from "lucide-react";
import Link from "next/link";

interface Recommendation {
  carId: string;
  rank: number;
  matchScore: number;
  reasoning: string;
  topMatchFactors: string[];
}

interface CarInfo {
  id: string;
  make: string;
  model: string;
  variant: string;
  price_lakh: number;
  fuel_type: string;
  transmission: string;
  mileage_kmpl: number;
  safety_stars: number;
  body_type: string;
  user_rating: number;
  range_km?: number;
  use_case_tags: string[];
}

const BODY_TYPES = ["Hatchback", "Sedan", "SUV", "MUV"];
const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "CNG"];
const USE_CASES = [
  { id: "city", label: "City Driving", emoji: "🏙️" },
  { id: "highway", label: "Highway Cruising", emoji: "🛣️" },
  { id: "family", label: "Family Car", emoji: "👨‍👩‍👧‍👦" },
  { id: "first-car", label: "First Car", emoji: "🎓" },
  { id: "budget", label: "Budget Friendly", emoji: "💰" },
  { id: "premium", label: "Premium Feel", emoji: "✨" },
  { id: "safety", label: "Safety First", emoji: "🛡️" },
  { id: "comfort", label: "Comfort Priority", emoji: "🛋️" },
  { id: "offroad", label: "Off-road", emoji: "⛰️" },
  { id: "electric", label: "Go Electric", emoji: "⚡" },
];

export function AIRecommendPage() {
  const { sessionId, addToShortlist, isShortlisted } = useShortlistStore();
  const [step, setStep] = useState<"preferences" | "results">("preferences");
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [carDetails, setCarDetails] = useState<Record<string, CarInfo>>({});

  // Preference state
  const [budget, setBudget] = useState<[number, number]>([5, 30]);
  const [selectedBodyTypes, setSelectedBodyTypes] = useState<string[]>([]);
  const [selectedFuelTypes, setSelectedFuelTypes] = useState<string[]>([]);
  const [selectedUseCases, setSelectedUseCases] = useState<string[]>([]);
  const [minSafety, setMinSafety] = useState(0);
  const [transmission, setTransmission] = useState<string | null>(null);

  const toggleItem = (list: string[], item: string, setter: (v: string[]) => void) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const getRecommendations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          filters: {
            priceRange: budget,
            bodyTypes: selectedBodyTypes,
            fuelTypes: selectedFuelTypes,
            transmission,
            minSafetyStars: minSafety,
            useCaseTags: selectedUseCases,
            searchQuery: "",
          },
          shortlistIds: [],
        }),
      });
      const data = await res.json();

      if (data.recommendations && data.recommendations.length > 0) {
        setRecommendations(data.recommendations);

        // Fetch car details for the recommended cars
        const carIds = data.recommendations.map((r: Recommendation) => r.carId);
        const detailRes = await fetch("/api/cars/batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: carIds }),
        });
        const detailData = await detailRes.json();
        const detailMap: Record<string, CarInfo> = {};
        (detailData.cars || []).forEach((car: CarInfo) => {
          detailMap[car.id] = car;
        });
        setCarDetails(detailMap);
        setStep("results");
      }
    } catch {
      // handle error silently
    } finally {
      setLoading(false);
    }
  }, [sessionId, budget, selectedBodyTypes, selectedFuelTypes, transmission, minSafety, selectedUseCases]);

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
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h1 className="text-sm font-medium">AI Car Finder</h1>
          </div>
        </div>
      </header>

      <div className="container max-w-3xl py-8">
        {step === "preferences" && (
          <div className="space-y-8">
            {/* Hero */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 bg-primary/5 px-4 py-2 rounded-full">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-primary">AI-Powered</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                Not sure what to buy?
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Tell us what matters to you, and our AI will find the perfect cars from our database of 100+ options.
              </p>
            </div>

            {/* Budget */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">What&apos;s your budget?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Slider
                  value={budget}
                  onValueChange={(val) => setBudget(val as [number, number])}
                  min={3}
                  max={60}
                  step={1}
                />
                <div className="flex justify-between text-sm">
                  <span className="font-medium">₹{budget[0]} Lakh</span>
                  <span className="font-medium">₹{budget[1]} Lakh</span>
                </div>
              </CardContent>
            </Card>

            {/* Body Type */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">What type of car?</CardTitle>
                <p className="text-xs text-muted-foreground">Select all that interest you</p>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {BODY_TYPES.map((type) => (
                    <Badge
                      key={type}
                      variant={selectedBodyTypes.includes(type) ? "default" : "outline"}
                      className="cursor-pointer text-sm py-1.5 px-3"
                      onClick={() => toggleItem(selectedBodyTypes, type, setSelectedBodyTypes)}
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Fuel Type */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Fuel preference?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {FUEL_TYPES.map((type) => (
                    <Badge
                      key={type}
                      variant={selectedFuelTypes.includes(type) ? "default" : "outline"}
                      className="cursor-pointer text-sm py-1.5 px-3"
                      onClick={() => toggleItem(selectedFuelTypes, type, setSelectedFuelTypes)}
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Transmission */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Transmission?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  {["Manual", "Automatic"].map((t) => (
                    <Badge
                      key={t}
                      variant={transmission === t ? "default" : "outline"}
                      className="cursor-pointer text-sm py-1.5 px-3"
                      onClick={() => setTransmission(transmission === t ? null : t)}
                    >
                      {t}
                    </Badge>
                  ))}
                  <Badge
                    variant={transmission === null ? "default" : "outline"}
                    className="cursor-pointer text-sm py-1.5 px-3"
                    onClick={() => setTransmission(null)}
                  >
                    No preference
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Safety */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Minimum safety rating?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setMinSafety(star)}
                      className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                        minSafety === star
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-input hover:bg-accent"
                      }`}
                    >
                      {star === 0 ? "Any" : `${star}★+`}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Use Cases */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">What matters most to you?</CardTitle>
                <p className="text-xs text-muted-foreground">Pick up to 3 priorities</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {USE_CASES.map((uc) => (
                    <button
                      key={uc.id}
                      onClick={() => {
                        if (selectedUseCases.includes(uc.id)) {
                          setSelectedUseCases(selectedUseCases.filter((i) => i !== uc.id));
                        } else if (selectedUseCases.length < 3) {
                          setSelectedUseCases([...selectedUseCases, uc.id]);
                        }
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors text-left ${
                        selectedUseCases.includes(uc.id)
                          ? "bg-primary/5 border-primary text-primary"
                          : "border-input hover:bg-accent"
                      }`}
                    >
                      <span>{uc.emoji}</span>
                      <span>{uc.label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* CTA */}
            <div className="pt-4">
              <Button
                size="lg"
                className="w-full text-base"
                onClick={getRecommendations}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Finding your perfect cars...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Get AI Recommendations
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {step === "results" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Your AI Picks</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Based on your preferences, here are the top matches from our database
                </p>
              </div>
              <Button variant="outline" onClick={() => setStep("preferences")}>
                Adjust Preferences
              </Button>
            </div>

            <div className="space-y-4">
              {recommendations.map((rec) => {
                const car = carDetails[rec.carId];
                if (!car) return null;

                return (
                  <Card key={rec.carId} className="overflow-hidden">
                    <div className="flex flex-col sm:flex-row">
                      {/* Rank indicator */}
                      <div className="sm:w-16 bg-primary/5 flex items-center justify-center py-3 sm:py-0">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-primary">#{rec.rank}</p>
                          <p className="text-[10px] text-muted-foreground">PICK</p>
                        </div>
                      </div>

                      <CardContent className="flex-1 p-4 sm:p-5">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="space-y-1">
                            <Link href={`/cars/${car.id}`} className="hover:text-primary transition-colors">
                              <h3 className="font-semibold text-lg">
                                {car.make} {car.model}
                              </h3>
                            </Link>
                            <p className="text-sm text-muted-foreground">{car.variant}</p>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-xl font-bold">₹{car.price_lakh}L</p>
                              <div className="flex items-center gap-1 justify-end">
                                <span className="text-xs font-medium text-primary">{rec.matchScore}% match</span>
                              </div>
                            </div>
                            <Button
                              variant={isShortlisted(car.id) ? "default" : "outline"}
                              size="icon"
                              className="h-9 w-9"
                              onClick={() => addToShortlist(car.id)}
                            >
                              <Heart className={`h-4 w-4 ${isShortlisted(car.id) ? "fill-white" : ""}`} />
                            </Button>
                          </div>
                        </div>

                        {/* Specs row */}
                        <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Fuel className="h-3 w-3" />
                            {car.fuel_type}
                          </span>
                          <span className="flex items-center gap-1">
                            <Gauge className="h-3 w-3" />
                            {car.fuel_type === "Electric" ? `${car.range_km}km range` : `${car.mileage_kmpl} kmpl`}
                          </span>
                          <span className="flex items-center gap-1">
                            <Shield className="h-3 w-3" />
                            {car.safety_stars}★
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {car.user_rating}/5
                          </span>
                        </div>

                        {/* AI reasoning */}
                        <div className="mt-3 p-3 bg-primary/5 rounded-lg">
                          <MarkdownContent content={rec.reasoning} />
                        </div>

                        {/* Match factors */}
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {rec.topMatchFactors.map((factor) => (
                            <Badge key={factor} variant="secondary" className="text-[10px]">
                              {factor}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                );
              })}
            </div>

            <Separator />

            <div className="text-center space-y-3 py-4">
              <p className="text-sm text-muted-foreground">
                Found something you like? Add it to your shortlist or explore more.
              </p>
              <div className="flex gap-3 justify-center">
                <Link href="/shortlist">
                  <Button variant="outline">View Shortlist</Button>
                </Link>
                <Link href="/">
                  <Button>Explore All Cars</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
