import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DocumentSnapshot } from "firebase/firestore";
import {
  getListings,
  getListing,
  saveListing,
  unsaveListing,
  getSavedListings,
  isListingSaved,
} from "../services/firestore";
import {
  createListing,
  updateListing,
  publishListing,
  deleteListing,
} from "../services/functions";
import { useFiltersStore } from "../store/filters";
import { useAuthStore } from "../store/auth";

export function useListingFeed() {
  const { stateCode, propertyType, priceRange, sort } = useFiltersStore();

  return useInfiniteQuery({
    queryKey: ["listings", "feed", { stateCode, propertyType, priceRange, sort }],
    queryFn: async ({ pageParam }: { pageParam: DocumentSnapshot | undefined }) => {
      return getListings({
        stateCode: stateCode || undefined,
        propertyType: propertyType || undefined,
        priceRange: priceRange || undefined,
        sort,
        cursor: pageParam,
      });
    },
    initialPageParam: undefined as DocumentSnapshot | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.listings.length > 0 ? lastPage.lastDoc ?? undefined : undefined,
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ["listings", id],
    queryFn: () => getListing(id),
    enabled: !!id,
  });
}

export function useMyListings() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["listings", "mine", user?.id],
    queryFn: () =>
      getListings({ sellerId: user!.id, status: "active" }),
    enabled: !!user,
    select: (data) => data.listings,
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => createListing(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useUpdateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => updateListing(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function usePublishListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { listingId: string }) => publishListing(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { listingId: string }) => deleteListing(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

// ─── Saved Listings ──────────────────────────────────────────────────────────

export function useSavedListings() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["savedListings", user?.id],
    queryFn: () => getSavedListings(user!.id),
    enabled: !!user,
  });
}

export function useIsListingSaved(listingId: string) {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["savedListings", user?.id, listingId],
    queryFn: () => isListingSaved(user!.id, listingId),
    enabled: !!user && !!listingId,
  });
}

export function useToggleSaveListing() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async ({
      listingId,
      isSaved,
    }: {
      listingId: string;
      isSaved: boolean;
    }) => {
      if (!user) throw new Error("Not authenticated");
      if (isSaved) {
        await unsaveListing(user.id, listingId);
      } else {
        await saveListing(user.id, listingId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedListings"] });
    },
  });
}
