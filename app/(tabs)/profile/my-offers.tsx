import { useState } from "react";
import { FlatList, View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useMyOffers } from "../../../src/hooks/useOffers";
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

function OfferCard({ offer, role }: { offer: Offer; role: "buyer" | "seller" }) {
  const router = useRouter();
  const badge = STATUS_BADGES[offer.status];

  return (
    <TouchableOpacity
      className="bg-white rounded-xl border border-dark-100 p-4 mb-3"
      onPress={() => router.push(`/offer/${offer.id}`)}
    >
      <View className="flex-row justify-between items-start mb-2">
        <Text className="text-dark-900 font-semibold flex-1 mr-2" numberOfLines={1}>
          {offer.listingTitle}
        </Text>
        <Badge label={badge.label} variant={badge.variant} />
      </View>
      <Text className="text-dark-500 text-sm mb-2">
        {role === "buyer" ? `To: ${offer.sellerDisplayName}` : `From: ${offer.buyerDisplayName}`}
      </Text>
      <Text className="text-dark-900 font-bold text-lg">
        ${offer.offerAmount.toLocaleString()}
      </Text>
    </TouchableOpacity>
  );
}

export default function MyOffersScreen() {
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const { data: offers, isLoading } = useMyOffers(role);

  return (
    <View className="flex-1 bg-dark-50">
      {/* Role toggle */}
      <View className="flex-row bg-white px-4 py-2 border-b border-dark-100">
        <TouchableOpacity
          className={`flex-1 py-2 rounded-lg ${role === "buyer" ? "bg-primary-600" : ""}`}
          onPress={() => setRole("buyer")}
        >
          <Text className={`text-center font-medium ${role === "buyer" ? "text-white" : "text-dark-600"}`}>
            Sent
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-2 rounded-lg ${role === "seller" ? "bg-primary-600" : ""}`}
          onPress={() => setRole("seller")}
        >
          <Text className={`text-center font-medium ${role === "seller" ? "text-white" : "text-dark-600"}`}>
            Received
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <Loading fullScreen />
      ) : (
        <FlatList
          data={offers}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <OfferCard offer={item} role={role} />}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <EmptyState
              icon="🤝"
              title="No Offers"
              message={role === "buyer" ? "You haven't made any offers yet" : "You haven't received any offers yet"}
            />
          }
        />
      )}
    </View>
  );
}
