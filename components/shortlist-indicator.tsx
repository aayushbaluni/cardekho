"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShortlistStore } from "@/lib/store";
import Link from "next/link";

export function ShortlistIndicator() {
  const items = useShortlistStore((state) => state.items);

  return (
    <Link href="/shortlist">
      <Button variant="outline" size="sm" className="relative">
        <Heart className={`h-4 w-4 mr-1.5 ${items.length > 0 ? "fill-red-500 text-red-500" : ""}`} />
        <span className="hidden sm:inline">Shortlist</span>
        {items.length > 0 && (
          <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
            {items.length}
          </span>
        )}
      </Button>
    </Link>
  );
}
