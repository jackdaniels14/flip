import { View, Text } from "react-native";

interface MapThumbnailProps {
  lat: number;
  lng: number;
  size?: { width: number; height: number };
}

export function MapThumbnail(_props: MapThumbnailProps) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: "#94a3b8", fontSize: 32 }}>📍</Text>
    </View>
  );
}
