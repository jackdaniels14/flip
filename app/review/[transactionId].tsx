import { useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getTransaction } from "../../src/services/firestore";
import { useCreateReview } from "../../src/hooks/useReviews";
import { useAuthStore } from "../../src/store/auth";
import { Loading, Button, Input } from "../../src/components/common";
import { StarRating } from "../../src/components/review/StarRating";

export default function ReviewScreen() {
  const { transactionId } = useLocalSearchParams<{
    transactionId: string;
  }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const createReview = useCreateReview();

  const { data: transaction, isLoading } = useQuery({
    queryKey: ["transactions", transactionId],
    queryFn: () => getTransaction(transactionId),
    enabled: !!transactionId,
  });

  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  if (isLoading || !transaction) return <Loading fullScreen />;

  const isBuyer = user?.id === transaction.buyerId;
  const revieweeName = isBuyer
    ? transaction.sellerDisplayName
    : transaction.buyerDisplayName;

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert("Error", "Please select a rating");
      return;
    }
    try {
      await createReview.mutateAsync({
        transactionId,
        rating,
        title: title.trim(),
        text: text.trim(),
      });
      Alert.alert("Success", "Review submitted!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to submit review");
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Leave Review", headerShown: true }} />
      <ScrollView className="flex-1 bg-white px-6 py-6">
        <Text className="text-2xl font-bold text-dark-900 mb-2">
          Review {revieweeName}
        </Text>
        <Text className="text-dark-500 mb-6">
          for {transaction.listingTitle}
        </Text>

        {/* Rating */}
        <View className="items-center mb-6">
          <Text className="text-dark-700 font-medium mb-3">
            How was your experience?
          </Text>
          <StarRating
            rating={rating}
            size="lg"
            interactive
            onRate={setRating}
          />
        </View>

        <Input
          label="Title (optional)"
          placeholder="Great deal!"
          value={title}
          onChangeText={setTitle}
        />
        <Input
          label="Review (optional)"
          placeholder="Tell others about your experience..."
          value={text}
          onChangeText={setText}
          multiline
          numberOfLines={4}
          className="h-28"
        />

        <Button
          title="Submit Review"
          onPress={handleSubmit}
          loading={createReview.isPending}
          fullWidth
          size="lg"
          disabled={rating === 0}
        />
      </ScrollView>
    </>
  );
}
