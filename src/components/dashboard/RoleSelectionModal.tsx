import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { httpsCallable } from "firebase/functions";
import { functions } from "../../lib/firebase";
import { useAuthStore } from "../../store/auth";
import { USER_TYPES, UserType } from "../../types";
import { Button } from "../common";

export function RoleSelectionModal() {
  const [userType, setUserType] = useState<UserType | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSelect = async () => {
    if (!userType) return;
    setLoading(true);
    setError("");
    try {
      const updateProfile = httpsCallable(functions, "updateProfile");
      await updateProfile({ userType });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-dark-50"
      contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}
    >
      <View className="bg-white rounded-2xl p-8 max-w-lg self-center w-full border border-dark-100">
        <Text className="text-2xl font-bold text-dark-900 mb-2 text-center">
          How will you use Flip?
        </Text>
        <Text className="text-dark-500 mb-6 text-center">
          Select your role to personalize your dashboard
        </Text>

        {USER_TYPES.map((type) => (
          <TouchableOpacity
            key={type.value}
            onPress={() => setUserType(type.value)}
            className={`rounded-2xl border-2 p-5 mb-3 ${
              userType === type.value
                ? "border-primary-600 bg-primary-50"
                : "border-dark-100 bg-white"
            }`}
          >
            <Text className="text-2xl mb-2">{type.icon}</Text>
            <Text className="text-lg font-bold text-dark-900">
              {type.label}
            </Text>
            <Text className="text-dark-500 mt-1">{type.description}</Text>
          </TouchableOpacity>
        ))}

        {error ? (
          <Text className="text-red-500 text-sm mb-3 text-center">
            {error}
          </Text>
        ) : null}

        <Button
          title="Continue"
          onPress={handleSelect}
          disabled={!userType}
          loading={loading}
          fullWidth
          size="lg"
          className="mt-2"
        />
      </View>
    </ScrollView>
  );
}
