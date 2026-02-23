import { useState } from "react";
import { View, Text, Linking, Alert } from "react-native";
import { useAuthStore } from "../../../src/store/auth";
import {
  useCreateConnectAccount,
  useGetConnectOnboardingLink,
} from "../../../src/hooks/usePayments";
import { Button } from "../../../src/components/common";

export default function StripeOnboardingScreen() {
  const user = useAuthStore((s) => s.user);
  const createAccount = useCreateConnectAccount();
  const getLink = useGetConnectOnboardingLink();
  const [loading, setLoading] = useState(false);

  const handleSetup = async () => {
    setLoading(true);
    try {
      // Create Connect account if needed
      if (!user?.stripeConnectAccountId) {
        await createAccount.mutateAsync();
      }

      // Get onboarding link
      const result = await getLink.mutateAsync();
      const { url } = result.data as { url: string };

      // Open in browser
      await Linking.openURL(url);
    } catch {
      Alert.alert("Error", "Failed to start Stripe setup. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (user?.stripeConnectOnboarded) {
    return (
      <View className="flex-1 bg-white px-6 justify-center items-center">
        <Text className="text-5xl mb-4">✅</Text>
        <Text className="text-2xl font-bold text-dark-900 text-center mb-2">
          Payments Connected
        </Text>
        <Text className="text-dark-500 text-center">
          Your Stripe account is set up and ready to receive payments.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white px-6 justify-center">
      <View className="items-center mb-8">
        <Text className="text-5xl mb-4">💳</Text>
        <Text className="text-2xl font-bold text-dark-900 text-center mb-2">
          Set Up Payments
        </Text>
        <Text className="text-dark-500 text-center">
          Connect your Stripe account to receive payments when you sell contracts.
          You'll be redirected to Stripe's secure onboarding page.
        </Text>
      </View>

      <Button
        title={user?.stripeConnectAccountId ? "Continue Setup" : "Get Started"}
        onPress={handleSetup}
        loading={loading}
        fullWidth
        size="lg"
      />

      <Text className="text-dark-400 text-xs text-center mt-4">
        Powered by Stripe. Your financial information is securely handled by Stripe.
      </Text>
    </View>
  );
}
