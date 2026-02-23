import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Loading } from "../../../src/components/common";
import { US_STATES, PROPERTY_TYPES, PropertyType } from "../../../src/types";
import { useDealPreferences } from "../../../src/hooks/useDealPreferences";
import { updateNotificationPreferences } from "../../../src/services/functions";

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

export default function DealPreferencesScreen() {
  const { preferences, isLoading, refetch } = useDealPreferences();

  const [preferredStates, setPreferredStates] = useState<string[]>([]);
  const [preferredPropertyTypes, setPreferredPropertyTypes] = useState<PropertyType[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (preferences) {
      setPreferredStates(preferences.preferredStates || []);
      setPreferredPropertyTypes((preferences.preferredPropertyTypes || []) as PropertyType[]);
      setMaxPrice(preferences.maxPrice ?? null);
    }
  }, [preferences]);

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

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateNotificationPreferences({
        preferredStates: preferredStates.length > 0 ? preferredStates : [],
        preferredPropertyTypes: preferredPropertyTypes.length > 0 ? preferredPropertyTypes : [],
        maxPrice: maxPrice ?? 0,
      });
      await refetch();
      Alert.alert("Saved", "Your deal preferences have been updated.");
    } catch {
      Alert.alert("Error", "Failed to save preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <Loading />;

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 24 }}>
      {/* States */}
      <Text className="text-lg font-semibold text-dark-900 mb-3">
        Preferred States
      </Text>
      <Text className="text-dark-500 text-sm mb-3">
        Get notified about deals in these states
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
      <Text className="text-dark-500 text-sm mb-3">
        Only get notified about these property types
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
      <Text className="text-dark-500 text-sm mb-3">
        Skip deals above this price
      </Text>
      <View className="flex-row flex-wrap mb-8">
        {PRICE_RANGES.map((pr) => (
          <TouchableOpacity
            key={pr.value}
            onPress={() => setMaxPrice(pr.value === 0 ? null : pr.value)}
            className={`rounded-full px-3 py-1.5 mr-2 mb-2 border ${
              (pr.value === 0 && maxPrice === null) || maxPrice === pr.value
                ? "bg-primary-600 border-primary-600"
                : "bg-white border-dark-200"
            }`}
          >
            <Text
              className={`text-sm ${
                (pr.value === 0 && maxPrice === null) || maxPrice === pr.value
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
        title="Save Preferences"
        onPress={handleSave}
        loading={saving}
        fullWidth
        size="lg"
      />
    </ScrollView>
  );
}
