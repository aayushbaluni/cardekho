"use client";

import { useFilterStore, type FilterState } from "@/lib/store";

const SORT_OPTIONS: { value: FilterState["sortBy"]; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "mileage", label: "Best Mileage" },
];

export function SortSelect() {
  const { sortBy, setSortBy } = useFilterStore();

  return (
    <select
      value={sortBy}
      onChange={(e) => setSortBy(e.target.value as FilterState["sortBy"])}
      className="h-9 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
    >
      {SORT_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
