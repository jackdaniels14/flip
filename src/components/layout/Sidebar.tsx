import { View, Text, TouchableOpacity } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { useConversations } from "../../hooks/useMessages";
import { useUnreadCount } from "../../hooks/useNotifications";
import { useAuthStore } from "../../store/auth";

interface SidebarItem {
  name: string;
  icon: string;
  route: string;
  segment: string;
}

const ITEMS: SidebarItem[] = [
  { name: "Home", icon: "\u{1F3E0}", route: "/(tabs)", segment: "index" },
  { name: "Search", icon: "\u{1F50D}", route: "/(tabs)/search", segment: "search" },
  { name: "Create", icon: "\u{2795}", route: "/(tabs)/create", segment: "create" },
  { name: "Messages", icon: "\u{1F4AC}", route: "/(tabs)/messages", segment: "messages" },
  { name: "Alerts", icon: "\u{1F514}", route: "/(tabs)/notifications", segment: "notifications" },
  { name: "Profile", icon: "\u{1F464}", route: "/(tabs)/profile", segment: "profile" },
];

export function Sidebar() {
  const router = useRouter();
  const segments = useSegments();
  const { totalUnread } = useConversations();
  const currentUser = useAuthStore((s) => s.user);
  const notifUnread = useUnreadCount(currentUser?.id);

  const activeSegment = (segments as string[])[1] || "index";

  return (
    <View
      style={{
        width: 64,
        backgroundColor: "#fff",
        borderRightWidth: 1,
        borderRightColor: "#e2e8f0",
        paddingTop: 16,
        alignItems: "center",
      }}
    >
      {/* Brand */}
      <View
        style={{
          marginBottom: 20,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#e2e8f0",
          width: "100%",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#2563eb", fontWeight: "800", fontSize: 22 }}>
          F
        </Text>
      </View>

      {/* Nav Items */}
      {ITEMS.map((item) => {
        const active =
          item.segment === activeSegment ||
          (item.segment === "index" && activeSegment === "(tabs)");

        return (
          <TouchableOpacity
            key={item.name}
            onPress={() => router.navigate(item.route as any)}
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 4,
              backgroundColor: active ? "#eff6ff" : "transparent",
            }}
          >
            <View style={{ position: "relative" }}>
              <Text
                style={{
                  fontSize: 20,
                  opacity: active ? 1 : 0.45,
                }}
              >
                {item.icon}
              </Text>
              {item.name === "Alerts" && notifUnread > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -8,
                    backgroundColor: "#ef4444",
                    borderRadius: 8,
                    width: 16,
                    height: 16,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 9,
                      fontWeight: "700",
                    }}
                  >
                    {notifUnread > 9 ? "9+" : notifUnread}
                  </Text>
                </View>
              )}
              {item.name === "Messages" && totalUnread > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -8,
                    backgroundColor: "#ef4444",
                    borderRadius: 8,
                    width: 16,
                    height: 16,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 9,
                      fontWeight: "700",
                    }}
                  >
                    {totalUnread > 9 ? "9+" : totalUnread}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{
                fontSize: 9,
                marginTop: 2,
                fontWeight: active ? "600" : "400",
                color: active ? "#2563eb" : "#94a3b8",
              }}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
