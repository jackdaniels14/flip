import { FlatList, View, Text } from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getUser, getListings } from "../../src/services/firestore";
import { useUserReviews } from "../../src/hooks/useReviews";
import { Loading, Avatar, EmptyState } from "../../src/components/common";
import { ListingCard } from "../../src/components/listing/ListingCard";
import { StarRating } from "../../src/components/review/StarRating";

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ["user", id],
    queryFn: () => getUser(id),
    enabled: !!id,
  });

  const { data: listingsData, isLoading: loadingListings } = useQuery({
    queryKey: ["listings", "user", id],
    queryFn: () => getListings({ sellerId: id, status: "active" }),
    enabled: !!id,
  });

  if (loadingProfile || !profile) {
    return <Loading fullScreen />;
  }

  const listings = listingsData?.listings || [];

  return (
    <>
      <Stack.Screen
        options={{ title: profile.displayName, headerShown: true }}
      />
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View className="items-center pb-6 mb-4 border-b border-dark-100">
            <Avatar
              uri={profile.avatarUrl}
              name={profile.displayName}
              size="xl"
            />
            <Text className="text-2xl font-bold text-dark-900 mt-3">
              {profile.displayName}
            </Text>
            <Text className="text-dark-500">@{profile.username}</Text>

            {profile.ratingCount > 0 && (
              <View className="flex-row items-center mt-2">
                <StarRating rating={profile.ratingAvg} size="sm" />
                <Text className="text-dark-500 text-sm ml-1">
                  ({profile.ratingCount})
                </Text>
              </View>
            )}

            {profile.location?.state && (
              <Text className="text-dark-500 text-sm mt-1">
                📍 {profile.location.city ? `${profile.location.city}, ` : ""}
                {profile.location.state}
              </Text>
            )}

            {profile.bio ? (
              <Text className="text-dark-600 text-center mt-3 px-4">
                {profile.bio}
              </Text>
            ) : null}

            <View className="flex-row mt-4 gap-8">
              <View className="items-center">
                <Text className="text-dark-900 font-bold text-lg">
                  {profile.listingCount}
                </Text>
                <Text className="text-dark-500 text-xs">Listings</Text>
              </View>
              <View className="items-center">
                <Text className="text-dark-900 font-bold text-lg">
                  {profile.completedTransactionCount}
                </Text>
                <Text className="text-dark-500 text-xs">Deals</Text>
              </View>
            </View>

            {listings.length > 0 && (
              <Text className="text-dark-700 font-semibold text-lg mt-6 self-start">
                Active Listings
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) => <ListingCard listing={item} />}
        ListEmptyComponent={
          !loadingListings ? (
            <EmptyState
              icon="📋"
              title="No Active Listings"
              message="This user doesn't have any active listings"
            />
          ) : null
        }
      />
    </>
  );
}
