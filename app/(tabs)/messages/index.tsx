import { FlatList, View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useConversations } from "../../../src/hooks/useMessages";
import { useAuthStore } from "../../../src/store/auth";
import { Loading, EmptyState, Avatar } from "../../../src/components/common";
import { Conversation } from "../../../src/types";

function ConversationCard({ conversation }: { conversation: Conversation }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const otherId = conversation.participants.find((p) => p !== user?.id) || "";
  const otherInfo = conversation.participantInfo[otherId];
  const unread = conversation.unreadCount[user?.id || ""] || 0;

  const timeAgo = conversation.lastMessageAt
    ? formatTimeAgo(conversation.lastMessageAt.seconds * 1000)
    : "";

  return (
    <TouchableOpacity
      className={`flex-row items-center px-4 py-3 border-b border-dark-50 ${
        unread > 0 ? "bg-primary-50/30" : ""
      }`}
      onPress={() =>
        router.push(`/(tabs)/messages/${conversation.id}`)
      }
    >
      <Avatar
        uri={otherInfo?.avatarUrl}
        name={otherInfo?.displayName || "User"}
        size="md"
      />
      <View className="flex-1 ml-3">
        <View className="flex-row justify-between items-center">
          <Text
            className={`text-base ${
              unread > 0 ? "font-bold text-dark-900" : "font-medium text-dark-800"
            }`}
          >
            {otherInfo?.displayName || "User"}
          </Text>
          <Text className="text-dark-400 text-xs">{timeAgo}</Text>
        </View>
        <Text
          className={`text-sm mt-0.5 ${
            unread > 0 ? "font-semibold text-dark-700" : "text-dark-500"
          }`}
          numberOfLines={1}
        >
          {conversation.lastMessage || "No messages yet"}
        </Text>
        {conversation.listingTitle && (
          <Text className="text-xs text-primary-600 mt-0.5" numberOfLines={1}>
            Re: {conversation.listingTitle}
          </Text>
        )}
      </View>
      {unread > 0 && (
        <View className="bg-primary-600 rounded-full w-6 h-6 items-center justify-center ml-2">
          <Text className="text-white text-xs font-bold">{unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}

export default function MessagesScreen() {
  const { conversations, loading } = useConversations();

  if (loading) {
    return <Loading fullScreen message="Loading conversations..." />;
  }

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ConversationCard conversation={item} />}
        ListEmptyComponent={
          <EmptyState
            icon="💬"
            title="No Messages"
            message="Start a conversation by messaging a seller on a listing"
          />
        }
      />
    </View>
  );
}
