import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useListing, useIsListingSaved, useToggleSaveListing } from "../../../src/hooks/useListings";
import { useAuthStore } from "../../../src/store/auth";
import { Loading, Avatar, Badge, Button } from "../../../src/components/common";
import { StarRating } from "../../../src/components/review/StarRating";

const { width } = Dimensions.get("window");

const propertyTypeLabels: Record<string, string> = {
  single_family: "Single Family",
  multi_family: "Multi Family",
  condo: "Condo",
  townhouse: "Townhouse",
  land: "Land",
  commercial: "Commercial",
  mobile_home: "Mobile Home",
  other: "Other",
};

const conditionLabels: Record<string, string> = {
  excellent: "Excellent",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
  needs_rehab: "Needs Rehab",
};

function formatPrice(price: number): string {
  return `$${price.toLocaleString()}`;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-2 border-b border-dark-50">
      <Text className="text-dark-500">{label}</Text>
      <Text className="text-dark-900 font-medium">{value}</Text>
    </View>
  );
}

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: listing, isLoading } = useListing(id);
  const { data: isSaved } = useIsListingSaved(id);
  const toggleSave = useToggleSaveListing();
  const [photoIndex, setPhotoIndex] = useState(0);

  if (isLoading || !listing) {
    return <Loading fullScreen />;
  }

  const isOwner = user?.id === listing.sellerId;
  const photos = listing.photos?.length > 0 ? listing.photos : [];

  return (
    <>
      <Stack.Screen options={{ title: listing.title, headerShown: true }} />
      <ScrollView className="flex-1 bg-white">
        {/* Photo Carousel */}
        <View className="relative">
          {photos.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                const index = Math.round(
                  e.nativeEvent.contentOffset.x / width
                );
                setPhotoIndex(index);
              }}
            >
              {photos.map((uri, i) => (
                <Image
                  key={i}
                  source={{ uri }}
                  style={{ width, height: 300 }}
                  contentFit="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <View
              style={{ width, height: 300 }}
              className="bg-dark-100 items-center justify-center"
            >
              <Text className="text-6xl">🏠</Text>
            </View>
          )}
          {photos.length > 1 && (
            <View className="absolute bottom-3 self-center flex-row">
              {photos.map((_, i) => (
                <View
                  key={i}
                  className={`w-2 h-2 rounded-full mx-1 ${
                    i === photoIndex ? "bg-white" : "bg-white/50"
                  }`}
                />
              ))}
            </View>
          )}
          {/* Save button */}
          {!isOwner && (
            <TouchableOpacity
              className="absolute top-3 right-3 bg-white/90 rounded-full w-10 h-10 items-center justify-center"
              onPress={() =>
                toggleSave.mutate({ listingId: id, isSaved: !!isSaved })
              }
            >
              <Text className="text-xl">{isSaved ? "❤️" : "🤍"}</Text>
            </TouchableOpacity>
          )}
        </View>

        <View className="px-4 py-4">
          {/* Price section */}
          <View className="flex-row justify-between items-start mb-2">
            <View>
              <Text className="text-3xl font-bold text-dark-900">
                {formatPrice(listing.totalPrice)}
              </Text>
              <Text className="text-green-600 font-semibold">
                Assignment Fee: {formatPrice(listing.assignmentFee)}
              </Text>
            </View>
            <Badge
              label={listing.status.replace("_", " ")}
              variant={listing.status === "active" ? "success" : "neutral"}
              size="md"
            />
          </View>

          {/* Title & Address */}
          <Text className="text-xl font-bold text-dark-900 mt-2">
            {listing.title}
          </Text>
          <Text className="text-dark-500 mt-1">
            {listing.propertyAddress.street},{" "}
            {listing.propertyAddress.city},{" "}
            {listing.propertyAddress.state}{" "}
            {listing.propertyAddress.zip}
          </Text>
          {listing.propertyAddress.county && (
            <Text className="text-dark-400 text-sm">
              {listing.propertyAddress.county} County
            </Text>
          )}

          {/* Quick stats */}
          <View className="flex-row mt-4 gap-4">
            <Badge
              label={propertyTypeLabels[listing.propertyType] || listing.propertyType}
              variant="primary"
              size="md"
            />
            {listing.bedrooms > 0 && (
              <Text className="text-dark-700">{listing.bedrooms} Beds</Text>
            )}
            {listing.bathrooms > 0 && (
              <Text className="text-dark-700">{listing.bathrooms} Baths</Text>
            )}
            {listing.sqft > 0 && (
              <Text className="text-dark-700">{listing.sqft.toLocaleString()} sqft</Text>
            )}
          </View>

          {/* Description */}
          {listing.description && (
            <View className="mt-6">
              <Text className="text-dark-900 font-bold text-lg mb-2">
                Description
              </Text>
              <Text className="text-dark-600 leading-6">
                {listing.description}
              </Text>
            </View>
          )}

          {/* Property Details */}
          <View className="mt-6">
            <Text className="text-dark-900 font-bold text-lg mb-2">
              Property Details
            </Text>
            <DetailRow label="Property Type" value={propertyTypeLabels[listing.propertyType] || listing.propertyType} />
            <DetailRow label="Condition" value={conditionLabels[listing.propertyCondition] || listing.propertyCondition} />
            {listing.bedrooms > 0 && <DetailRow label="Bedrooms" value={String(listing.bedrooms)} />}
            {listing.bathrooms > 0 && <DetailRow label="Bathrooms" value={String(listing.bathrooms)} />}
            {listing.sqft > 0 && <DetailRow label="Square Feet" value={listing.sqft.toLocaleString()} />}
            {listing.lotSizeSqft > 0 && <DetailRow label="Lot Size" value={`${listing.lotSizeSqft.toLocaleString()} sqft`} />}
            {listing.yearBuilt > 0 && <DetailRow label="Year Built" value={String(listing.yearBuilt)} />}
          </View>

          {/* Contract Details */}
          <View className="mt-6">
            <Text className="text-dark-900 font-bold text-lg mb-2">
              Contract Details
            </Text>
            <DetailRow label="Contract Price" value={formatPrice(listing.contractPrice)} />
            <DetailRow label="Assignment Fee" value={formatPrice(listing.assignmentFee)} />
            <DetailRow label="Total Price" value={formatPrice(listing.totalPrice)} />
            {listing.estimatedArv > 0 && <DetailRow label="Estimated ARV" value={formatPrice(listing.estimatedArv)} />}
            {listing.estimatedRepairCost > 0 && <DetailRow label="Est. Repair Cost" value={formatPrice(listing.estimatedRepairCost)} />}
            {listing.earnestMoneyDeposit > 0 && <DetailRow label="Earnest Money" value={formatPrice(listing.earnestMoneyDeposit)} />}
          </View>

          {/* Seller Card */}
          <TouchableOpacity
            className="mt-6 bg-dark-50 rounded-xl p-4 flex-row items-center"
            onPress={() => router.push(`/user/${listing.sellerId}`)}
          >
            <Avatar
              uri={listing.sellerAvatarUrl}
              name={listing.sellerDisplayName}
              size="lg"
            />
            <View className="ml-3 flex-1">
              <Text className="text-dark-900 font-bold text-base">
                {listing.sellerDisplayName}
              </Text>
              <Text className="text-dark-500 text-sm">
                @{listing.sellerUsername}
              </Text>
            </View>
            <Text className="text-dark-400">›</Text>
          </TouchableOpacity>

          {/* Stats */}
          <View className="flex-row mt-4 gap-6 justify-center">
            <Text className="text-dark-400 text-sm">
              {listing.viewCount} views
            </Text>
            <Text className="text-dark-400 text-sm">
              {listing.saveCount} saves
            </Text>
            <Text className="text-dark-400 text-sm">
              {listing.offerCount} offers
            </Text>
          </View>
        </View>

        {/* Bottom spacing for action bar */}
        <View className="h-24" />
      </ScrollView>

      {/* Action Bar */}
      {!isOwner && listing.status === "active" && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-dark-100 px-4 py-4 flex-row gap-3">
          <Button
            title="Message"
            variant="outline"
            onPress={() =>
              router.push({
                pathname: "/(tabs)/messages/new" as any,
                params: { listingId: id, sellerId: listing.sellerId },
              })
            }
            className="flex-1"
          />
          <Button
            title="Make Offer"
            onPress={() => router.push(`/listing/${id}/make-offer`)}
            className="flex-1"
          />
        </View>
      )}

      {isOwner && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-dark-100 px-4 py-4 flex-row gap-3">
          <Button
            title="Edit"
            variant="outline"
            onPress={() => router.push(`/listing/${id}/edit`)}
            className="flex-1"
          />
          <Button
            title="View Offers"
            onPress={() => router.push(`/listing/${id}/offers`)}
            className="flex-1"
          />
        </View>
      )}
    </>
  );
}
