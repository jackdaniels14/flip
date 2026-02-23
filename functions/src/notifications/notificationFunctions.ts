import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { assertAuth, assertString } from "../utils/validation";

export const registerPushToken = onCall(async (request) => {
  assertAuth(request.auth);
  const { token } = request.data;
  assertString(token, "token");

  await admin.firestore().collection("users").doc(request.auth.uid).update({
    expoPushToken: token,
  });

  return { success: true };
});

export const markNotificationRead = onCall(async (request) => {
  assertAuth(request.auth);
  const { notificationId } = request.data;
  assertString(notificationId, "notificationId");

  const db = admin.firestore();
  const ref = db.collection("notifications").doc(notificationId);
  const snap = await ref.get();

  if (!snap.exists) throw new HttpsError("not-found", "Notification not found");
  if (snap.data()!.userId !== request.auth.uid) {
    throw new HttpsError("permission-denied", "Not your notification");
  }

  await ref.update({ read: true });
  return { success: true };
});

export const markAllNotificationsRead = onCall(async (request) => {
  assertAuth(request.auth);

  const db = admin.firestore();
  const snap = await db
    .collection("notifications")
    .where("userId", "==", request.auth.uid)
    .where("read", "==", false)
    .get();

  if (snap.empty) return { updated: 0 };

  const batch = db.batch();
  snap.docs.forEach((doc) => batch.update(doc.ref, { read: true }));
  await batch.commit();

  return { updated: snap.size };
});

export const updateNotificationPreferences = onCall(async (request) => {
  assertAuth(request.auth);
  const { channels, preferredStates, preferredPropertyTypes, maxPrice } = request.data;

  const db = admin.firestore();
  const uid = request.auth.uid;

  const prefs: Record<string, unknown> = {};
  if (channels) prefs.channels = channels;
  if (preferredStates) prefs.preferredStates = preferredStates;
  if (preferredPropertyTypes) prefs.preferredPropertyTypes = preferredPropertyTypes;
  if (maxPrice !== undefined) prefs.maxPrice = Number(maxPrice);

  await db
    .collection("users")
    .doc(uid)
    .collection("notificationPreferences")
    .doc("preferences")
    .set(prefs, { merge: true });

  // Sync preference fields to user doc for efficient querying
  const userUpdate: Record<string, unknown> = {};
  if (preferredStates) userUpdate.preferredStates = preferredStates;
  if (preferredPropertyTypes) userUpdate.preferredPropertyTypes = preferredPropertyTypes;
  if (maxPrice !== undefined) userUpdate.maxPrice = Number(maxPrice);

  if (Object.keys(userUpdate).length > 0) {
    await db.collection("users").doc(uid).update(userUpdate);
  }

  return { success: true };
});
