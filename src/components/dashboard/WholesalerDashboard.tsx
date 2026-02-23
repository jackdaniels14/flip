import { useEffect } from "react";
import { View, Text, FlatList, RefreshControl } from "react-native";
import { useListingFeed, useMyListings } from "../../hooks/useListings";
import { useMyOffers } from "../../hooks/useOffers";
import { ListingCard } from "../listing/ListingCard";
import { Loading, EmptyState } from "../common";
import { Listing } from "../../types";
import { useInfoPanelStore } from "../../store/infoPanel";
import { formatPrice } from "../../utils/dealAnalysis";

export function WholesalerDashboard() {
  const { data: myListingsData } = useMyListings();
  const { data: incomingOffers } = useMyOffers("seller");
  const {
    data,
    isLoading,
    isRefetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useListingFeed();

  const setVisibleListings = useInfoPanelStore((s) => s.setVisibleListings);
  const setSelectedListing = useInfoPanelStore((s) => s.setSelectedListing);

  const listings: Listing[] =
    data?.pages.flatMap((page) => page.listings) || [];

  useEffect(() => {
    setVisibleListings(listings);
    setSelectedListing(null);
  }, [listings.length]);

  const myListings = myListingsData || [];
  const pendingOffers = (incomingOffers || []).filter(
    (o) => o.status === "pending"
  );
  const totalViews = myListings.reduce((sum, l) => sum + l.viewCount, 0);
  const totalRevenue = myListings.reduce((sum, l) => sum + l.assignmentFee, 0);

  if (isLoading) {
    return <Loading fullScreen message="Loading deals..." />;
  }

  return (
    <View className="flex-1 bg-dark-50">
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        numColumns={3}
        columnWrapperStyle={{ gap: 10 }}
        renderItem={({ item }) => (
          <ListingCard listing={item} onSelect={setSelectedListing} />
        )}
        contentContainerStyle={{ padding: 10, gap: 10 }}
        ListHeaderComponent={
          <View className="mb-3">
            {/* Stats Row */}
            <View className="flex-row mb-3" style={{ gap: 10 }}>
              <View className="flex-1 bg-white rounded-xl p-4 border border-dark-100">
                <Text className="text-dark-400 text-[10px] uppercase tracking-wider font-semibold">
                  Active Listings
                </Text>
                <Text className="text-2xl font-bold text-dark-900 mt-1">
                  {myListings.length}
                </Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 border border-dark-100">
                <Text className="text-dark-400 text-[10px] uppercase tracking-wider font-semibold">
                  Pending Offers
                </Text>
                <Text className="text-2xl font-bold text-primary-600 mt-1">
                  {pendingOffers.length}
                </Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 border border-dark-100">
                <Text className="text-dark-400 text-[10px] uppercase tracking-wider font-semibold">
                  Total Views
                </Text>
                <Text className="text-2xl font-bold text-dark-900 mt-1">
                  {totalViews}
                </Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 border border-dark-100">
                <Text className="text-dark-400 text-[10px] uppercase tracking-wider font-semibold">
                  Fee Revenue
                </Text>
                <Text className="text-2xl font-bold text-green-600 mt-1">
                  {formatPrice(totalRevenue)}
                </Text>
              </View>
            </View>
            {/* Section Header */}
            <Text className="text-dark-400 text-[10px] font-bold uppercase tracking-wider">
              Marketplace
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? <Loading message="Loading more..." /> : null
        }
        ListEmptyComponent={
          <EmptyState
            icon="🏠"
            title="No Listings Yet"
            message="Be the first to list a wholesale contract!"
          />
        }
      />
    </View>
  );
}
