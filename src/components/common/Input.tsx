import { View, Text, TextInput, TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  containerClassName = "",
  className = "",
  ...props
}: InputProps) {
  const borderColor = error ? "border-red-500" : "border-dark-300";

  return (
    <View className={`mb-4 ${containerClassName}`}>
      {label && (
        <Text className="text-dark-700 font-medium mb-1 text-sm">{label}</Text>
      )}
      <TextInput
        className={`border ${borderColor} rounded-xl px-4 py-3 text-dark-900 text-base bg-white ${className}`}
        placeholderTextColor="#94a3b8"
        {...props}
      />
      {error && (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      )}
    </View>
  );
}
