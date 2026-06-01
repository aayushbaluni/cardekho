import { create } from "zustand";

export interface FilterState {
  priceRange: [number, number];
  bodyTypes: string[];
  fuelTypes: string[];
  transmission: string | null;
  minSafetyStars: number;
  useCaseTags: string[];
  searchQuery: string;
  sortBy: "price_asc" | "price_desc" | "rating" | "mileage" | "relevance";
  page: number;
  pageSize: number;
}

interface FilterActions {
  setPriceRange: (range: [number, number]) => void;
  toggleBodyType: (type: string) => void;
  toggleFuelType: (type: string) => void;
  setTransmission: (t: string | null) => void;
  setMinSafetyStars: (stars: number) => void;
  toggleUseCaseTag: (tag: string) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sort: FilterState["sortBy"]) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
  hasActiveFilters: () => boolean;
}

const DEFAULT_FILTERS: FilterState = {
  priceRange: [0, 60],
  bodyTypes: [],
  fuelTypes: [],
  transmission: null,
  minSafetyStars: 0,
  useCaseTags: [],
  searchQuery: "",
  sortBy: "relevance",
  page: 1,
  pageSize: 12,
};

export const useFilterStore = create<FilterState & FilterActions>((set, get) => ({
  ...DEFAULT_FILTERS,

  setPriceRange: (range) => set({ priceRange: range, page: 1 }),

  toggleBodyType: (type) =>
    set((state) => ({
      bodyTypes: state.bodyTypes.includes(type)
        ? state.bodyTypes.filter((t) => t !== type)
        : [...state.bodyTypes, type],
      page: 1,
    })),

  toggleFuelType: (type) =>
    set((state) => ({
      fuelTypes: state.fuelTypes.includes(type)
        ? state.fuelTypes.filter((t) => t !== type)
        : [...state.fuelTypes, type],
      page: 1,
    })),

  setTransmission: (t) => set({ transmission: t, page: 1 }),

  setMinSafetyStars: (stars) => set({ minSafetyStars: stars, page: 1 }),

  toggleUseCaseTag: (tag) =>
    set((state) => ({
      useCaseTags: state.useCaseTags.includes(tag)
        ? state.useCaseTags.filter((t) => t !== tag)
        : [...state.useCaseTags, tag],
      page: 1,
    })),

  setSearchQuery: (query) => set({ searchQuery: query, page: 1 }),

  setSortBy: (sort) => set({ sortBy: sort, page: 1 }),

  setPage: (page) => set({ page }),

  resetFilters: () => set(DEFAULT_FILTERS),

  hasActiveFilters: () => {
    const state = get();
    return (
      state.priceRange[0] !== 0 ||
      state.priceRange[1] !== 60 ||
      state.bodyTypes.length > 0 ||
      state.fuelTypes.length > 0 ||
      state.transmission !== null ||
      state.minSafetyStars > 0 ||
      state.useCaseTags.length > 0 ||
      state.searchQuery !== ""
    );
  },
}));
