import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { assertAuth, assertString, assertPositiveNumber } from "../utils/validation";

export const createReview = onCall(async (request) => {
  assertAuth(request.auth);
  const uid = request.auth.uid;
  const { transactionId, rating, title, text } = request.data;

  assertString(transactionId, "transactionId");
  assertPositiveNumber(rating, "rating");

  if (rating < 1 || rating > 5) {
    throw new HttpsError("invalid-argument", "Rating must be 1-5");
  }

  const db = admin.firestore();

  // Get transaction
  const txSnap = await db.collection("transactions").doc(transactionId).get();
  if (!txSnap.exists) throw new HttpsError("not-found", "Transaction not found");
  const tx = txSnap.data()!;

  if (tx.status !== "completed") {
    throw new HttpsError("failed-precondition", "Transaction must be completed");
  }

  // Determine role and reviewee
  let reviewerRole: "buyer" | "seller";
  let revieweeId: string;
  let reviewField: string;

  if (tx.buyerId === uid) {
    reviewerRole = "buyer";
    revieweeId = tx.sellerId;
    reviewField = "buyerReviewId";
  } else if (tx.sellerId === uid) {
    reviewerRole = "seller";
    revieweeId = tx.buyerId;
    reviewField = "sellerReviewId";
  } else {
    throw new HttpsError("permission-denied", "Not a party in this transaction");
  }

  // Check if already reviewed
  if (tx[reviewField]) {
    throw new HttpsError("already-exists", "You already reviewed this transaction");
  }

  // Get user info
  const reviewerSnap = await db.collection("users").doc(uid).get();
  const revieweeSnap = await db.collection("users").doc(revieweeId).get();
  const reviewer = reviewerSnap.data()!;
  const reviewee = revieweeSnap.data()!;

  // Create review
  const reviewRef = await db.collection("reviews").add({
    transactionId,
    listingId: tx.listingId,
    reviewerId: uid,
    reviewerUsername: reviewer.username,
    reviewerDisplayName: reviewer.displayName,
    reviewerAvatarUrl: reviewer.avatarUrl || "",
    revieweeId,
    revieweeUsername: reviewee.username,
    revieweeDisplayName: reviewee.displayName,
    reviewerRole,
    rating,
    title: (title || "").trim(),
    text: (text || "").trim(),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Update transaction
  await db.collection("transactions").doc(transactionId).update({
    [reviewField]: reviewRef.id,
  });

  // Recalculate reviewee's rating
  const reviewsSnap = await db
    .collection("reviews")
    .where("revieweeId", "==", revieweeId)
    .get();

  let totalRating = 0;
  let count = 0;
  reviewsSnap.forEach((doc) => {
    totalRating += doc.data().rating;
    count++;
  });
  // Include the new review (it may not be in the query yet)
  if (!reviewsSnap.docs.find((d) => d.id === reviewRef.id)) {
    totalRating += rating;
    count++;
  }

  const ratingAvg = count > 0 ? Math.round((totalRating / count) * 10) / 10 : 0;

  await db.collection("users").doc(revieweeId).update({
    ratingAvg,
    ratingCount: count,
  });

  return { reviewId: reviewRef.id };
});
