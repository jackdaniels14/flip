import { useState } from "react";
import { View, Text, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useOffer } from "../../src/hooks/useOffers";
import { useCreatePaymentIntent } from "../../src/hooks/usePayments";
import { Loading, Button, DealProgress } from "../../src/components/common";

export default function PaymentScreen() {
  const { offerId } = useLocalSearchParams<{ offerId: string }>();
  const router = useRouter();
  const { data: offer, isLoading } = useOffer(offerId);
  const createPaymentIntent = useCreatePaymentIntent();
  const [processing, setProcessing] = useState(false);

  if (isLoading || !offer) return <Loading fullScreen />;

  const platformFee = Math.max(0.01, offer.offerAmount * 0.03);
  const total = offer.offerAmount;

  const handlePay = async () => {
    setProcessing(true);
    try {
      const result = await createPaymentIntent.mutateAsync({ offerId });
      const { clientSecret, transactionId } = result.data as {
        clientSecret: string;
        transactionId: string;
      };

      // TODO: Integrate Stripe PaymentSheet here
      // For now, navigate to success with transactionId
      Alert.alert(
        "Payment",
        "Stripe PaymentSheet integration required. Transaction created.",
        [
          {
            text: "OK",
            onPress: () =>
              router.replace(`/payment/success?transactionId=${transactionId}`),
          },
        ]
      );
    } catch (e: any) {
      Alert.alert("Error", e.message || "Payment failed");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Payment", headerShown: true }} />
      <View className="flex-1 bg-white">
        <DealProgress currentStep="payment" />

        <View className="flex-1 px-6 justify-center">
          <View className="items-center mb-8">
            <Text className="text-5xl mb-4">💳</Text>
            <Text className="text-2xl font-bold text-dark-900 text-center mb-2">
              Complete Payment
            </Text>
            <Text className="text-dark-500 text-center">
              Pay for "{offer.listingTitle}"
            </Text>
          </View>

          <View className="bg-dark-50 rounded-xl p-4 mb-6">
            <View className="flex-row justify-between mb-2">
              <Text className="text-dark-600">Assignment Fee</Text>
              <Text className="text-dark-900 font-semibold">
                ${offer.offerAmount.toLocaleString()}
              </Text>
            </View>
            <View className="flex-row justify-between mb-2">
              <Text className="text-dark-600">Platform Fee (3%)</Text>
              <Text className="text-dark-900">
                ${platformFee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
            </View>
            <View className="flex-row justify-between pt-2 border-t border-dark-200">
              <Text className="text-dark-900 font-bold">Total</Text>
              <Text className="text-dark-900 font-bold text-lg">
                ${total.toLocaleString()}
              </Text>
            </View>
          </View>

          <View className="bg-blue-50 rounded-xl p-3 mb-6">
            <Text className="text-blue-800 text-xs leading-4">
              After payment, both you and the seller will need to sign the
              assignment agreement to complete the transfer.
            </Text>
          </View>

          <Button
            title="Pay Now"
            onPress={handlePay}
            loading={processing}
            fullWidth
            size="lg"
          />

          <Text className="text-dark-400 text-xs text-center mt-4">
            Payments are securely processed by Stripe
          </Text>
        </View>
      </View>
    </>
  );
}
