import { Stack } from "expo-router";

export default function ListingLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: "Listing" }} />
      <Stack.Screen name="make-offer" options={{ title: "Make Offer" }} />
      <Stack.Screen name="offers" options={{ title: "Offers" }} />
      <Stack.Screen name="edit" options={{ title: "Edit Listing" }} />
    </Stack>
  );
}
