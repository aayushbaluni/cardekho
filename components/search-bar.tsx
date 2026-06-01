"use client";

import { useFilterStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useCallback, useState } from "react";

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useFilterStore();
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const handleSearch = useCallback(
    (value: string) => {
      setLocalQuery(value);
      const timeout = setTimeout(() => setSearchQuery(value), 300);
      return () => clearTimeout(timeout);
    },
    [setSearchQuery]
  );

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Search by make or model..."
        value={localQuery}
        onChange={(e) => handleSearch(e.target.value)}
        className="pl-10"
      />
    </div>
  );
}
