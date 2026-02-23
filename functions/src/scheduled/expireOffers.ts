import { onSchedule } from "firebase-functions/v2/scheduler";
import * as admin from "firebase-admin";

export const expireOffers = onSchedule("every 1 hours", async () => {
  const db = admin.firestore();
  const now = admin.firestore.Timestamp.now();

  // Find pending/countered offers that have expired
  const expiredOffers = await db
    .collection("offers")
    .where("status", "in", ["pending", "countered"])
    .where("expiresAt", "<=", now)
    .get();

  const batch = db.batch();
  expiredOffers.forEach((doc) => {
    batch.update(doc.ref, { status: "expired" });
  });

  if (!expiredOffers.empty) {
    await batch.commit();
    console.log(`Expired ${expiredOffers.size} offers`);
  }
});

export const expireListings = onSchedule("every 24 hours", async () => {
  const db = admin.firestore();
  const now = admin.firestore.Timestamp.now();

  // Find active listings with expired contracts
  // Note: contractExpirationDate is stored as string, so we compare differently
  const activeListings = await db
    .collection("listings")
    .where("status", "==", "active")
    .get();

  const batch = db.batch();
  let count = 0;
  const today = new Date().toISOString().split("T")[0];

  activeListings.forEach((doc) => {
    const data = doc.data();
    if (data.contractExpirationDate && data.contractExpirationDate < today) {
      batch.update(doc.ref, {
        status: "expired",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      count++;
    }
  });

  if (count > 0) {
    await batch.commit();
    console.log(`Expired ${count} listings`);
  }
});
