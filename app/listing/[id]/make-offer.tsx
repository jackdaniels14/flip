import { useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useListing } from "../../../src/hooks/useListings";
import { useCreateOffer } from "../../../src/hooks/useOffers";
import { Button, Input, Loading } from "../../../src/components/common";

export default function MakeOfferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: listing, isLoading } = useListing(id);
  const createOffer = useCreateOffer();

  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  if (isLoading || !listing) {
    return <Loading fullScreen />;
  }

  const handleSubmit = async () => {
    const offerAmount = Number(amount);
    if (!offerAmount || offerAmount <= 0) {
      Alert.alert("Error", "Please enter a valid offer amount");
      return;
    }

    try {
      await createOffer.mutateAsync({
        listingId: id,
        offerAmount,
        message: message.trim(),
      });
      Alert.alert("Success", "Your offer has been sent!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to submit offer");
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Make an Offer", headerShown: true }} />
      <ScrollView className="flex-1 bg-white px-6 py-6">
        {/* Listing Summary */}
        <View className="bg-dark-50 rounded-xl p-4 mb-6">
          <Text className="text-dark-900 font-bold text-base" numberOfLines={1}>
            {listing.title}
          </Text>
          <Text className="text-dark-500 text-sm mt-1">
            {listing.propertyAddress.city}, {listing.propertyAddress.state}
          </Text>
          <Text className="text-dark-900 font-bold text-xl mt-2">
            Asking: ${listing.totalPrice.toLocaleString()}
          </Text>
        </View>

        <Input
          label="Your Offer Amount ($)"
          placeholder={String(listing.totalPrice)}
          value={amount}
          onChangeText={setAmount}
          keyboardType="number-pad"
        />

        <Input
          label="Message to Seller (optional)"
          placeholder="I'm interested in this deal..."
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={4}
          className="h-28"
        />

        {amount && Number(amount) > 0 && (
          <View className="bg-primary-50 rounded-xl p-4 mb-4">
            <Text className="text-primary-700 font-semibold text-lg">
              Offer: ${Number(amount).toLocaleString()}
            </Text>
            {Number(amount) < listing.totalPrice && (
              <Text className="text-primary-600 text-sm mt-1">
                {(
                  ((listing.totalPrice - Number(amount)) / listing.totalPrice) *
                  100
                ).toFixed(1)}
                % below asking
              </Text>
            )}
          </View>
        )}

        <Button
          title="Submit Offer"
          onPress={handleSubmit}
          loading={createOffer.isPending}
          fullWidth
          size="lg"
        />
      </ScrollView>
    </>
  );
}
