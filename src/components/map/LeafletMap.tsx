import { View, Text } from "react-native";
import type { Listing } from "../../types";

interface LeafletMapProps {
  listings: Listing[];
  onMarkerPress?: (listing: Listing) => void;
}

export function LeafletMap(_props: LeafletMapProps) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>Map not available on this platform</Text>
    </View>
  );
}
