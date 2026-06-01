"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FilterPanel } from "@/components/filter-panel";
import { useFilterStore } from "@/lib/store";
import { SlidersHorizontal } from "lucide-react";

export function MobileFilters() {
  const [open, setOpen] = useState(false);
  const hasActiveFilters = useFilterStore((s) => s.hasActiveFilters);

  return (
    <div className="lg:hidden">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="relative">
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filters
            {hasActiveFilters() && (
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary" />
            )}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Filters</DialogTitle>
          </DialogHeader>
          <FilterPanel />
          <Button onClick={() => setOpen(false)} className="w-full mt-4">
            Apply Filters
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
