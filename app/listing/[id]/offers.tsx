import { FlatList, View, Text, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useListingOffers } from "../../../src/hooks/useOffers";
import { Loading, EmptyState, Avatar, Badge } from "../../../src/components/common";
import { Offer, OfferStatus } from "../../../src/types";

const STATUS_BADGES: Record<OfferStatus, { label: string; variant: "primary" | "success" | "warning" | "danger" | "neutral" }> = {
  pending: { label: "Pending", variant: "warning" },
  accepted: { label: "Accepted", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
  countered: { label: "Countered", variant: "primary" },
  cancelled: { label: "Cancelled", variant: "neutral" },
  expired: { label: "Expired", variant: "neutral" },
};

export default function ListingOffersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: offers, isLoading } = useListingOffers(id);

  if (isLoading) return <Loading fullScreen />;

  return (
    <>
      <Stack.Screen options={{ title: "Offers", headerShown: true }} />
      <View className="flex-1 bg-dark-50">
        <FlatList
          data={offers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => {
            const badge = STATUS_BADGES[item.status];
            return (
              <TouchableOpacity
                className="bg-white rounded-xl border border-dark-100 p-4 mb-3"
                onPress={() => router.push(`/offer/${item.id}`)}
              >
                <View className="flex-row items-center mb-2">
                  <Avatar
                    uri={item.buyerAvatarUrl}
                    name={item.buyerDisplayName}
                    size="sm"
                  />
                  <View className="ml-2 flex-1">
                    <Text className="text-dark-900 font-semibold">
                      {item.buyerDisplayName}
                    </Text>
                    <Text className="text-dark-500 text-xs">
                      @{item.buyerUsername}
                    </Text>
                  </View>
                  <Badge label={badge.label} variant={badge.variant} />
                </View>
                <Text className="text-dark-900 font-bold text-xl">
                  ${item.offerAmount.toLocaleString()}
                </Text>
                {item.message && (
                  <Text className="text-dark-500 text-sm mt-1" numberOfLines={2}>
                    {item.message}
                  </Text>
                )}
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="🤝"
              title="No Offers Yet"
              message="Offers on this listing will appear here"
            />
          }
        />
      </View>
    </>
  );
}
