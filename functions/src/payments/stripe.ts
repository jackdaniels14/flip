import { onCall, HttpsError, onRequest } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import Stripe from "stripe";
import { assertAuth, assertString, PLATFORM_FEE_RATE } from "../utils/validation";
import { defineSecret } from "firebase-functions/params";

const stripeSecretKey = defineSecret("STRIPE_SECRET_KEY");
const stripeWebhookSecret = defineSecret("STRIPE_WEBHOOK_SECRET");

function getStripe(): Stripe {
  return new Stripe(stripeSecretKey.value(), { apiVersion: "2025-04-30.basil" as Stripe.LatestApiVersion });
}

export const createConnectAccount = onCall(
  { secrets: [stripeSecretKey] },
  async (request) => {
    assertAuth(request.auth);
    const uid = request.auth.uid;
    const db = admin.firestore();

    const userSnap = await db.collection("users").doc(uid).get();
    if (!userSnap.exists) throw new HttpsError("not-found", "User not found");
    const user = userSnap.data()!;

    if (user.stripeConnectAccountId) {
      return { accountId: user.stripeConnectAccountId };
    }

    const stripe = getStripe();
    const account = await stripe.accounts.create({
      type: "express",
      email: user.email,
      capabilities: {
        transfers: { requested: true },
      },
    });

    await db.collection("users").doc(uid).update({
      stripeConnectAccountId: account.id,
    });

    return { accountId: account.id };
  }
);

export const getConnectOnboardingLink = onCall(
  { secrets: [stripeSecretKey] },
  async (request) => {
    assertAuth(request.auth);
    const uid = request.auth.uid;
    const db = admin.firestore();

    const userSnap = await db.collection("users").doc(uid).get();
    if (!userSnap.exists) throw new HttpsError("not-found", "User not found");
    const user = userSnap.data()!;

    if (!user.stripeConnectAccountId) {
      throw new HttpsError("failed-precondition", "No Stripe account");
    }

    const stripe = getStripe();
    const link = await stripe.accountLinks.create({
      account: user.stripeConnectAccountId,
      refresh_url: "https://flip-app.web.app/stripe-refresh",
      return_url: "https://flip-app.web.app/stripe-return",
      type: "account_onboarding",
    });

    return { url: link.url };
  }
);

export const createPaymentIntent = onCall(
  { secrets: [stripeSecretKey] },
  async (request) => {
    assertAuth(request.auth);
    const uid = request.auth.uid;
    const { offerId } = request.data;

    assertString(offerId, "offerId");

    const db = admin.firestore();
    const stripe = getStripe();

    // Get offer
    const offerSnap = await db.collection("offers").doc(offerId).get();
    if (!offerSnap.exists) throw new HttpsError("not-found", "Offer not found");
    const offer = offerSnap.data()!;

    if (offer.buyerId !== uid) {
      throw new HttpsError("permission-denied", "Only buyer can pay");
    }
    if (offer.status !== "accepted") {
      throw new HttpsError("failed-precondition", "Offer must be accepted");
    }

    // Get seller's Stripe account
    const sellerSnap = await db.collection("users").doc(offer.sellerId).get();
    const seller = sellerSnap.data()!;

    if (!seller.stripeConnectAccountId || !seller.stripeConnectOnboarded) {
      throw new HttpsError("failed-precondition", "Seller has not set up payments");
    }

    const totalAmount = Math.round(offer.offerAmount * 100); // cents
    const platformFee = Math.max(1, Math.round(totalAmount * PLATFORM_FEE_RATE));
    const sellerPayout = totalAmount - platformFee;

    // Create PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalAmount,
      currency: "usd",
      application_fee_amount: platformFee,
      transfer_data: {
        destination: seller.stripeConnectAccountId,
      },
      metadata: {
        offerId,
        listingId: offer.listingId,
        buyerId: uid,
        sellerId: offer.sellerId,
      },
    });

    // Create transaction record
    const txRef = await db.collection("transactions").add({
      listingId: offer.listingId,
      listingTitle: offer.listingTitle,
      offerId,
      buyerId: uid,
      buyerUsername: offer.buyerUsername,
      buyerDisplayName: offer.buyerDisplayName,
      sellerId: offer.sellerId,
      sellerUsername: offer.sellerUsername,
      sellerDisplayName: offer.sellerDisplayName,
      totalAmount: offer.offerAmount,
      platformFee: platformFee / 100,
      sellerPayout: sellerPayout / 100,
      stripePaymentIntentId: paymentIntent.id,
      stripeTransferId: "",
      status: "pending_payment",
      buyerReviewId: "",
      sellerReviewId: "",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      completedAt: null,
    });

    // Update offer with payment info
    await db.collection("offers").doc(offerId).update({
      stripePaymentIntentId: paymentIntent.id,
      transactionId: txRef.id,
    });

    return {
      clientSecret: paymentIntent.client_secret,
      transactionId: txRef.id,
    };
  }
);

export const stripeWebhook = onRequest(
  { secrets: [stripeSecretKey, stripeWebhookSecret] },
  async (req, res) => {
    const stripe = getStripe();
    const sig = req.headers["stripe-signature"] as string;

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        req.rawBody,
        sig,
        stripeWebhookSecret.value()
      );
    } catch (err) {
      res.status(400).send("Webhook signature verification failed");
      return;
    }

    const db = admin.firestore();

    switch (event.type) {
      case "payment_intent.succeeded": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const offerId = pi.metadata.offerId;

        if (offerId) {
          // Update transaction
          const txQuery = await db
            .collection("transactions")
            .where("stripePaymentIntentId", "==", pi.id)
            .limit(1)
            .get();

          if (!txQuery.empty) {
            await txQuery.docs[0].ref.update({
              status: "assignment_pending",
              sellerSignedAt: null,
              buyerSignedAt: null,
            });
          }

          // Update listing to assignment_pending (not sold — assignment must be signed first)
          const listingId = pi.metadata.listingId;
          if (listingId) {
            await db.collection("listings").doc(listingId).update({
              status: "assignment_pending",
              updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
          }
        }
        break;
      }

      case "account.updated": {
        const account = event.data.object as Stripe.Account;
        if (account.charges_enabled) {
          // Find user with this Connect account
          const userQuery = await db
            .collection("users")
            .where("stripeConnectAccountId", "==", account.id)
            .limit(1)
            .get();

          if (!userQuery.empty) {
            await userQuery.docs[0].ref.update({
              stripeConnectOnboarded: true,
            });
          }
        }
        break;
      }
    }

    res.json({ received: true });
  }
);

export const confirmTransaction = onCall(
  { secrets: [stripeSecretKey] },
  async (request) => {
    assertAuth(request.auth);
    const { transactionId } = request.data;

    assertString(transactionId, "transactionId");
    const db = admin.firestore();

    const txRef = db.collection("transactions").doc(transactionId);
    const txSnap = await txRef.get();

    if (!txSnap.exists) throw new HttpsError("not-found", "Transaction not found");
    const tx = txSnap.data()!;

    if (tx.status !== "payment_received") {
      throw new HttpsError("failed-precondition", "Payment not received");
    }

    await txRef.update({
      status: "completed",
      completedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Increment completed transaction count for both parties
    const batch = db.batch();
    batch.update(db.collection("users").doc(tx.buyerId), {
      completedTransactionCount: admin.firestore.FieldValue.increment(1),
    });
    batch.update(db.collection("users").doc(tx.sellerId), {
      completedTransactionCount: admin.firestore.FieldValue.increment(1),
    });
    await batch.commit();

    return { success: true };
  }
);
