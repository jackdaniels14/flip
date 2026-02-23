import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { assertAuth, assertString, assertPositiveNumber } from "../utils/validation";
import { notifyUser } from "../utils/notifications";

export const createOffer = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { listingId, offerAmount, message } = request.data;

  assertString(listingId, "listingId");
  assertPositiveNumber(offerAmount, "offerAmount");

  const db = admin.firestore();

  // Get listing
  const listingSnap = await db.collection("listings").doc(listingId).get();
  if (!listingSnap.exists) throw new HttpsError("not-found", "Listing not found");
  const listing = listingSnap.data()!;

  if (listing.status !== "active") {
    throw new HttpsError("failed-precondition", "Listing is not active");
  }
  if (listing.sellerId === uid) {
    throw new HttpsError("invalid-argument", "Cannot make an offer on your own listing");
  }

  // Get buyer info
  const buyerSnap = await db.collection("users").doc(uid).get();
  if (!buyerSnap.exists) throw new HttpsError("not-found", "User not found");
  const buyer = buyerSnap.data()!;

  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 48);

  const offer: Record<string, unknown> = {
    listingId,
    listingTitle: listing.title,
    listingPhoto: listing.photos?.[0] || "",
    buyerId: uid,
    buyerUsername: buyer.username,
    buyerDisplayName: buyer.displayName,
    buyerAvatarUrl: buyer.avatarUrl || "",
    sellerId: listing.sellerId,
    sellerUsername: listing.sellerUsername,
    sellerDisplayName: listing.sellerDisplayName,
    offerAmount,
    message: (message || "").trim(),
    status: "pending",
    counterHistory: [],
    stripePaymentIntentId: "",
    transactionId: "",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
  };

  const ref = await db.collection("offers").add(offer);

  // Increment offer count on listing
  await db.collection("listings").doc(listingId).update({
    offerCount: admin.firestore.FieldValue.increment(1),
  });

  // Notify seller
  notifyUser({
    userId: listing.sellerId,
    type: "offer_received",
    title: "New Offer Received",
    body: `${buyer.displayName} offered $${offerAmount.toLocaleString()} on "${listing.title}"`,
    data: { offerId: ref.id, listingId, screen: "offer" },
  }).catch(console.error);

  return { offerId: ref.id };
});

export const respondToOffer = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { offerId, action, counterAmount, message } = request.data;

  assertString(offerId, "offerId");
  assertString(action, "action");

  if (!["accept", "reject", "counter"].includes(action)) {
    throw new HttpsError("invalid-argument", "Invalid action");
  }

  const db = admin.firestore();
  const offerRef = db.collection("offers").doc(offerId);
  const offerSnap = await offerRef.get();

  if (!offerSnap.exists) throw new HttpsError("not-found", "Offer not found");
  const offer = offerSnap.data()!;

  if (offer.sellerId !== uid) {
    throw new HttpsError("permission-denied", "Only the seller can respond");
  }
  if (offer.status !== "pending" && offer.status !== "countered") {
    throw new HttpsError("failed-precondition", "Offer cannot be responded to");
  }

  const updates: Record<string, unknown> = {};

  switch (action) {
    case "accept":
      updates.status = "accepted";
      // Update listing status
      await db.collection("listings").doc(offer.listingId).update({
        status: "under_contract",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      break;

    case "reject":
      updates.status = "rejected";
      break;

    case "counter":
      assertPositiveNumber(counterAmount, "counterAmount");
      updates.status = "countered";
      updates.offerAmount = counterAmount;
      updates.counterHistory = admin.firestore.FieldValue.arrayUnion({
        amount: counterAmount,
        message: (message || "").trim(),
        by: "seller",
        createdAt: admin.firestore.Timestamp.now(),
      });
      break;
  }

  await offerRef.update(updates);

  // Notify buyer of response
  const typeMap: Record<string, string> = {
    accept: "offer_accepted",
    reject: "offer_rejected",
    counter: "offer_countered",
  };
  const bodyMap: Record<string, string> = {
    accept: `Your offer on "${offer.listingTitle}" has been accepted!`,
    reject: `Your offer on "${offer.listingTitle}" was declined.`,
    counter: `Counter offer of $${counterAmount?.toLocaleString()} on "${offer.listingTitle}"`,
  };
  notifyUser({
    userId: offer.buyerId,
    type: typeMap[action],
    title: action === "accept" ? "Offer Accepted!" : action === "reject" ? "Offer Declined" : "Counter Offer",
    body: bodyMap[action],
    data: { offerId, listingId: offer.listingId, screen: "offer" },
  }).catch(console.error);

  return { success: true };
});

export const cancelOffer = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { offerId } = request.data;

  assertString(offerId, "offerId");

  const db = admin.firestore();
  const offerRef = db.collection("offers").doc(offerId);
  const offerSnap = await offerRef.get();

  if (!offerSnap.exists) throw new HttpsError("not-found", "Offer not found");
  const offer = offerSnap.data()!;

  if (offer.buyerId !== uid) {
    throw new HttpsError("permission-denied", "Only the buyer can cancel");
  }
  if (offer.status !== "pending" && offer.status !== "countered") {
    throw new HttpsError("failed-precondition", "Offer cannot be cancelled");
  }

  await offerRef.update({ status: "cancelled" });
  return { success: true };
});
