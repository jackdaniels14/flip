import { Stack } from "expo-router";

export default function PaymentLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="[offerId]" options={{ title: "Payment" }} />
      <Stack.Screen name="success" options={{ title: "Payment Success" }} />
    </Stack>
  );
}
