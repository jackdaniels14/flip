import { useRef, useEffect } from "react";
import L from "leaflet";

interface MapThumbnailProps {
  lat: number;
  lng: number;
  size?: { width: number; height: number };
}

export function MapThumbnail({ lat, lng, size }: MapThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const width = size?.width ?? "100%";
  const height = size?.height ?? "100%";

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 17,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      keyboard: false,
      boxZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    L.circleMarker([lat, lng], {
      radius: 8,
      fillColor: "#2563eb",
      fillOpacity: 0.9,
      color: "#fff",
      weight: 2,
    }).addTo(map);

    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 50);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng]);

  return (
    <div
      ref={containerRef as any}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        position: "absolute",
        top: 0,
        left: 0,
      }}
    />
  );
}
