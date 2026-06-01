"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useShortlistStore, useFilterStore } from "@/lib/store";
import { MarkdownContent } from "@/components/markdown-content";
import { Sparkles, Loader2 } from "lucide-react";

export function AICompare() {
  const { items: shortlistIds, sessionId } = useShortlistStore();
  const filters = useFilterStore();
  const [comparison, setComparison] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runComparison = async () => {
    if (shortlistIds.length < 2) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          carIds: shortlistIds,
          filters: {
            priceRange: filters.priceRange,
            bodyTypes: filters.bodyTypes,
            fuelTypes: filters.fuelTypes,
            transmission: filters.transmission,
            minSafetyStars: filters.minSafetyStars,
            useCaseTags: filters.useCaseTags,
            searchQuery: filters.searchQuery,
          },
        }),
      });
      const data = await res.json();
      if (data.comparison) {
        setComparison(data.comparison);
      }
    } catch {
      setComparison("Unable to generate AI comparison. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (shortlistIds.length < 2) return null;

  return (
    <Card className="mb-6">
      <CardHeader className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm">AI Comparison</CardTitle>
          </div>
          <Button size="sm" onClick={runComparison} disabled={loading}>
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 mr-1" />
            )}
            {comparison ? "Refresh" : "Compare with AI"}
          </Button>
        </div>
      </CardHeader>
      {comparison && (
        <CardContent className="p-4 pt-0">
          <div className="text-sm">
            <MarkdownContent content={comparison} />
          </div>
        </CardContent>
      )}
    </Card>
  );
}
