import { useEffect } from "react";
import { View, Text, FlatList, RefreshControl } from "react-native";
import { useListingFeed, useSavedListings } from "../../hooks/useListings";
import { ListingCard } from "../listing/ListingCard";
import { Loading, EmptyState } from "../common";
import { Listing } from "../../types";
import { useInfoPanelStore } from "../../store/infoPanel";
import { computeMarketStats, formatPrice } from "../../utils/dealAnalysis";

export function AgentDashboard() {
  const { data: savedData } = useSavedListings();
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

  const stats = computeMarketStats(listings);
  const savedCount = savedData?.length || 0;

  // Count new listings (created within last 7 days)
  const now = Date.now();
  const newThisWeek = listings.filter((l) => {
    try {
      const created =
        typeof l.createdAt === "string"
          ? new Date(l.createdAt).getTime()
          : l.createdAt?.toDate?.()?.getTime?.() || 0;
      return now - created < 7 * 24 * 60 * 60 * 1000;
    } catch {
      return false;
    }
  }).length;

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
                  Available for Clients
                </Text>
                <Text className="text-2xl font-bold text-dark-900 mt-1">
                  {listings.length}
                </Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 border border-dark-100">
                <Text className="text-dark-400 text-[10px] uppercase tracking-wider font-semibold">
                  Avg Price
                </Text>
                <Text className="text-2xl font-bold text-dark-900 mt-1">
                  {stats ? formatPrice(stats.avgPrice) : "--"}
                </Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 border border-dark-100">
                <Text className="text-dark-400 text-[10px] uppercase tracking-wider font-semibold">
                  New This Week
                </Text>
                <Text className="text-2xl font-bold text-primary-600 mt-1">
                  {newThisWeek}
                </Text>
              </View>
              <View className="flex-1 bg-white rounded-xl p-4 border border-dark-100">
                <Text className="text-dark-400 text-[10px] uppercase tracking-wider font-semibold">
                  Saved
                </Text>
                <Text className="text-2xl font-bold text-dark-900 mt-1">
                  {savedCount}
                </Text>
              </View>
            </View>
            {/* Sub-stats */}
            {stats && (
              <View className="flex-row mb-3" style={{ gap: 10 }}>
                <View className="flex-1 bg-white rounded-lg px-3 py-2 border border-dark-100">
                  <Text className="text-dark-400 text-[9px] uppercase">
                    Price Range
                  </Text>
                  <Text className="text-sm font-bold text-dark-900">
                    {formatPrice(stats.minPrice)} – {formatPrice(stats.maxPrice)}
                  </Text>
                </View>
                <View className="flex-1 bg-white rounded-lg px-3 py-2 border border-dark-100">
                  <Text className="text-dark-400 text-[9px] uppercase">
                    Avg ARV
                  </Text>
                  <Text className="text-sm font-bold text-dark-900">
                    {formatPrice(stats.avgArv)}
                  </Text>
                </View>
                <View className="flex-1 bg-white rounded-lg px-3 py-2 border border-dark-100">
                  <Text className="text-dark-400 text-[9px] uppercase">
                    Avg $/sqft
                  </Text>
                  <Text className="text-sm font-bold text-dark-900">
                    ${stats.avgPricePerSqft.toFixed(0)}
                  </Text>
                </View>
              </View>
            )}
            {/* Section Header */}
            <Text className="text-dark-400 text-[10px] font-bold uppercase tracking-wider">
              Deals for Your Clients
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
            icon="🏢"
            title="No Deals Available"
            message="New wholesale contracts will appear here for your clients!"
          />
        }
      />
    </View>
  );
}
