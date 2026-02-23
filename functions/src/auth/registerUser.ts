import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { assertAuth, assertString } from "../utils/validation";

export const registerUser = onCall(async (request) => {
  assertAuth(request.auth);
  const { username, displayName, uid } = request.data;

  assertString(username, "username");
  assertString(displayName, "displayName");

  const usernameLower = username.toLowerCase().trim();
  const db = admin.firestore();

  // Validate username format
  if (!/^[a-z0-9_]{3,20}$/.test(usernameLower)) {
    throw new HttpsError(
      "invalid-argument",
      "Username must be 3-20 characters, letters/numbers/underscores only"
    );
  }

  // Transaction: claim username + create user doc
  await db.runTransaction(async (tx) => {
    const usernameRef = db.collection("usernames").doc(usernameLower);
    const usernameSnap = await tx.get(usernameRef);

    if (usernameSnap.exists) {
      throw new HttpsError("already-exists", "Username already taken");
    }

    const userRef = db.collection("users").doc(request.auth!.uid);

    tx.set(usernameRef, {
      uid: request.auth!.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.set(userRef, {
      email: request.auth!.token.email || "",
      username: usernameLower,
      displayName: displayName.trim(),
      bio: "",
      avatarUrl: "",
      phone: "",
      location: { state: "", city: "" },
      isVerified: false,
      stripeConnectAccountId: "",
      stripeConnectOnboarded: false,
      ratingAvg: 0,
      ratingCount: 0,
      listingCount: 0,
      completedTransactionCount: 0,
      userType: "",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  return { success: true };
});

export const completeOnboarding = onCall(async (request) => {
  assertAuth(request.auth);
  const { displayName, bio, state, city, avatarUri, userType } = request.data;

  assertString(displayName, "displayName");

  // Validate userType
  const validTypes = ["wholesaler", "flipper", "agent"];
  if (!userType || !validTypes.includes(userType)) {
    throw new HttpsError("invalid-argument", "Invalid user type");
  }

  const db = admin.firestore();
  const userRef = db.collection("users").doc(request.auth.uid);

  const updateData: Record<string, unknown> = {
    displayName: displayName.trim(),
    bio: (bio || "").trim(),
    "location.state": (state || "").toUpperCase(),
    "location.city": (city || "").trim(),
    userType,
  };

  // TODO: Handle avatar upload if avatarUri is provided

  await userRef.update(updateData);

  return { success: true };
});

export const updateProfile = onCall(async (request) => {
  assertAuth(request.auth);
  const { displayName, bio, phone, state, city, userType } = request.data;

  const db = admin.firestore();
  const userRef = db.collection("users").doc(request.auth.uid);

  const updateData: Record<string, unknown> = {};
  if (displayName) updateData.displayName = displayName.trim();
  if (bio !== undefined) updateData.bio = bio.trim();
  if (phone !== undefined) updateData.phone = phone.trim();
  if (state !== undefined) updateData["location.state"] = state.toUpperCase();
  if (city !== undefined) updateData["location.city"] = city.trim();
  if (userType && ["wholesaler", "flipper", "agent"].includes(userType)) {
    updateData.userType = userType;
  }

  await userRef.update(updateData);

  return { success: true };
});

export const acceptTermsOfService = onCall(async (request) => {
  assertAuth(request.auth);
  const { version } = request.data;
  assertString(version, "version");

  const db = admin.firestore();
  await db.collection("users").doc(request.auth.uid).update({
    tosAcceptedAt: admin.firestore.FieldValue.serverTimestamp(),
    tosVersion: version,
  });

  return { success: true };
});
