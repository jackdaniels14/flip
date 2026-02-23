import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  TouchableOpacityProps,
} from "react-native";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  ...props
}: ButtonProps) {
  const baseStyle = "rounded-xl items-center justify-center flex-row";

  const variants = {
    primary: "bg-primary-600 active:bg-primary-700",
    secondary: "bg-dark-700 active:bg-dark-600",
    outline: "border-2 border-primary-600 bg-transparent",
    ghost: "bg-transparent",
    danger: "bg-red-600 active:bg-red-700",
  };

  const sizes = {
    sm: "px-4 py-2",
    md: "px-6 py-3",
    lg: "px-8 py-4",
  };

  const textVariants = {
    primary: "text-white",
    secondary: "text-white",
    outline: "text-primary-600",
    ghost: "text-primary-600",
    danger: "text-white",
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  const disabledStyle = disabled || loading ? "opacity-50" : "";
  const widthStyle = fullWidth ? "w-full" : "";

  return (
    <TouchableOpacity
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${disabledStyle} ${widthStyle} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "outline" || variant === "ghost" ? "#2563eb" : "#fff"}
          size="small"
        />
      ) : (
        <Text
          className={`font-semibold ${textVariants[variant]} ${textSizes[size]}`}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
