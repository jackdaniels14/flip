import { View, Text, Alert, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../../src/hooks/useAuth";
import { Button } from "../../../src/components/common";

export default function SettingsScreen() {
  const router = useRouter();
  const { logout, user } = useAuth();

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            // TODO: Implement account deletion via Cloud Function
            Alert.alert("Contact Support", "Please email support to delete your account.");
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-white px-6 py-6">
      <View className="bg-dark-50 rounded-xl p-4 mb-6">
        <Text className="text-dark-700 font-medium mb-1">Email</Text>
        <Text className="text-dark-900">{user?.email}</Text>
      </View>

      <View className="bg-dark-50 rounded-xl p-4 mb-6">
        <Text className="text-dark-700 font-medium mb-1">Username</Text>
        <Text className="text-dark-900">@{user?.username}</Text>
      </View>

      <TouchableOpacity
        onPress={() => router.push("/(tabs)/profile/deal-preferences")}
        className="bg-dark-50 rounded-xl p-4 mb-6 flex-row justify-between items-center"
      >
        <View>
          <Text className="text-dark-700 font-medium mb-1">Deal Preferences</Text>
          <Text className="text-dark-500 text-sm">States, property types, max price</Text>
        </View>
        <Text className="text-dark-400 text-lg">→</Text>
      </TouchableOpacity>

      <Button
        title="Sign Out"
        variant="outline"
        onPress={logout}
        fullWidth
        className="mb-4"
      />

      <Button
        title="Delete Account"
        variant="danger"
        onPress={handleDeleteAccount}
        fullWidth
      />
    </View>
  );
}
