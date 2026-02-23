import { View, Text } from "react-native";
import { useConversations } from "../../../hooks/useMessages";

export function MessageContextPanel() {
  const { conversations, totalUnread } = useConversations();

  return (
    <View style={{ padding: 16 }}>
      <Text
        style={{
          fontSize: 11,
          fontWeight: "700",
          color: "#64748b",
          letterSpacing: 0.5,
          textTransform: "uppercase",
          marginBottom: 12,
        }}
      >
        Messages
      </Text>

      <View style={{ flexDirection: "row", marginBottom: 16 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: "#f8fafc",
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
            marginRight: 8,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: "700", color: "#0f172a" }}>
            {conversations.length}
          </Text>
          <Text style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
            Conversations
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: totalUnread > 0 ? "#fef2f2" : "#f8fafc",
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: totalUnread > 0 ? "#dc2626" : "#0f172a",
            }}
          >
            {totalUnread}
          </Text>
          <Text style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
            Unread
          </Text>
        </View>
      </View>

      {conversations.length === 0 && (
        <View style={{ alignItems: "center", paddingTop: 16 }}>
          <Text style={{ fontSize: 28, marginBottom: 8 }}>{"\u{1F4AC}"}</Text>
          <Text
            style={{ fontSize: 13, color: "#64748b", textAlign: "center" }}
          >
            Your conversations with buyers and sellers will appear here
          </Text>
        </View>
      )}
    </View>
  );
}
