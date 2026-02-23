import { useRef, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import L from "leaflet";
import type { Listing, GeoCoordinates } from "../../types";

// Fix default marker icon paths for bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface LeafletMapProps {
  listings: Listing[];
  onMarkerPress?: (listing: Listing) => void;
}

function formatPrice(price: number): string {
  if (price >= 1_000_000) return `$${(price / 1_000_000).toFixed(1)}M`;
  if (price >= 1_000) return `$${(price / 1_000).toFixed(0)}K`;
  return `$${price}`;
}

export function LeafletMap({ listings, onMarkerPress }: LeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  // Inject Leaflet CSS once
  useEffect(() => {
    if (!document.querySelector('link[href*="leaflet"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [39.8283, -98.5795],
      zoom: 4,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Fix map size after container renders
    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers when listings change
  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return;

    markersRef.current.clearLayers();

    const listingsWithCoords = listings.filter(
      (l): l is Listing & { coordinates: GeoCoordinates } =>
        !!l.coordinates?.lat && !!l.coordinates?.lng
    );

    listingsWithCoords.forEach((listing) => {
      const marker = L.marker([
        listing.coordinates.lat,
        listing.coordinates.lng,
      ]);

      marker.bindPopup(`
        <div style="min-width:180px;font-family:system-ui,sans-serif">
          <strong style="font-size:14px">${listing.title}</strong><br/>
          <span style="color:#64748b;font-size:12px">${listing.propertyAddress.city}, ${listing.propertyAddress.state}</span><br/>
          <strong style="color:#2563eb;font-size:16px">${formatPrice(listing.totalPrice)}</strong>
        </div>
      `);

      if (onMarkerPress) {
        marker.on("click", () => onMarkerPress(listing));
      }

      markersRef.current!.addLayer(marker);
    });

    // Fit bounds if there are markers
    if (listingsWithCoords.length > 0) {
      const bounds = L.latLngBounds(
        listingsWithCoords.map((l) => [
          l.coordinates.lat,
          l.coordinates.lng,
        ])
      );
      mapRef.current.fitBounds(bounds.pad(0.1));
    }
  }, [listings, onMarkerPress]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <div
        ref={mapContainerRef as any}
        style={{ width: "100%", height: "100%", position: "absolute" }}
      />
    </View>
  );
}
