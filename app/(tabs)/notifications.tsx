import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "../../src/store/auth";
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  AppNotification,
} from "../../src/hooks/useNotifications";

const typeIcons: Record<string, string> = {
  new_listing: "\uD83C\uDFE0",
  offer_received: "\uD83D\uDCE9",
  offer_accepted: "\u2705",
  offer_rejected: "\u274C",
  offer_countered: "\uD83D\uDD04",
  message_received: "\uD83D\uDCAC",
  payment_confirmed: "\uD83D\uDCB0",
  review_received: "\u2B50",
};

function timeAgo(timestamp: any): string {
  if (!timestamp?.toDate) return "";
  const diff = Date.now() - timestamp.toDate().getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function NotificationItem({
  notification,
  onPress,
}: {
  notification: AppNotification;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "row",
        padding: 16,
        backgroundColor: notification.read ? "#fff" : "#f0f9ff",
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
      }}
    >
      <Text style={{ fontSize: 24, marginRight: 12 }}>
        {typeIcons[notification.type] || "\uD83D\uDD14"}
      </Text>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 14,
            fontWeight: notification.read ? "400" : "600",
            color: "#0f172a",
            marginBottom: 2,
          }}
        >
          {notification.title}
        </Text>
        <Text style={{ fontSize: 13, color: "#64748b" }} numberOfLines={2}>
          {notification.body}
        </Text>
        <Text style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
          {timeAgo(notification.createdAt)}
        </Text>
      </View>
      {!notification.read && (
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: "#2563eb",
            alignSelf: "center",
          }}
        />
      )}
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { notifications, loading } = useNotifications(user?.id);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const handlePress = (notification: AppNotification) => {
    if (!notification.read) {
      markRead.mutate(notification.id);
    }

    // Navigate based on notification data
    const { screen, listingId, offerId, conversationId } = notification.data || {};
    if (screen === "listing" && listingId) {
      router.push(`/listing/${listingId}`);
    } else if (screen === "offer" && offerId) {
      router.push(`/offer/${offerId}`);
    } else if (screen === "conversation" && conversationId) {
      router.push(`/(tabs)/messages/${conversationId}`);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#f1f5f9",
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "700", flex: 1 }}>
          Notifications
        </Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={() => markAllRead.mutate()}>
            <Text style={{ fontSize: 14, color: "#2563eb" }}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NotificationItem notification={item} onPress={() => handlePress(item)} />
        )}
        ListEmptyComponent={
          <View style={{ padding: 40, alignItems: "center" }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>{"\uD83D\uDD14"}</Text>
            <Text style={{ fontSize: 16, fontWeight: "600", color: "#0f172a" }}>
              {loading ? "Loading..." : "No Notifications"}
            </Text>
            <Text style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>
              {loading ? "" : "You're all caught up!"}
            </Text>
          </View>
        }
      />
    </View>
  );
}
