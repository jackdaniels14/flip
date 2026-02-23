import { FlatList, View } from "react-native";
import { useMyListings } from "../../../src/hooks/useListings";
import { ListingCard } from "../../../src/components/listing/ListingCard";
import { Loading, EmptyState } from "../../../src/components/common";

export default function MyListingsScreen() {
  const { data: listings, isLoading } = useMyListings();

  if (isLoading) {
    return <Loading fullScreen />;
  }

  return (
    <View className="flex-1 bg-dark-50">
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ListingCard listing={item} />}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <EmptyState
            icon="📋"
            title="No Listings"
            message="You haven't created any listings yet"
          />
        }
      />
    </View>
  );
}
