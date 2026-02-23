import { Stack } from "expo-router";

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Profile" }} />
      <Stack.Screen name="edit" options={{ title: "Edit Profile" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
      <Stack.Screen name="my-listings" options={{ title: "My Listings" }} />
      <Stack.Screen name="my-offers" options={{ title: "My Offers" }} />
      <Stack.Screen name="transactions" options={{ title: "Transactions" }} />
      <Stack.Screen name="reviews" options={{ title: "Reviews" }} />
      <Stack.Screen name="stripe-onboarding" options={{ title: "Payment Setup" }} />
      <Stack.Screen name="deal-preferences" options={{ title: "Deal Preferences" }} />
    </Stack>
  );
}
