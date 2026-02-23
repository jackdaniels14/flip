import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { httpsCallable } from "firebase/functions";
import { functions } from "../../../src/lib/firebase";
import { useAuthStore } from "../../../src/store/auth";
import { Button, Input, Avatar } from "../../../src/components/common";

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [state, setState] = useState(user?.location?.state || "");
  const [city, setCity] = useState(user?.location?.city || "");
  const [avatarUri, setAvatarUri] = useState("");
  const [loading, setLoading] = useState(false);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert("Error", "Display name is required");
      return;
    }
    setLoading(true);
    try {
      const updateProfile = httpsCallable(functions, "updateProfile");
      await updateProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
        phone: phone.trim(),
        state,
        city: city.trim(),
        avatarUri,
      });
      router.back();
    } catch {
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white px-6 py-4">
      <TouchableOpacity onPress={pickAvatar} className="items-center mb-6">
        {avatarUri ? (
          <Image
            source={{ uri: avatarUri }}
            className="w-24 h-24 rounded-full"
            contentFit="cover"
          />
        ) : (
          <Avatar
            uri={user?.avatarUrl}
            name={user?.displayName}
            size="xl"
          />
        )}
        <Text className="text-primary-600 text-sm mt-2">Change Photo</Text>
      </TouchableOpacity>

      <Input
        label="Display Name"
        value={displayName}
        onChangeText={setDisplayName}
      />
      <Input
        label="Bio"
        value={bio}
        onChangeText={setBio}
        multiline
        numberOfLines={3}
        className="h-20"
      />
      <Input
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <Input
        label="State"
        value={state}
        onChangeText={setState}
        autoCapitalize="characters"
        maxLength={2}
      />
      <Input
        label="City"
        value={city}
        onChangeText={setCity}
      />

      <Button
        title="Save Changes"
        onPress={handleSave}
        loading={loading}
        fullWidth
        size="lg"
        className="mt-4"
      />
    </ScrollView>
  );
}
