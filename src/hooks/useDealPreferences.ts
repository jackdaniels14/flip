import { useQuery } from "@tanstack/react-query";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuthStore } from "../store/auth";

interface DealPreferences {
  preferredStates?: string[];
  preferredPropertyTypes?: string[];
  maxPrice?: number;
  channels?: Record<string, string[]>;
}

export function useDealPreferences() {
  const firebaseUser = useAuthStore((s) => s.firebaseUser);

  const query = useQuery<DealPreferences | null>({
    queryKey: ["dealPreferences", firebaseUser?.uid],
    queryFn: async () => {
      if (!firebaseUser) return null;
      const snap = await getDoc(
        doc(db, "users", firebaseUser.uid, "notificationPreferences", "preferences")
      );
      return snap.exists() ? (snap.data() as DealPreferences) : null;
    },
    enabled: !!firebaseUser,
  });

  return {
    preferences: query.data ?? null,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
