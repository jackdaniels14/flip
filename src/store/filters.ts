import { create } from "zustand";
import { PropertyType } from "../types";

export type SortOption = "newest" | "price_low" | "price_high";

interface FiltersState {
  stateCode: string;
  city: string;
  propertyType: PropertyType | "";
  priceRange: string;
  sort: SortOption;
  searchQuery: string;
}

interface FiltersActions {
  setStateCode: (stateCode: string) => void;
  setCity: (city: string) => void;
  setPropertyType: (propertyType: PropertyType | "") => void;
  setPriceRange: (priceRange: string) => void;
  setSort: (sort: SortOption) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

const initialState: FiltersState = {
  stateCode: "",
  city: "",
  propertyType: "",
  priceRange: "",
  sort: "newest",
  searchQuery: "",
};

export const useFiltersStore = create<FiltersState & FiltersActions>((set) => ({
  ...initialState,
  setStateCode: (stateCode) => set({ stateCode }),
  setCity: (city) => set({ city }),
  setPropertyType: (propertyType) => set({ propertyType }),
  setPriceRange: (priceRange) => set({ priceRange }),
  setSort: (sort) => set({ sort }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  resetFilters: () => set(initialState),
}));
