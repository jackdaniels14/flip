import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useListingFeed } from "../../src/hooks/useListings";
import { useFiltersStore, SortOption } from "../../src/store/filters";
import { useGeocodedListings } from "../../src/hooks/useGeocodedListings";
import { useInfoPanelStore } from "../../src/store/infoPanel";
import { LeafletMap } from "../../src/components/map";
import { ListingCard } from "../../src/components/listing/ListingCard";
import { Loading, EmptyState, Button } from "../../src/components/common";
import { Listing, PROPERTY_TYPES, US_STATES } from "../../src/types";

const PRICE_RANGES = [
  { label: "Any", value: "" },
  { label: "Under $25K", value: "0-25k" },
  { label: "$25K-$50K", value: "25k-50k" },
  { label: "$50K-$100K", value: "50k-100k" },
  { label: "$100K-$250K", value: "100k-250k" },
  { label: "$250K-$500K", value: "250k-500k" },
  { label: "$500K-$1M", value: "500k-1m" },
  { label: "$1M+", value: "1m+" },
];

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low", value: "price_low" },
  { label: "Price: High", value: "price_high" },
];

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`px-4 py-2 rounded-full mr-2 ${
        active ? "bg-primary-600" : "bg-white/90"
      }`}
      style={!active ? { borderWidth: 1, borderColor: "#e2e8f0" } : undefined}
    >
      <Text
        className={`text-sm font-medium ${
          active ? "text-white" : "text-dark-700"
        }`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const filters = useFiltersStore();
  const setVisibleListings = useInfoPanelStore((s) => s.setVisibleListings);
  const setSelectedListing = useInfoPanelStore((s) => s.setSelectedListing);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");

  const {
    data,
    isLoading,
    isRefetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useListingFeed();

  const listings: Listing[] =
    data?.pages.flatMap((page) => page.listings) || [];

  const geocodedListings = useGeocodedListings(listings);

  useEffect(() => {
    setVisibleListings(listings);
  }, [listings.length]);

  const activeFilterCount = [
    filters.stateCode,
    filters.propertyType,
    filters.priceRange,
  ].filter(Boolean).length;

  return (
    <View className="flex-1">
      {/* Full-screen map background */}
      <LeafletMap
        listings={geocodedListings}
        onMarkerPress={(listing) => {
          setSelectedListing(listing);
        }}
      />

      {/* Floating search overlay */}
      <View className="absolute top-0 left-0 right-0 z-10">
        {/* Search bar */}
        <View
          className="mx-4 mt-3 rounded-xl px-4 py-2 flex-row items-center"
          style={{
            backgroundColor: "rgba(255,255,255,0.95)",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 5,
          }}
        >
          <Text className="text-dark-400 mr-2">🔍</Text>
          <TextInput
            className="flex-1 text-base text-dark-900"
            placeholder="Search by city, state, or keyword..."
            placeholderTextColor="#94a3b8"
            value={filters.searchQuery}
            onChangeText={filters.setSearchQuery}
          />
        </View>

        {/* Filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="px-4 mt-2"
        >
          <FilterChip
            label={`Filters${activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}`}
            active={activeFilterCount > 0}
            onPress={() => setShowFilters(true)}
          />
          {SORT_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.value}
              label={opt.label}
              active={filters.sort === opt.value}
              onPress={() => filters.setSort(opt.value)}
            />
          ))}
        </ScrollView>
      </View>

      {/* View toggle button */}
      <TouchableOpacity
        onPress={() => setViewMode((v) => (v === "map" ? "list" : "map"))}
        className="absolute bottom-6 right-4 z-10 rounded-full px-5 py-3"
        style={{
          backgroundColor: "rgba(255,255,255,0.95)",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 6,
          elevation: 5,
        }}
      >
        <Text className="text-primary-600 font-bold text-base">
          {viewMode === "map" ? "📋 List" : "🗺️ Map"}
        </Text>
      </TouchableOpacity>

      {/* List overlay (bottom half) */}
      {viewMode === "list" && (
        <View
          className="absolute bottom-0 left-0 right-0 z-10"
          style={{
            height: "55%",
            backgroundColor: "#fff",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.15,
            shadowRadius: 10,
            elevation: 10,
          }}
        >
          {/* Drag handle */}
          <View className="items-center pt-3 pb-2">
            <View className="w-10 h-1 rounded-full bg-dark-300" />
          </View>

          <Text className="px-4 pb-2 text-dark-500 text-sm font-medium">
            {listings.length} {listings.length === 1 ? "listing" : "listings"}
          </Text>

          {isLoading ? (
            <Loading message="Searching..." />
          ) : (
            <FlatList
              data={listings}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ListingCard listing={item} onSelect={setSelectedListing} />
              )}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
              refreshControl={
                <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
              }
              onEndReached={() => {
                if (hasNextPage && !isFetchingNextPage) fetchNextPage();
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                isFetchingNextPage ? <Loading /> : null
              }
              ListEmptyComponent={
                <EmptyState
                  icon="🔍"
                  title="No Results"
                  message="Try adjusting your filters"
                  actionLabel="Clear Filters"
                  onAction={filters.resetFilters}
                />
              }
            />
          )}
        </View>
      )}

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-white">
          <View className="flex-row justify-between items-center px-6 pt-6 pb-4 border-b border-dark-100">
            <Text className="text-xl font-bold text-dark-900">Filters</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Text className="text-primary-600 font-semibold">Done</Text>
            </TouchableOpacity>
          </View>
          <ScrollView className="flex-1 px-6 py-4">
            {/* State */}
            <Text className="text-dark-700 font-semibold mb-2">State</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-6"
            >
              <FilterChip
                label="Any"
                active={!filters.stateCode}
                onPress={() => filters.setStateCode("")}
              />
              {US_STATES.map((s) => (
                <FilterChip
                  key={s.value}
                  label={s.value}
                  active={filters.stateCode === s.value}
                  onPress={() => filters.setStateCode(s.value)}
                />
              ))}
            </ScrollView>

            {/* Property Type */}
            <Text className="text-dark-700 font-semibold mb-2">
              Property Type
            </Text>
            <View className="flex-row flex-wrap mb-6">
              <FilterChip
                label="Any"
                active={!filters.propertyType}
                onPress={() => filters.setPropertyType("")}
              />
              {PROPERTY_TYPES.map((pt) => (
                <View key={pt.value} className="mb-2">
                  <FilterChip
                    label={pt.label}
                    active={filters.propertyType === pt.value}
                    onPress={() => filters.setPropertyType(pt.value)}
                  />
                </View>
              ))}
            </View>

            {/* Price Range */}
            <Text className="text-dark-700 font-semibold mb-2">
              Price Range
            </Text>
            <View className="flex-row flex-wrap mb-6">
              {PRICE_RANGES.map((pr) => (
                <View key={pr.value} className="mb-2">
                  <FilterChip
                    label={pr.label}
                    active={filters.priceRange === pr.value}
                    onPress={() => filters.setPriceRange(pr.value)}
                  />
                </View>
              ))}
            </View>

            <Button
              title="Reset Filters"
              variant="outline"
              onPress={filters.resetFilters}
              fullWidth
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
