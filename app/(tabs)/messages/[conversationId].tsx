import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useChatMessages, useSendMessage, useMarkRead } from "../../../src/hooks/useMessages";
import { useAuthStore } from "../../../src/store/auth";
import { Loading, Avatar } from "../../../src/components/common";
import { Message } from "../../../src/types";

function MessageBubble({
  message,
  isOwn,
}: {
  message: Message;
  isOwn: boolean;
}) {
  const time = message.createdAt
    ? new Date(message.createdAt.seconds * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <View
      className={`mb-2 max-w-[80%] ${isOwn ? "self-end" : "self-start"}`}
    >
      <View
        className={`px-4 py-3 rounded-2xl ${
          isOwn
            ? "bg-primary-600 rounded-br-sm"
            : "bg-dark-100 rounded-bl-sm"
        }`}
      >
        <Text
          className={`text-base ${isOwn ? "text-white" : "text-dark-900"}`}
        >
          {message.text}
        </Text>
      </View>
      <Text
        className={`text-xs mt-1 ${
          isOwn ? "text-dark-400 text-right" : "text-dark-400"
        }`}
      >
        {time}
      </Text>
    </View>
  );
}

export default function ChatScreen() {
  const { conversationId } = useLocalSearchParams<{
    conversationId: string;
  }>();
  const user = useAuthStore((s) => s.user);
  const { messages, loading } = useChatMessages(conversationId);
  const sendMessage = useSendMessage();
  const markRead = useMarkRead();
  const [text, setText] = useState("");
  const flatListRef = useRef<FlatList>(null);

  // Mark as read
  useEffect(() => {
    if (conversationId) {
      markRead.mutate({ conversationId });
    }
  }, [conversationId, messages.length]);

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage.mutate({
      conversationId,
      text: text.trim(),
    });
    setText("");
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isOwn={item.senderId === user?.id}
          />
        )}
        contentContainerStyle={{ padding: 16, flexGrow: 1, justifyContent: "flex-end" }}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: false })
        }
      />

      {/* Message input */}
      <View className="flex-row items-end px-4 py-3 border-t border-dark-100 bg-white">
        <TextInput
          className="flex-1 bg-dark-50 rounded-2xl px-4 py-3 text-base text-dark-900 max-h-24"
          placeholder="Type a message..."
          placeholderTextColor="#94a3b8"
          value={text}
          onChangeText={setText}
          multiline
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!text.trim()}
          className={`ml-2 w-10 h-10 rounded-full items-center justify-center ${
            text.trim() ? "bg-primary-600" : "bg-dark-200"
          }`}
        >
          <Text className="text-white text-lg">↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
