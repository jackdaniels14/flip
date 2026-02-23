import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getOffer,
  getOffersForListing,
  getUserOffers,
} from "../services/firestore";
import {
  createOffer,
  respondToOffer,
  cancelOffer,
} from "../services/functions";
import { useAuthStore } from "../store/auth";

export function useOffer(offerId: string) {
  return useQuery({
    queryKey: ["offers", offerId],
    queryFn: () => getOffer(offerId),
    enabled: !!offerId,
  });
}

export function useListingOffers(listingId: string) {
  return useQuery({
    queryKey: ["offers", "listing", listingId],
    queryFn: () => getOffersForListing(listingId),
    enabled: !!listingId,
  });
}

export function useMyOffers(role: "buyer" | "seller") {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["offers", "mine", role, user?.id],
    queryFn: () => getUserOffers(user!.id, role),
    enabled: !!user,
  });
}

export function useCreateOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      listingId: string;
      offerAmount: number;
      message: string;
    }) => createOffer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
    },
  });
}

export function useRespondToOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      offerId: string;
      action: "accept" | "reject" | "counter";
      counterAmount?: number;
      message?: string;
    }) => respondToOffer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
    },
  });
}

export function useCancelOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { offerId: string }) => cancelOffer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
    },
  });
}
