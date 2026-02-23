import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { defineSecret } from "firebase-functions/params";
import { assertAuth, assertString, getPriceRange } from "../utils/validation";
import { notifyNewListing } from "../utils/notifications";
import { generatePhotosForListing } from "./generatePhotos";

const googleMapsApiKey = defineSecret("GOOGLE_MAPS_API_KEY");

export const createListing = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const data = request.data;
  const db = admin.firestore();

  // Validate required fields
  assertString(data.title, "title");

  // Get seller info
  const userSnap = await db.collection("users").doc(uid).get();
  if (!userSnap.exists) {
    throw new HttpsError("not-found", "User profile not found");
  }
  const user = userSnap.data()!;

  const contractPrice = Number(data.contractPrice) || 0;
  const assignmentFee = Number(data.assignmentFee) || 0;
  const totalPrice = contractPrice + assignmentFee;

  const listing: Record<string, unknown> = {
    sellerId: uid,
    sellerUsername: user.username,
    sellerDisplayName: user.displayName,
    sellerAvatarUrl: user.avatarUrl || "",
    propertyAddress: {
      street: (data.propertyAddress?.street || "").trim(),
      city: (data.propertyAddress?.city || "").trim(),
      state: (data.propertyAddress?.state || "").toUpperCase(),
      zip: (data.propertyAddress?.zip || "").trim(),
      county: (data.propertyAddress?.county || "").trim(),
    },
    propertyType: data.propertyType || "other",
    bedrooms: Number(data.bedrooms) || 0,
    bathrooms: Number(data.bathrooms) || 0,
    sqft: Number(data.sqft) || 0,
    lotSizeSqft: Number(data.lotSizeSqft) || 0,
    yearBuilt: Number(data.yearBuilt) || 0,
    propertyCondition: data.propertyCondition || "good",
    contractPrice,
    assignmentFee,
    totalPrice,
    estimatedArv: Number(data.estimatedArv) || 0,
    estimatedRepairCost: Number(data.estimatedRepairCost) || 0,
    contractExpirationDate: data.contractExpirationDate || "",
    closingDeadline: data.closingDeadline || "",
    earnestMoneyDeposit: Number(data.earnestMoneyDeposit) || 0,
    title: data.title.trim(),
    description: (data.description || "").trim(),
    stateDisclosureAcknowledged: !!data.stateDisclosureAcknowledged,
    photos: [],
    photoThumbnails: [],
    status: "draft",
    stateCode: (data.propertyAddress?.state || "").toUpperCase(),
    cityLower: (data.propertyAddress?.city || "").toLowerCase().trim(),
    priceRange: getPriceRange(totalPrice),
    viewCount: 0,
    saveCount: 0,
    offerCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  const ref = await db.collection("listings").add(listing);

  return { listingId: ref.id };
});

export const updateListing = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { listingId, ...updates } = request.data;

  assertString(listingId, "listingId");
  const db = admin.firestore();
  const ref = db.collection("listings").doc(listingId);
  const snap = await ref.get();

  if (!snap.exists) throw new HttpsError("not-found", "Listing not found");
  if (snap.data()!.sellerId !== uid) {
    throw new HttpsError("permission-denied", "Not your listing");
  }

  const allowed: Record<string, unknown> = {};
  if (updates.title) allowed.title = updates.title.trim();
  if (updates.description !== undefined) allowed.description = updates.description.trim();
  if (updates.assignmentFee !== undefined) {
    const fee = Number(updates.assignmentFee);
    allowed.assignmentFee = fee;
    allowed.totalPrice = snap.data()!.contractPrice + fee;
    allowed.priceRange = getPriceRange(snap.data()!.contractPrice + fee);
  }
  allowed.updatedAt = admin.firestore.FieldValue.serverTimestamp();

  await ref.update(allowed);
  return { success: true };
});

export const publishListing = onCall({ secrets: [googleMapsApiKey] }, async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { listingId } = request.data;

  assertString(listingId, "listingId");
  const db = admin.firestore();
  const ref = db.collection("listings").doc(listingId);
  const snap = await ref.get();

  if (!snap.exists) throw new HttpsError("not-found", "Listing not found");
  if (snap.data()!.sellerId !== uid) {
    throw new HttpsError("permission-denied", "Not your listing");
  }

  const data = snap.data()!;
  if (!data.title || !data.propertyAddress?.street) {
    throw new HttpsError("failed-precondition", "Listing is incomplete");
  }
  if (!data.stateDisclosureAcknowledged) {
    throw new HttpsError(
      "failed-precondition",
      "You must acknowledge state disclosure and terms of service before publishing"
    );
  }

  await ref.update({
    status: "active",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Increment user listing count
  await db.collection("users").doc(uid).update({
    listingCount: admin.firestore.FieldValue.increment(1),
  });

  // Notify interested users
  notifyNewListing(listingId, { ...data, sellerId: uid }).catch(console.error);

  // Auto-generate property photos from address (fire-and-forget)
  generatePhotosForListing(listingId).catch(console.error);

  return { success: true };
});

export const deleteListing = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { listingId } = request.data;

  assertString(listingId, "listingId");
  const db = admin.firestore();
  const ref = db.collection("listings").doc(listingId);
  const snap = await ref.get();

  if (!snap.exists) throw new HttpsError("not-found", "Listing not found");
  if (snap.data()!.sellerId !== uid) {
    throw new HttpsError("permission-denied", "Not your listing");
  }

  const wasActive = snap.data()!.status === "active";

  await ref.update({
    status: "cancelled",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  if (wasActive) {
    await db.collection("users").doc(uid).update({
      listingCount: admin.firestore.FieldValue.increment(-1),
    });
  }

  return { success: true };
});

export const getUploadUrl = onCall(async (request) => {
  assertAuth(request.auth);
  const { listingId, contentType } = request.data;

  assertString(listingId, "listingId");

  const bucket = admin.storage().bucket();
  const fileName = `listings/${listingId}/photos/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
  const file = bucket.file(fileName);

  const [url] = await file.getSignedUrl({
    action: "write",
    expires: Date.now() + 15 * 60 * 1000, // 15 minutes
    contentType: contentType || "image/jpeg",
  });

  return { uploadUrl: url, filePath: fileName };
});

export const getContractUploadUrl = onCall(async (request) => {
  assertAuth(request.auth);
  const { listingId, fileName } = request.data;

  assertString(listingId, "listingId");
  assertString(fileName, "fileName");

  const db = admin.firestore();
  const snap = await db.collection("listings").doc(listingId).get();
  if (!snap.exists) throw new HttpsError("not-found", "Listing not found");
  if (snap.data()!.sellerId !== request.auth.uid) {
    throw new HttpsError("permission-denied", "Not your listing");
  }

  const bucket = admin.storage().bucket();
  const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `listings/${listingId}/contracts/${Date.now()}_${sanitized}`;
  const file = bucket.file(filePath);

  const [url] = await file.getSignedUrl({
    action: "write",
    expires: Date.now() + 15 * 60 * 1000,
    contentType: "application/pdf",
  });

  return { uploadUrl: url, filePath };
});

export const getContractDownloadUrl = onCall(async (request) => {
  assertAuth(request.auth);
  const { listingId } = request.data;

  assertString(listingId, "listingId");

  const uid = request.auth.uid;
  const db = admin.firestore();

  const listingSnap = await db.collection("listings").doc(listingId).get();
  if (!listingSnap.exists) throw new HttpsError("not-found", "Listing not found");
  const listing = listingSnap.data()!;

  const isOwner = listing.sellerId === uid;
  let isBuyer = false;
  if (!isOwner) {
    const acceptedOffer = await db.collection("offers")
      .where("listingId", "==", listingId)
      .where("buyerId", "==", uid)
      .where("status", "in", ["accepted", "under_contract"])
      .limit(1).get();
    isBuyer = !acceptedOffer.empty;
  }

  if (!isOwner && !isBuyer) {
    throw new HttpsError("permission-denied", "Not authorized to view contract");
  }

  if (!listing.contractDocPath) {
    throw new HttpsError("not-found", "No contract document uploaded");
  }

  const bucket = admin.storage().bucket();
  const file = bucket.file(listing.contractDocPath);
  const [url] = await file.getSignedUrl({
    action: "read",
    expires: Date.now() + 60 * 60 * 1000,
  });

  return { downloadUrl: url };
});
