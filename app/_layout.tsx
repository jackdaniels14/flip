import "../global.css";
import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { View, Text } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { useAuthStore } from "../src/store/auth";
import { usePushNotifications } from "../src/hooks/usePushNotifications";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 2,
    },
  },
});

function AuthGate({ children }: { children: React.ReactNode }) {
  const { firebaseUser, initialized } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();
  usePushNotifications();

  useEffect(() => {
    if (!initialized) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!firebaseUser && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (firebaseUser && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [firebaseUser, initialized, segments]);

  if (!initialized) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthGate>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "#fff" },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="listing" options={{ headerShown: false }} />
            <Stack.Screen name="user/[id]" options={{ headerShown: true, title: "Profile" }} />
            <Stack.Screen name="offer/[id]" options={{ headerShown: true, title: "Offer" }} />
            <Stack.Screen name="payment" options={{ headerShown: false }} />
            <Stack.Screen name="review/[transactionId]" options={{ headerShown: true, title: "Leave Review" }} />
          </Stack>
          <StatusBar style="dark" />
        </AuthGate>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
