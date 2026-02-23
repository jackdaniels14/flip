import { useState } from "react";
import { View, Text, TouchableOpacity, Pressable } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Listing } from "../../types";
import { Badge } from "../common";
import { MapThumbnail } from "./MapThumbnail";
import { useInfoPanelStore } from "../../store/infoPanel";

interface ListingCardProps {
  listing: Listing;
  onSelect?: (listing: Listing) => void;
}

function formatPrice(price: number): string {
  if (price >= 1000000) return `$${(price / 1000000).toFixed(1)}M`;
  if (price >= 1000) return `$${(price / 1000).toFixed(0)}K`;
  return `$${price.toLocaleString()}`;
}

const propertyTypeLabels: Record<string, string> = {
  single_family: "SFH",
  multi_family: "Multi",
  condo: "Condo",
  townhouse: "TH",
  land: "Land",
  commercial: "Comm",
  mobile_home: "Mobile",
  other: "Other",
};

export function ListingCard({ listing, onSelect }: ListingCardProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const setHoveredListing = useInfoPanelStore((s) => s.setHoveredListing);

  const allPhotos: string[] =
    listing.photos && listing.photos.length > 0
      ? listing.photos
      : listing.photoThumbnails && listing.photoThumbnails.length > 0
      ? listing.photoThumbnails
      : [];
  const hasMultiplePhotos = allPhotos.length > 1;
  const safeIndex = photoIndex < allPhotos.length ? photoIndex : 0;
  const displayPhoto = allPhotos.length > 0 ? allPhotos[hovered ? safeIndex : 0] : null;

  return (
    <Pressable
      style={{ flex: 1 }}
      onHoverIn={() => {
        setHovered(true);
        setHoveredListing(listing);
      }}
      onHoverOut={() => {
        setHovered(false);
        setPhotoIndex(0);
        setHoveredListing(null);
      }}
      onPress={() => {
        onSelect?.(listing);
        router.push(`/listing/${listing.id}`);
      }}
    >
      <View
        className={`bg-white rounded-xl shadow-sm overflow-hidden ${
          hovered ? "border-2 border-blue-400" : "border border-dark-100"
        }`}
        style={
          hovered
            ? {
                transform: [{ scale: 1.03 }],
                zIndex: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.15,
                shadowRadius: 16,
                elevation: 8,
              }
            : undefined
        }
      >
        {/* Image — square */}
        <View className="aspect-square bg-dark-100">
          {displayPhoto ? (
            <Image
              source={{ uri: displayPhoto }}
              className="w-full h-full"
              contentFit="cover"
              transition={200}
            />
          ) : listing.coordinates?.lat && listing.coordinates?.lng ? (
            <MapThumbnail
              lat={listing.coordinates.lat}
              lng={listing.coordinates.lng}
            />
          ) : (
            <View className="w-full h-full items-center justify-center">
              <Text className="text-dark-300 text-3xl">&#127968;</Text>
            </View>
          )}

          {/* Photo arrows — only on hover with multiple photos */}
          {hovered && hasMultiplePhotos && (
            <>
              <TouchableOpacity
                onPress={() =>
                  setPhotoIndex((i) =>
                    i > 0 ? i - 1 : allPhotos.length - 1
                  )
                }
                activeOpacity={0.8}
                className="absolute left-1 items-center justify-center"
                style={{ top: 0, bottom: 0, width: 28 }}
              >
                <View className="w-6 h-6 rounded-full bg-black/60 items-center justify-center">
                  <Text className="text-white text-sm font-bold">
                    {"\u2039"}
                  </Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setPhotoIndex((i) =>
                    i < allPhotos.length - 1 ? i + 1 : 0
                  )
                }
                activeOpacity={0.8}
                className="absolute right-1 items-center justify-center"
                style={{ top: 0, bottom: 0, width: 28 }}
              >
                <View className="w-6 h-6 rounded-full bg-black/60 items-center justify-center">
                  <Text className="text-white text-sm font-bold">
                    {"\u203A"}
                  </Text>
                </View>
              </TouchableOpacity>
            </>
          )}

          {/* Photo dots */}
          {hovered && hasMultiplePhotos && (
            <View className="absolute left-0 right-0 flex-row justify-center"
              style={{ bottom: 22, gap: 4 }}
            >
              {allPhotos.slice(0, 5).map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor:
                      i === safeIndex ? "#fff" : "rgba(255,255,255,0.5)",
                  }}
                />
              ))}
              {allPhotos.length > 5 && (
                <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 8 }}>
                  +{allPhotos.length - 5}
                </Text>
              )}
            </View>
          )}

          {/* Price overlay */}
          <View className="absolute bottom-1.5 left-1.5 bg-dark-900/80 rounded-lg px-2 py-0.5">
            <Text className="text-white font-bold text-sm">
              {listing.totalPrice > 0
                ? formatPrice(listing.totalPrice)
                : "TBD"}
            </Text>
          </View>
          {/* Assignment Fee badge */}
          {listing.assignmentFee > 0 && (
            <View className="absolute top-1.5 right-1.5 bg-green-500/90 rounded-lg px-1.5 py-0.5">
              <Text className="text-white font-semibold text-[10px]">
                Fee: {formatPrice(listing.assignmentFee)}
              </Text>
            </View>
          )}
        </View>

        {/* Info — compact */}
        <View className="p-2">
          <Text className="text-dark-900 font-bold text-xs" numberOfLines={1}>
            {listing.title}
          </Text>
          <Text
            className="text-dark-500 text-[10px] mt-0.5"
            numberOfLines={1}
          >
            {listing.propertyAddress.city}, {listing.propertyAddress.state}
          </Text>

          {/* Details row */}
          <View className="flex-row items-center mt-1.5 gap-1.5 flex-wrap">
            <Badge
              label={
                propertyTypeLabels[listing.propertyType] ||
                listing.propertyType
              }
              variant="primary"
              size="sm"
            />
            {listing.bedrooms > 0 && (
              <Text className="text-dark-600 text-[10px]">
                {listing.bedrooms}bd
              </Text>
            )}
            {listing.bathrooms > 0 && (
              <Text className="text-dark-600 text-[10px]">
                {listing.bathrooms}ba
              </Text>
            )}
            {listing.sqft > 0 && (
              <Text className="text-dark-600 text-[10px]">
                {listing.sqft.toLocaleString()}sf
              </Text>
            )}
          </View>

          {/* ARV */}
          {listing.estimatedArv > 0 && (
            <Text className="text-dark-400 text-[10px] mt-1">
              ARV: {formatPrice(listing.estimatedArv)}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
