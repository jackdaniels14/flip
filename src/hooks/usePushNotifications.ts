import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "../store/auth";
import { registerPushToken } from "../services/functions";

export function usePushNotifications() {
  const firebaseUser = useAuthStore((s) => s.firebaseUser);
  const router = useRouter();
  const registered = useRef(false);

  useEffect(() => {
    if (!firebaseUser || registered.current) return;
    if (Platform.OS === "web") return; // expo-notifications not supported on web

    let responseSubscription: { remove: () => void } | null = null;

    (async () => {
      try {
        const Notifications = await import("expo-notifications");

        const { status: existingStatus } =
          await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== "granted") {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }

        if (finalStatus !== "granted") return;

        const tokenData = await Notifications.getExpoPushTokenAsync();
        const token = tokenData.data;

        await registerPushToken({ token });
        registered.current = true;

        // Handle notification taps
        responseSubscription =
          Notifications.addNotificationResponseReceivedListener((response) => {
            const data = response.notification.request.content.data as Record<
              string,
              string
            >;
            if (data?.screen === "listing" && data?.listingId) {
              router.push(`/listing/${data.listingId}`);
            } else if (data?.screen === "offer" && data?.offerId) {
              router.push(`/offer/${data.offerId}`);
            }
          });
      } catch (error) {
        console.warn("Push notification setup failed:", error);
      }
    })();

    return () => {
      responseSubscription?.remove();
    };
  }, [firebaseUser]);
}
