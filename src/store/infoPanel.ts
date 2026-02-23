import { create } from "zustand";
import { Listing } from "../types";

interface InfoPanelState {
  selectedListing: Listing | null;
  hoveredListing: Listing | null;
  visibleListings: Listing[];
  collapsed: boolean;
}

interface InfoPanelActions {
  setSelectedListing: (listing: Listing | null) => void;
  setHoveredListing: (listing: Listing | null) => void;
  setVisibleListings: (listings: Listing[]) => void;
  toggleCollapsed: () => void;
}

export const useInfoPanelStore = create<InfoPanelState & InfoPanelActions>(
  (set) => ({
    selectedListing: null,
    hoveredListing: null,
    visibleListings: [],
    collapsed: false,
    setSelectedListing: (listing) => set({ selectedListing: listing }),
    setHoveredListing: (listing) => set({ hoveredListing: listing }),
    setVisibleListings: (listings) => set({ visibleListings: listings }),
    toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
  })
);
