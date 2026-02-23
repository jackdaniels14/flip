import { View, Text } from "react-native";
import { Image } from "expo-image";

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeMap = {
  sm: { container: "w-8 h-8", text: "text-xs" },
  md: { container: "w-10 h-10", text: "text-sm" },
  lg: { container: "w-16 h-16", text: "text-xl" },
  xl: { container: "w-24 h-24", text: "text-3xl" },
};

export function Avatar({ uri, name, size = "md", className = "" }: AvatarProps) {
  const s = sizeMap[size];
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  if (uri) {
    return (
      <Image
        source={{ uri }}
        className={`${s.container} rounded-full ${className}`}
        contentFit="cover"
        transition={200}
      />
    );
  }

  return (
    <View
      className={`${s.container} rounded-full bg-primary-100 items-center justify-center ${className}`}
    >
      <Text className={`${s.text} font-bold text-primary-600`}>{initials}</Text>
    </View>
  );
}
