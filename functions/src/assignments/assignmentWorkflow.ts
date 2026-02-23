import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { assertAuth, assertString } from "../utils/validation";
import { generateAssignmentHtml } from "../utils/assignmentTemplate";

export const signAssignment = onCall(async (request) => {
  assertAuth(request.auth);
  const { transactionId } = request.data;
  assertString(transactionId, "transactionId");

  const uid = request.auth.uid;
  const db = admin.firestore();

  const txRef = db.collection("transactions").doc(transactionId);
  const txSnap = await txRef.get();
  if (!txSnap.exists) throw new HttpsError("not-found", "Transaction not found");
  const tx = txSnap.data()!;

  if (tx.status !== "assignment_pending") {
    throw new HttpsError("failed-precondition", "Assignment is not pending");
  }

  const isBuyer = tx.buyerId === uid;
  const isSeller = tx.sellerId === uid;
  if (!isBuyer && !isSeller) {
    throw new HttpsError("permission-denied", "Not a party to this transaction");
  }

  const updateData: Record<string, unknown> = {};
  if (isSeller && !tx.sellerSignedAt) {
    updateData.sellerSignedAt = admin.firestore.FieldValue.serverTimestamp();
  } else if (isBuyer && !tx.buyerSignedAt) {
    updateData.buyerSignedAt = admin.firestore.FieldValue.serverTimestamp();
  } else {
    throw new HttpsError("failed-precondition", "Already signed");
  }

  // Check if the other party has already signed
  const otherSigned = isBuyer ? !!tx.sellerSignedAt : !!tx.buyerSignedAt;
  const bothSigned = otherSigned;

  if (bothSigned) {
    // Both have now signed — complete the assignment
    updateData.status = "completed";
    updateData.assignmentCompletedAt = admin.firestore.FieldValue.serverTimestamp();
    updateData.completedAt = admin.firestore.FieldValue.serverTimestamp();

    // Update listing to assigned
    await db.collection("listings").doc(tx.listingId).update({
      status: "assigned",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Increment completed counts
    const batch = db.batch();
    batch.update(db.collection("users").doc(tx.buyerId), {
      completedTransactionCount: admin.firestore.FieldValue.increment(1),
    });
    batch.update(db.collection("users").doc(tx.sellerId), {
      completedTransactionCount: admin.firestore.FieldValue.increment(1),
    });
    batch.update(txRef, updateData);
    await batch.commit();
  } else {
    await txRef.update(updateData);
  }

  return { success: true, bothSigned };
});

export const getAssignmentAgreement = onCall(async (request) => {
  assertAuth(request.auth);
  const { transactionId } = request.data;
  assertString(transactionId, "transactionId");

  const uid = request.auth.uid;
  const db = admin.firestore();

  const txSnap = await db.collection("transactions").doc(transactionId).get();
  if (!txSnap.exists) throw new HttpsError("not-found", "Transaction not found");
  const tx = txSnap.data()!;

  if (tx.buyerId !== uid && tx.sellerId !== uid) {
    throw new HttpsError("permission-denied", "Not a party to this transaction");
  }

  // Get listing for property details
  const listingSnap = await db.collection("listings").doc(tx.listingId).get();
  const listing = listingSnap.exists ? listingSnap.data()! : {};

  const address = listing.propertyAddress
    ? `${listing.propertyAddress.street}, ${listing.propertyAddress.city}, ${listing.propertyAddress.state} ${listing.propertyAddress.zip}`
    : tx.listingTitle;

  const html = generateAssignmentHtml({
    propertyAddress: address,
    contractPrice: listing.contractPrice || 0,
    assignmentFee: listing.assignmentFee || 0,
    assignorName: tx.sellerDisplayName,
    assignorUsername: tx.sellerUsername,
    assigneeName: tx.buyerDisplayName,
    assigneeUsername: tx.buyerUsername,
    stateCode: listing.stateCode || "",
    date: new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  });

  return {
    html,
    sellerSigned: !!tx.sellerSignedAt,
    buyerSigned: !!tx.buyerSignedAt,
    status: tx.status,
  };
});
