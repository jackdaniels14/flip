import { useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useOffer, useRespondToOffer, useCancelOffer } from "../../src/hooks/useOffers";
import { useAuthStore } from "../../src/store/auth";
import { Loading, Avatar, Badge, Button, Input, DealProgress } from "../../src/components/common";
import { OfferStatus } from "../../src/types";

const STATUS_BADGES: Record<OfferStatus, { label: string; variant: "primary" | "success" | "warning" | "danger" | "neutral" }> = {
  pending: { label: "Pending", variant: "warning" },
  accepted: { label: "Accepted", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
  countered: { label: "Countered", variant: "primary" },
  cancelled: { label: "Cancelled", variant: "neutral" },
  expired: { label: "Expired", variant: "neutral" },
};

export default function OfferDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: offer, isLoading } = useOffer(id);
  const respondToOffer = useRespondToOffer();
  const cancelOffer = useCancelOffer();

  const [showCounter, setShowCounter] = useState(false);
  const [counterAmount, setCounterAmount] = useState("");
  const [counterMessage, setCounterMessage] = useState("");

  if (isLoading || !offer) return <Loading fullScreen />;

  const isSeller = user?.id === offer.sellerId;
  const isBuyer = user?.id === offer.buyerId;
  const badge = STATUS_BADGES[offer.status];

  // Determine deal progress step
  const getDealStep = () => {
    if (offer.status === "accepted") return "payment" as const;
    return "offer" as const;
  };

  const handleAccept = () => {
    Alert.alert("Accept Offer", `Accept $${offer.offerAmount.toLocaleString()}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Accept",
        onPress: async () => {
          try {
            await respondToOffer.mutateAsync({ offerId: id, action: "accept" });
            Alert.alert("Success", "Offer accepted! The buyer will be notified to proceed with payment.");
          } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to accept offer");
          }
        },
      },
    ]);
  };

  const handleReject = () => {
    Alert.alert("Reject Offer", "Are you sure you want to reject this offer?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reject",
        style: "destructive",
        onPress: async () => {
          try {
            await respondToOffer.mutateAsync({ offerId: id, action: "reject" });
          } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to reject offer");
          }
        },
      },
    ]);
  };

  const handleCounter = async () => {
    const amount = Number(counterAmount);
    if (!amount || amount <= 0) {
      Alert.alert("Error", "Please enter a valid counter amount");
      return;
    }
    try {
      await respondToOffer.mutateAsync({
        offerId: id,
        action: "counter",
        counterAmount: amount,
        message: counterMessage.trim(),
      });
      setShowCounter(false);
      Alert.alert("Success", "Counter offer sent!");
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to send counter");
    }
  };

  // Buyer accepts the counter offer
  const handleAcceptCounter = () => {
    Alert.alert(
      "Accept Counter",
      `Accept the counter offer of $${offer.offerAmount.toLocaleString()}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Accept",
          onPress: async () => {
            try {
              await respondToOffer.mutateAsync({ offerId: id, action: "accept" });
              Alert.alert("Success", "Counter accepted! You can now proceed to payment.");
            } catch (e: any) {
              Alert.alert("Error", e.message || "Failed to accept counter");
            }
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert("Cancel Offer", "Are you sure you want to cancel this offer?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelOffer.mutateAsync({ offerId: id });
          } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to cancel offer");
          }
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title: "Offer Details", headerShown: true }} />
      <View className="flex-1 bg-white">
        {/* Show progress for active offers */}
        {(offer.status === "pending" || offer.status === "accepted" || offer.status === "countered") && (
          <DealProgress currentStep={getDealStep()} />
        )}

        <ScrollView className="flex-1 px-6 py-4">
          {/* Status */}
          <View className="items-center mb-4">
            <Badge label={badge.label} variant={badge.variant} size="md" />
          </View>

          {/* Amount */}
          <View className="items-center mb-6">
            <Text className="text-4xl font-bold text-dark-900">
              ${offer.offerAmount.toLocaleString()}
            </Text>
            <Text className="text-dark-500 mt-1">
              for {offer.listingTitle}
            </Text>
          </View>

          {/* Status-specific guidance */}
          {offer.status === "accepted" && isBuyer && (
            <View className="bg-green-50 rounded-xl p-4 mb-4">
              <Text className="text-green-800 font-semibold mb-1">
                Offer Accepted!
              </Text>
              <Text className="text-green-700 text-sm">
                The seller accepted your offer. Proceed to payment to lock in the deal.
              </Text>
            </View>
          )}

          {offer.status === "accepted" && isSeller && (
            <View className="bg-green-50 rounded-xl p-4 mb-4">
              <Text className="text-green-800 font-semibold mb-1">
                You accepted this offer
              </Text>
              <Text className="text-green-700 text-sm">
                Waiting for the buyer to complete payment. You'll be notified when
                it's time to sign the assignment agreement.
              </Text>
            </View>
          )}

          {offer.status === "countered" && isBuyer && (
            <View className="bg-blue-50 rounded-xl p-4 mb-4">
              <Text className="text-blue-800 font-semibold mb-1">
                Counter Offer Received
              </Text>
              <Text className="text-blue-700 text-sm">
                The seller countered at ${offer.offerAmount.toLocaleString()}.
                You can accept, reject, or counter back.
              </Text>
            </View>
          )}

          {offer.status === "countered" && isSeller && (
            <View className="bg-amber-50 rounded-xl p-4 mb-4">
              <Text className="text-amber-800 font-semibold mb-1">
                Counter Sent
              </Text>
              <Text className="text-amber-700 text-sm">
                Waiting for the buyer to respond to your counter offer of $
                {offer.offerAmount.toLocaleString()}.
              </Text>
            </View>
          )}

          {/* Parties */}
          <View className="bg-dark-50 rounded-xl p-4 mb-4">
            <View className="flex-row items-center mb-3">
              <Avatar uri={offer.buyerAvatarUrl} name={offer.buyerDisplayName} size="sm" />
              <View className="ml-2">
                <Text className="text-dark-900 font-semibold">{offer.buyerDisplayName}</Text>
                <Text className="text-dark-500 text-xs">Buyer</Text>
              </View>
            </View>
            <View className="flex-row items-center">
              <Avatar name={offer.sellerDisplayName} size="sm" />
              <View className="ml-2">
                <Text className="text-dark-900 font-semibold">{offer.sellerDisplayName}</Text>
                <Text className="text-dark-500 text-xs">Seller</Text>
              </View>
            </View>
          </View>

          {/* Message */}
          {offer.message && (
            <View className="bg-dark-50 rounded-xl p-4 mb-4">
              <Text className="text-dark-700 font-medium mb-1">Message</Text>
              <Text className="text-dark-600">{offer.message}</Text>
            </View>
          )}

          {/* Counter History */}
          {offer.counterHistory?.length > 0 && (
            <View className="mb-4">
              <Text className="text-dark-900 font-bold text-lg mb-2">
                Negotiation History
              </Text>
              {offer.counterHistory.map((entry, i) => (
                <View
                  key={i}
                  className="bg-dark-50 rounded-xl p-3 mb-2"
                >
                  <View className="flex-row justify-between">
                    <Text className="text-dark-700 font-medium capitalize">
                      {entry.by}
                    </Text>
                    <Text className="text-dark-900 font-bold">
                      ${entry.amount.toLocaleString()}
                    </Text>
                  </View>
                  {entry.message && (
                    <Text className="text-dark-500 text-sm mt-1">
                      {entry.message}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Counter form */}
          {showCounter && (
            <View className="bg-primary-50 rounded-xl p-4 mb-4">
              <Text className="text-primary-900 font-bold mb-3">
                Counter Offer
              </Text>
              <Input
                label="Counter Amount ($)"
                value={counterAmount}
                onChangeText={setCounterAmount}
                keyboardType="number-pad"
              />
              <Input
                label="Message (optional)"
                value={counterMessage}
                onChangeText={setCounterMessage}
                multiline
              />
              <View className="flex-row gap-3">
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => setShowCounter(false)}
                  className="flex-1"
                />
                <Button
                  title="Send Counter"
                  onPress={handleCounter}
                  loading={respondToOffer.isPending}
                  className="flex-1"
                />
              </View>
            </View>
          )}

          {/* === ACTION BUTTONS === */}

          {/* Seller actions on pending offer */}
          {isSeller && offer.status === "pending" && !showCounter && (
            <View className="gap-3 mb-6">
              <Button title="Accept Offer" onPress={handleAccept} fullWidth size="lg" />
              <Button
                title="Counter Offer"
                variant="outline"
                onPress={() => setShowCounter(true)}
                fullWidth
              />
              <Button
                title="Reject"
                variant="ghost"
                onPress={handleReject}
                fullWidth
              />
            </View>
          )}

          {/* Buyer actions on pending offer */}
          {isBuyer && offer.status === "pending" && (
            <View className="mb-6">
              <Button
                title="Cancel Offer"
                variant="outline"
                onPress={handleCancel}
                fullWidth
              />
            </View>
          )}

          {/* Buyer: proceed to payment on accepted offer */}
          {offer.status === "accepted" && isBuyer && (
            <View className="mb-6">
              <Button
                title="Proceed to Payment"
                onPress={() => router.push(`/payment/${offer.id}`)}
                fullWidth
                size="lg"
              />
            </View>
          )}

          {/* Buyer actions on countered offer */}
          {isBuyer && offer.status === "countered" && !showCounter && (
            <View className="gap-3 mb-6">
              <Button
                title="Accept Counter"
                onPress={handleAcceptCounter}
                fullWidth
                size="lg"
              />
              <Button
                title="Counter Back"
                variant="outline"
                onPress={() => {
                  setCounterAmount("");
                  setCounterMessage("");
                  setShowCounter(true);
                }}
                fullWidth
              />
              <Button
                title="Reject"
                variant="ghost"
                onPress={handleReject}
                fullWidth
              />
            </View>
          )}
        </ScrollView>
      </View>
    </>
  );
}
