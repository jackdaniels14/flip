import { View, Text } from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { Button, DealProgress } from "../../src/components/common";

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const { transactionId } = useLocalSearchParams<{ transactionId?: string }>();

  return (
    <>
      <Stack.Screen options={{ title: "Payment Success", headerShown: true }} />
      <View className="flex-1 bg-white">
        <DealProgress currentStep="signing" />

        <View className="flex-1 px-6 justify-center items-center">
          <Text className="text-6xl mb-4">🎉</Text>
          <Text className="text-3xl font-bold text-dark-900 text-center mb-2">
            Payment Successful!
          </Text>
          <Text className="text-dark-500 text-center mb-2">
            Payment has been processed. Next step: both you and the seller need
            to sign the assignment agreement.
          </Text>
          <Text className="text-dark-400 text-xs text-center mb-8">
            The seller has been notified and can sign from their end.
          </Text>

          {transactionId ? (
            <Button
              title="Sign Assignment Agreement"
              onPress={() => router.replace(`/assignment/${transactionId}`)}
              fullWidth
              size="lg"
              className="mb-3"
            />
          ) : (
            <Button
              title="View Transactions"
              onPress={() => router.replace("/(tabs)/profile/transactions")}
              fullWidth
              size="lg"
              className="mb-3"
            />
          )}

          <Button
            title="Back to Home"
            variant="outline"
            onPress={() => router.replace("/(tabs)")}
            fullWidth
          />
        </View>
      </View>
    </>
  );
}
