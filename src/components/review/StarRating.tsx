import { View, Text, TouchableOpacity } from "react-native";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRate?: (rating: number) => void;
  showValue?: boolean;
}

const sizes = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-2xl",
};

export function StarRating({
  rating,
  maxRating = 5,
  size = "md",
  interactive = false,
  onRate,
  showValue = false,
}: StarRatingProps) {
  const stars = Array.from({ length: maxRating }, (_, i) => i + 1);

  return (
    <View className="flex-row items-center">
      {stars.map((star) => {
        const filled = star <= Math.round(rating);
        const StarWrapper = interactive ? TouchableOpacity : View;

        return (
          <StarWrapper
            key={star}
            onPress={interactive ? () => onRate?.(star) : undefined}
            className="mr-0.5"
          >
            <Text className={`${sizes[size]} ${filled ? "text-yellow-400" : "text-dark-200"}`}>
              {filled ? "\u2605" : "\u2606"}
            </Text>
          </StarWrapper>
        );
      })}
      {showValue && (
        <Text className="text-dark-500 text-sm ml-1">
          {rating > 0 ? rating.toFixed(1) : "N/A"}
        </Text>
      )}
    </View>
  );
}
