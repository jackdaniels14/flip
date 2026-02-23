import { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { httpsCallable } from "firebase/functions";
import { functions } from "../../src/lib/firebase";
import { useAuthStore } from "../../src/store/auth";
import { Button, Input, Avatar } from "../../src/components/common";
import { US_STATES, USER_TYPES, PROPERTY_TYPES, UserType, PropertyType } from "../../src/types";
import { updateNotificationPreferences } from "../../src/services/functions";

export default function OnboardingScreen() {
  const router = useRouter();
  const firebaseUser = useAuthStore((s) => s.firebaseUser);

  const [step, setStep] = useState<number>(1);
  const [userType, setUserType] = useState<UserType | "">("");
  const [displayName, setDisplayName] = useState("");
  const [avatarUri, setAvatarUri] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [preferredStates, setPreferredStates] = useState<string[]>([]);
  const [preferredPropertyTypes, setPreferredPropertyTypes] = useState<PropertyType[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const PRICE_RANGES = [
    { label: "$50K", value: 50000 },
    { label: "$100K", value: 100000 },
    { label: "$150K", value: 150000 },
    { label: "$200K", value: 200000 },
    { label: "$300K", value: 300000 },
    { label: "$500K", value: 500000 },
    { label: "$1M", value: 1000000 },
    { label: "No Limit", value: 0 },
  ];

  const showDealPrefs = userType === "flipper" || userType === "agent";

  const toggleState = (val: string) => {
    setPreferredStates((prev) =>
      prev.includes(val) ? prev.filter((s) => s !== val) : [...prev, val]
    );
  };

  const togglePropertyType = (val: PropertyType) => {
    setPreferredPropertyTypes((prev) =>
      prev.includes(val) ? prev.filter((t) => t !== val) : [...prev, val]
    );
  };

  const handleStepContinue = () => {
    if (step === 1) {
      setStep(showDealPrefs ? 1.5 : 2);
    } else if (step === 1.5) {
      setStep(2);
    }
  };

  const handleStepBack = () => {
    if (step === 2) {
      setStep(showDealPrefs ? 1.5 : 1);
    } else if (step === 1.5) {
      setStep(1);
    }
  };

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

  const handleComplete = async () => {
    if (!displayName.trim()) {
      setError("Display name is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const completeOnboarding = httpsCallable(functions, "completeOnboarding");
      await completeOnboarding({
        displayName: displayName.trim(),
        bio: bio.trim(),
        state,
        city: city.trim(),
        avatarUri,
        userType,
      });

      // Save deal preferences for flippers/agents
      if (showDealPrefs && (preferredStates.length > 0 || preferredPropertyTypes.length > 0 || maxPrice)) {
        await updateNotificationPreferences({
          preferredStates: preferredStates.length > 0 ? preferredStates : undefined,
          preferredPropertyTypes: preferredPropertyTypes.length > 0 ? preferredPropertyTypes : undefined,
          maxPrice: maxPrice || undefined,
        });
      }

      router.replace("/(tabs)");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 ? (
            <View className="flex-1 px-6 py-8">
              <Text className="text-3xl font-bold text-dark-900 mb-2">
                How will you use Flip?
              </Text>
              <Text className="text-dark-500 mb-8">
                This helps us personalize your experience
              </Text>

              {USER_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  onPress={() => setUserType(type.value)}
                  className={`rounded-2xl border-2 p-5 mb-4 ${
                    userType === type.value
                      ? "border-primary-600 bg-primary-50"
                      : "border-dark-100 bg-white"
                  }`}
                >
                  <Text className="text-2xl mb-2">{type.icon}</Text>
                  <Text className="text-lg font-bold text-dark-900">
                    {type.label}
                  </Text>
                  <Text className="text-dark-500 mt-1">
                    {type.description}
                  </Text>
                </TouchableOpacity>
              ))}

              <Button
                title="Continue"
                onPress={handleStepContinue}
                disabled={!userType}
                fullWidth
                size="lg"
                className="mt-4"
              />
            </View>
          ) : step === 1.5 ? (
            <View className="flex-1 px-6 py-8">
              <TouchableOpacity onPress={handleStepBack} className="mb-4">
                <Text className="text-primary-600 text-sm font-semibold">
                  ← Back
                </Text>
              </TouchableOpacity>

              <Text className="text-3xl font-bold text-dark-900 mb-2">
                What deals are you looking for?
              </Text>
              <Text className="text-dark-500 mb-6">
                We'll notify you when matching deals are posted
              </Text>

              {/* States */}
              <Text className="text-lg font-semibold text-dark-900 mb-3">
                States
              </Text>
              <View className="flex-row flex-wrap mb-6">
                {US_STATES.map((s) => (
                  <TouchableOpacity
                    key={s.value}
                    onPress={() => toggleState(s.value)}
                    className={`rounded-full px-3 py-1.5 mr-2 mb-2 border ${
                      preferredStates.includes(s.value)
                        ? "bg-primary-600 border-primary-600"
                        : "bg-white border-dark-200"
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        preferredStates.includes(s.value)
                          ? "text-white font-semibold"
                          : "text-dark-700"
                      }`}
                    >
                      {s.value}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Property Types */}
              <Text className="text-lg font-semibold text-dark-900 mb-3">
                Property Types
              </Text>
              <View className="flex-row flex-wrap mb-6">
                {PROPERTY_TYPES.map((pt) => (
                  <TouchableOpacity
                    key={pt.value}
                    onPress={() => togglePropertyType(pt.value)}
                    className={`rounded-full px-3 py-1.5 mr-2 mb-2 border ${
                      preferredPropertyTypes.includes(pt.value)
                        ? "bg-primary-600 border-primary-600"
                        : "bg-white border-dark-200"
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        preferredPropertyTypes.includes(pt.value)
                          ? "text-white font-semibold"
                          : "text-dark-700"
                      }`}
                    >
                      {pt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Max Price */}
              <Text className="text-lg font-semibold text-dark-900 mb-3">
                Max Price
              </Text>
              <View className="flex-row flex-wrap mb-6">
                {PRICE_RANGES.map((pr) => (
                  <TouchableOpacity
                    key={pr.value}
                    onPress={() => setMaxPrice(pr.value === 0 ? null : pr.value)}
                    className={`rounded-full px-3 py-1.5 mr-2 mb-2 border ${
                      (pr.value === 0 && maxPrice === null) ||
                      maxPrice === pr.value
                        ? "bg-primary-600 border-primary-600"
                        : "bg-white border-dark-200"
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        (pr.value === 0 && maxPrice === null) ||
                        maxPrice === pr.value
                          ? "text-white font-semibold"
                          : "text-dark-700"
                      }`}
                    >
                      {pr.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Button
                title="Continue"
                onPress={handleStepContinue}
                fullWidth
                size="lg"
                className="mt-4"
              />
            </View>
          ) : (
            <View className="flex-1 px-6 py-8">
              <TouchableOpacity onPress={handleStepBack} className="mb-4">
                <Text className="text-primary-600 text-sm font-semibold">
                  ← Back
                </Text>
              </TouchableOpacity>

              <Text className="text-3xl font-bold text-dark-900 mb-2">
                Complete Your Profile
              </Text>
              <Text className="text-dark-500 mb-8">
                Tell buyers and sellers a bit about yourself
              </Text>

              {/* Avatar */}
              <TouchableOpacity
                onPress={pickAvatar}
                className="items-center mb-6"
              >
                {avatarUri ? (
                  <Image
                    source={{ uri: avatarUri }}
                    className="w-24 h-24 rounded-full"
                    contentFit="cover"
                  />
                ) : (
                  <Avatar name={displayName || "?"} size="xl" />
                )}
                <Text className="text-primary-600 text-sm mt-2">
                  Tap to add photo
                </Text>
              </TouchableOpacity>

              <Input
                label="Display Name"
                placeholder="John Doe"
                value={displayName}
                onChangeText={setDisplayName}
              />
              <Input
                label="Bio (optional)"
                placeholder="Experienced wholesaler in FL..."
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                className="h-20"
              />
              <Input
                label="State (optional)"
                placeholder="e.g., FL"
                value={state}
                onChangeText={setState}
                autoCapitalize="characters"
                maxLength={2}
              />
              <Input
                label="City (optional)"
                placeholder="e.g., Miami"
                value={city}
                onChangeText={setCity}
              />

              {error ? (
                <Text className="text-red-500 text-sm mb-4 text-center">
                  {error}
                </Text>
              ) : null}

              <Button
                title="Get Started"
                onPress={handleComplete}
                loading={loading}
                fullWidth
                size="lg"
                className="mt-4"
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
