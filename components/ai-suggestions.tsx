"use client";

import { useEffect, useCallback, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIStore, useFilterStore, useShortlistStore } from "@/lib/store";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import type { Recommendation } from "@/lib/store/ai";

export function AISuggestions() {
  const {
    recommendations,
    isLoadingRecommendations,
    setRecommendations,
    setLoadingRecommendations,
  } = useAIStore();
  const filters = useFilterStore();
  const { items: shortlistIds, sessionId } = useShortlistStore();

  const filtersRef = useRef(filters);
  const shortlistRef = useRef(shortlistIds);
  const sessionRef = useRef(sessionId);

  filtersRef.current = filters;
  shortlistRef.current = shortlistIds;
  sessionRef.current = sessionId;

  const fetchRecommendations = useCallback(async () => {
    const currentFilters = filtersRef.current;
    const currentShortlist = shortlistRef.current;
    const currentSession = sessionRef.current;

    setLoadingRecommendations(true);
    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: currentSession,
          filters: {
            priceRange: currentFilters.priceRange,
            bodyTypes: currentFilters.bodyTypes,
            fuelTypes: currentFilters.fuelTypes,
            transmission: currentFilters.transmission,
            minSafetyStars: currentFilters.minSafetyStars,
            useCaseTags: currentFilters.useCaseTags,
            searchQuery: currentFilters.searchQuery,
          },
          shortlistIds: currentShortlist,
        }),
      });
      const data = await res.json();
      if (data.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch {
      // Silently fail — suggestions are optional
    } finally {
      setLoadingRecommendations(false);
    }
  }, [setLoadingRecommendations, setRecommendations]);

  useEffect(() => {
    const timer = setTimeout(fetchRecommendations, 1000);
    return () => clearTimeout(timer);
  }, [
    filters.priceRange,
    filters.bodyTypes,
    filters.fuelTypes,
    filters.transmission,
    filters.minSafetyStars,
    filters.useCaseTags,
    shortlistIds,
    fetchRecommendations,
  ]);

  if (isLoadingRecommendations) {
    return (
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">AI Picks for You</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">AI Picks for You</span>
        <Badge variant="secondary" className="text-[10px]">Beta</Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {recommendations.slice(0, 3).map((rec) => (
          <RecommendationCard key={rec.carId} rec={rec} />
        ))}
      </div>
    </div>
  );
}

function RecommendationCard({ rec }: { rec: Recommendation }) {
  return (
    <Link href={`/cars/${rec.carId}`}>
      <Card className="hover:border-primary/30 transition-colors cursor-pointer h-full">
        <CardContent className="p-3">
          <div className="flex items-start justify-between mb-1">
            <Badge variant="outline" className="text-[10px]">
              #{rec.rank} Pick
            </Badge>
            <span className="text-xs font-medium text-primary">{rec.matchScore}% match</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{rec.reasoning}</p>
          <div className="flex gap-1 mt-2">
            {rec.topMatchFactors.slice(0, 2).map((f) => (
              <Badge key={f} variant="secondary" className="text-[9px] px-1.5 py-0">{f}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
