import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createConnectAccount,
  getConnectOnboardingLink,
  createPaymentIntent,
  confirmTransaction,
} from "../services/functions";

export function useCreateConnectAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => createConnectAccount({}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useGetConnectOnboardingLink() {
  return useMutation({
    mutationFn: () => getConnectOnboardingLink({}),
  });
}

export function useCreatePaymentIntent() {
  return useMutation({
    mutationFn: (data: { offerId: string }) => createPaymentIntent(data),
  });
}

export function useConfirmTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { transactionId: string }) => confirmTransaction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
