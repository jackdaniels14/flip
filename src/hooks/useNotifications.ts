import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import { useMutation } from "@tanstack/react-query";
import { db } from "../lib/firebase";
import { COLLECTIONS } from "../lib/constants";
import {
  markNotificationRead as markReadFn,
  markAllNotificationsRead as markAllReadFn,
} from "../services/functions";
import { Timestamp } from "firebase/firestore";

export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, string>;
  read: boolean;
  createdAt: Timestamp;
}

export function useNotifications(userId: string | undefined) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, COLLECTIONS.NOTIFICATIONS),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const items = snap.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as AppNotification
      );
      setNotifications(items);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  return { notifications, loading };
}

export function useUnreadCount(userId: string | undefined) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!userId) {
      setCount(0);
      return;
    }

    const q = query(
      collection(db, COLLECTIONS.NOTIFICATIONS),
      where("userId", "==", userId),
      where("read", "==", false)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      setCount(snap.size);
    });

    return unsubscribe;
  }, [userId]);

  return count;
}

export function useMarkNotificationRead() {
  return useMutation({
    mutationFn: (notificationId: string) =>
      markReadFn({ notificationId }),
  });
}

export function useMarkAllNotificationsRead() {
  return useMutation({
    mutationFn: () => markAllReadFn({}),
  });
}
