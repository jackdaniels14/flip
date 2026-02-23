import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { assertAuth, assertString } from "../utils/validation";
import { notifyUser } from "../utils/notifications";

export const sendMessage = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { conversationId, listingId, recipientId, text } = request.data;

  assertString(text, "text");

  const db = admin.firestore();

  // Get sender info
  const senderSnap = await db.collection("users").doc(uid).get();
  if (!senderSnap.exists) throw new HttpsError("not-found", "User not found");
  const sender = senderSnap.data()!;

  let convId = conversationId;

  // If no conversationId, create or find existing conversation
  if (!convId) {
    assertString(listingId, "listingId");
    assertString(recipientId, "recipientId");

    // Check if conversation already exists for this listing between these users
    const existing = await db
      .collection("conversations")
      .where("listingId", "==", listingId)
      .where("participants", "array-contains", uid)
      .get();

    const found = existing.docs.find((d) =>
      d.data().participants.includes(recipientId)
    );

    if (found) {
      convId = found.id;
    } else {
      // Get listing and recipient info
      const listingSnap = await db.collection("listings").doc(listingId).get();
      const recipientSnap = await db.collection("users").doc(recipientId).get();

      if (!recipientSnap.exists) {
        throw new HttpsError("not-found", "Recipient not found");
      }
      const recipient = recipientSnap.data()!;
      const listing = listingSnap.data();

      const convRef = await db.collection("conversations").add({
        listingId,
        listingTitle: listing?.title || "",
        listingPhoto: listing?.photos?.[0] || "",
        participants: [uid, recipientId],
        participantInfo: {
          [uid]: {
            username: sender.username,
            displayName: sender.displayName,
            avatarUrl: sender.avatarUrl || "",
          },
          [recipientId]: {
            username: recipient.username,
            displayName: recipient.displayName,
            avatarUrl: recipient.avatarUrl || "",
          },
        },
        lastMessage: "",
        lastMessageAt: admin.firestore.FieldValue.serverTimestamp(),
        unreadCount: { [uid]: 0, [recipientId]: 0 },
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      convId = convRef.id;
    }
  }

  // Verify user is a participant
  const convSnap = await db.collection("conversations").doc(convId).get();
  if (!convSnap.exists) throw new HttpsError("not-found", "Conversation not found");
  const conv = convSnap.data()!;

  if (!conv.participants.includes(uid)) {
    throw new HttpsError("permission-denied", "Not a participant");
  }

  // Add message
  await db
    .collection("conversations")
    .doc(convId)
    .collection("messages")
    .add({
      senderId: uid,
      senderUsername: sender.username,
      text: text.trim(),
      imageUrl: "",
      readBy: [uid],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

  // Update conversation
  const otherUserId = conv.participants.find((p: string) => p !== uid);
  await db.collection("conversations").doc(convId).update({
    lastMessage: text.trim().slice(0, 100),
    lastMessageAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    [`unreadCount.${otherUserId}`]: admin.firestore.FieldValue.increment(1),
  });

  // Notify recipient
  if (otherUserId) {
    notifyUser({
      userId: otherUserId,
      type: "message_received",
      title: `Message from ${sender.displayName}`,
      body: text.trim().slice(0, 100),
      data: { conversationId: convId, screen: "conversation" },
    }).catch(console.error);
  }

  return { conversationId: convId };
});

export const markConversationRead = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { conversationId } = request.data;

  assertString(conversationId, "conversationId");

  const db = admin.firestore();
  await db.collection("conversations").doc(conversationId).update({
    [`unreadCount.${uid}`]: 0,
  });

  return { success: true };
});
