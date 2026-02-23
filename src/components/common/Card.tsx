import { View, ViewProps } from "react-native";

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <View
      className={`bg-white rounded-2xl shadow-sm border border-dark-100 ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
