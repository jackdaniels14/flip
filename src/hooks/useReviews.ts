import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUserReviews } from "../services/firestore";
import { createReview } from "../services/functions";

export function useUserReviews(userId: string) {
  return useQuery({
    queryKey: ["reviews", userId],
    queryFn: () => getUserReviews(userId),
    enabled: !!userId,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      transactionId: string;
      rating: number;
      title: string;
      text: string;
    }) => createReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
