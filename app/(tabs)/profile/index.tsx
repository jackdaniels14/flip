import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../../src/hooks/useAuth";
import { Avatar, Button } from "../../../src/components/common";
import { StarRating } from "../../../src/components/review/StarRating";

function MenuItem({
  icon,
  label,
  onPress,
  badge,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  badge?: string;
}) {
  return (
    <TouchableOpacity
      className="flex-row items-center px-4 py-4 border-b border-dark-50"
      onPress={onPress}
    >
      <Text className="text-xl mr-3">{icon}</Text>
      <Text className="flex-1 text-base text-dark-800">{label}</Text>
      {badge && (
        <View className="bg-primary-100 rounded-full px-2 py-0.5 mr-2">
          <Text className="text-primary-700 text-xs font-semibold">
            {badge}
          </Text>
        </View>
      )}
      <Text className="text-dark-400">›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Profile Header */}
      <View className="items-center px-6 pt-6 pb-4">
        <Avatar
          uri={user.avatarUrl}
          name={user.displayName}
          size="xl"
        />
        <Text className="text-2xl font-bold text-dark-900 mt-3">
          {user.displayName}
        </Text>
        <Text className="text-dark-500 text-sm">@{user.username}</Text>

        {user.ratingCount > 0 && (
          <View className="flex-row items-center mt-2">
            <StarRating rating={user.ratingAvg} size="sm" />
            <Text className="text-dark-500 text-sm ml-1">
              ({user.ratingCount})
            </Text>
          </View>
        )}

        {/* Stats */}
        <View className="flex-row mt-4 gap-8">
          <View className="items-center">
            <Text className="text-dark-900 font-bold text-lg">
              {user.listingCount}
            </Text>
            <Text className="text-dark-500 text-xs">Listings</Text>
          </View>
          <View className="items-center">
            <Text className="text-dark-900 font-bold text-lg">
              {user.completedTransactionCount}
            </Text>
            <Text className="text-dark-500 text-xs">Deals</Text>
          </View>
          <View className="items-center">
            <Text className="text-dark-900 font-bold text-lg">
              {user.ratingAvg > 0 ? user.ratingAvg.toFixed(1) : "N/A"}
            </Text>
            <Text className="text-dark-500 text-xs">Rating</Text>
          </View>
        </View>

        {user.bio ? (
          <Text className="text-dark-600 text-center mt-3 px-4">
            {user.bio}
          </Text>
        ) : null}
      </View>

      {/* Stripe Connect status */}
      {!user.stripeConnectOnboarded && (
        <TouchableOpacity
          className="mx-4 mb-4 bg-yellow-50 border border-yellow-200 rounded-xl p-4"
          onPress={() => router.push("/(tabs)/profile/stripe-onboarding")}
        >
          <Text className="text-yellow-800 font-semibold">
            💳 Set up payments to receive funds
          </Text>
          <Text className="text-yellow-700 text-sm mt-1">
            Connect your Stripe account to get paid for your deals
          </Text>
        </TouchableOpacity>
      )}

      {/* Menu items */}
      <View className="border-t border-dark-100">
        <MenuItem
          icon="✏️"
          label="Edit Profile"
          onPress={() => router.push("/(tabs)/profile/edit")}
        />
        <MenuItem
          icon="📋"
          label="My Listings"
          onPress={() => router.push("/(tabs)/profile/my-listings")}
          badge={user.listingCount > 0 ? String(user.listingCount) : undefined}
        />
        <MenuItem
          icon="🤝"
          label="My Offers"
          onPress={() => router.push("/(tabs)/profile/my-offers")}
        />
        <MenuItem
          icon="💰"
          label="Transactions"
          onPress={() => router.push("/(tabs)/profile/transactions")}
        />
        <MenuItem
          icon="⭐"
          label="Reviews"
          onPress={() => router.push("/(tabs)/profile/reviews")}
        />
        <MenuItem
          icon="💳"
          label="Payment Setup"
          onPress={() => router.push("/(tabs)/profile/stripe-onboarding")}
        />
        <MenuItem
          icon="⚙️"
          label="Settings"
          onPress={() => router.push("/(tabs)/profile/settings")}
        />
      </View>

      <View className="px-6 py-6">
        <Button
          title="Sign Out"
          variant="outline"
          onPress={logout}
          fullWidth
        />
      </View>
    </ScrollView>
  );
}
