import { FlatList, View, Text } from "react-native";
import { useAuthStore } from "../../../src/store/auth";
import { useUserReviews } from "../../../src/hooks/useReviews";
import { Loading, EmptyState, Avatar } from "../../../src/components/common";
import { StarRating } from "../../../src/components/review/StarRating";
import { Review } from "../../../src/types";

function ReviewCard({ review }: { review: Review }) {
  return (
    <View className="bg-white rounded-xl border border-dark-100 p-4 mb-3">
      <View className="flex-row items-center mb-2">
        <Avatar
          uri={review.reviewerAvatarUrl}
          name={review.reviewerDisplayName}
          size="sm"
        />
        <View className="ml-2 flex-1">
          <Text className="text-dark-900 font-semibold">
            {review.reviewerDisplayName}
          </Text>
          <Text className="text-dark-400 text-xs">
            {review.reviewerRole === "buyer" ? "Buyer" : "Seller"}
          </Text>
        </View>
        <StarRating rating={review.rating} size="sm" />
      </View>
      {review.title && (
        <Text className="text-dark-900 font-medium mb-1">{review.title}</Text>
      )}
      {review.text && (
        <Text className="text-dark-600 text-sm">{review.text}</Text>
      )}
    </View>
  );
}

export default function ReviewsScreen() {
  const user = useAuthStore((s) => s.user);
  const { data: reviews, isLoading } = useUserReviews(user?.id || "");

  if (isLoading) return <Loading fullScreen />;

  return (
    <View className="flex-1 bg-dark-50">
      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ReviewCard review={item} />}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <EmptyState
            icon="⭐"
            title="No Reviews Yet"
            message="Reviews from completed transactions will appear here"
          />
        }
      />
    </View>
  );
}
