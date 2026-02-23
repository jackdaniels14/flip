import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { subscribeToConversations, subscribeToMessages } from "../services/firestore";
import { sendMessage, markConversationRead } from "../services/functions";
import { useAuthStore } from "../store/auth";
import { Conversation, Message } from "../types";

export function useConversations() {
  const user = useAuthStore((s) => s.user);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setConversations([]);
      setLoading(false);
      return;
    }

    const unsub = subscribeToConversations(user.id, (convs) => {
      setConversations(convs);
      setLoading(false);
    });

    return unsub;
  }, [user?.id]);

  const totalUnread = conversations.reduce(
    (sum, c) => sum + (c.unreadCount[user?.id || ""] || 0),
    0
  );

  return { conversations, loading, totalUnread };
}

export function useChatMessages(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId) return;

    const unsub = subscribeToMessages(conversationId, (msgs) => {
      setMessages(msgs);
      setLoading(false);
    });

    return unsub;
  }, [conversationId]);

  return { messages, loading };
}

export function useSendMessage() {
  return useMutation({
    mutationFn: (data: {
      conversationId?: string;
      listingId?: string;
      recipientId?: string;
      text: string;
    }) => sendMessage(data),
  });
}

export function useMarkRead() {
  return useMutation({
    mutationFn: (data: { conversationId: string }) =>
      markConversationRead(data),
  });
}
