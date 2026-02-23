import { View, ActivityIndicator, Text } from "react-native";

interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export function Loading({ message, fullScreen = false }: LoadingProps) {
  const containerClass = fullScreen
    ? "flex-1 items-center justify-center bg-white"
    : "items-center justify-center py-8";

  return (
    <View className={containerClass}>
      <ActivityIndicator size="large" color="#2563eb" />
      {message && (
        <Text className="text-dark-500 mt-3 text-sm">{message}</Text>
      )}
    </View>
  );
}
