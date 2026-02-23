import { View, Text } from "react-native";

interface BadgeProps {
  label: string;
  variant?: "primary" | "success" | "warning" | "danger" | "neutral";
  size?: "sm" | "md";
}

const variants = {
  primary: "bg-primary-100 text-primary-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  neutral: "bg-dark-100 text-dark-600",
};

export function Badge({ label, variant = "neutral", size = "sm" }: BadgeProps) {
  const padding = size === "sm" ? "px-2 py-0.5" : "px-3 py-1";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  return (
    <View className={`rounded-full ${padding} self-start`} style={{ backgroundColor: undefined }}>
      <Text className={`${textSize} font-medium ${variants[variant]}`}>
        {label}
      </Text>
    </View>
  );
}
