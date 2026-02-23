import * as admin from "firebase-admin";

interface NotificationPayload {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

// Create in-app notification doc
async function createInAppNotification(payload: NotificationPayload): Promise<void> {
  await admin.firestore().collection("notifications").add({
    userId: payload.userId,
    type: payload.type,
    title: payload.title,
    body: payload.body,
    data: payload.data || {},
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

// Send Expo push notification
async function sendPushNotification(
  expoPushToken: string,
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<void> {
  if (!expoPushToken) return;
  try {
    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: expoPushToken, title, body, data, sound: "default" }),
    });
  } catch (error) {
    console.error("Push notification failed:", error);
  }
}

// Send SMS via Twilio (uses env vars, gracefully skips if not configured)
async function sendSms(phone: string, body: string): Promise<void> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  if (!sid || !token || !from || !phone) return;

  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: phone, From: from, Body: body }).toString(),
    });
  } catch (error) {
    console.error("SMS failed:", error);
  }
}

// Send Email via SendGrid (uses env vars, gracefully skips if not configured)
async function sendEmail(to: string, subject: string, body: string): Promise<void> {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey || !to) return;

  try {
    await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: "notifications@flipapp.com", name: "Flip" },
        subject,
        content: [{ type: "text/html", value: `<p>${body}</p>` }],
      }),
    });
  } catch (error) {
    console.error("Email failed:", error);
  }
}

// Master dispatcher
export async function notifyUser(payload: NotificationPayload): Promise<void> {
  const db = admin.firestore();
  const userSnap = await db.collection("users").doc(payload.userId).get();
  if (!userSnap.exists) return;
  const user = userSnap.data()!;

  // Always create in-app notification
  await createInAppNotification(payload);

  // Get notification preferences
  const prefsSnap = await db
    .collection("users")
    .doc(payload.userId)
    .collection("notificationPreferences")
    .doc("preferences")
    .get();
  const prefs = prefsSnap.exists ? prefsSnap.data()! : null;

  // Map notification type to preference category
  const channelMap: Record<string, string> = {
    new_listing: "newListing",
    offer_received: "offerUpdates",
    offer_accepted: "offerUpdates",
    offer_rejected: "offerUpdates",
    offer_countered: "offerUpdates",
    message_received: "messages",
    payment_confirmed: "payments",
    review_received: "offerUpdates",
  };

  const channelKey = channelMap[payload.type] || "offerUpdates";
  const enabledChannels: string[] = prefs?.channels?.[channelKey] || ["push"];

  // Push notification
  if (enabledChannels.includes("push") && user.expoPushToken) {
    await sendPushNotification(user.expoPushToken, payload.title, payload.body, payload.data);
  }

  // SMS
  if (enabledChannels.includes("sms") && user.phone) {
    await sendSms(user.phone, `${payload.title}: ${payload.body}`);
  }

  // Email
  if (enabledChannels.includes("email") && user.email) {
    await sendEmail(user.email, payload.title, payload.body);
  }
}

// Notify users interested in a new listing (by state, property type, price, user type)
export async function notifyNewListing(
  listingId: string,
  listing: Record<string, unknown>
): Promise<void> {
  const db = admin.firestore();
  const stateCode = listing.stateCode as string;
  if (!stateCode) return;

  // Find users who want alerts for this state
  const interestedUsers = await db
    .collection("users")
    .where("preferredStates", "array-contains", stateCode)
    .limit(500)
    .get();

  // Filter by property type, price, and user type
  const filteredDocs: admin.firestore.QueryDocumentSnapshot[] = [];
  for (const userDoc of interestedUsers.docs) {
    if (userDoc.id === listing.sellerId) continue;

    const userData = userDoc.data();

    // Only notify flippers and agents (not other wholesalers)
    if (userData.userType && userData.userType !== "flipper" && userData.userType !== "agent") {
      continue;
    }

    // Check property type preference (synced to user doc)
    const preferredTypes = userData.preferredPropertyTypes as string[] | undefined;
    if (preferredTypes && preferredTypes.length > 0 && listing.propertyType) {
      if (!preferredTypes.includes(listing.propertyType as string)) continue;
    }

    // Check max price preference (synced to user doc)
    const maxPrice = userData.maxPrice as number | undefined;
    if (maxPrice && listing.totalPrice) {
      if ((listing.totalPrice as number) > maxPrice) continue;
    }

    filteredDocs.push(userDoc);
  }

  // Build richer notification content
  const propertyType = (listing.propertyType as string || "property").replace(/_/g, " ");
  const city = listing.city as string || listing.stateCode as string;
  const price = listing.totalPrice as number;
  const beds = listing.bedrooms as number;
  const baths = listing.bathrooms as number;
  const sqft = listing.sqft as number;

  const title = `New ${propertyType} in ${city}`;
  const bodyParts: string[] = [];
  if (price) bodyParts.push(`$${price.toLocaleString()}`);
  if (beds) bodyParts.push(`${beds}bd`);
  if (baths) bodyParts.push(`${baths}ba`);
  if (sqft) bodyParts.push(`${sqft.toLocaleString()}sf`);
  const body = bodyParts.join(" · ") || (listing.title as string) || "New deal available";

  const promises = filteredDocs.map((d) =>
    notifyUser({
      userId: d.id,
      type: "new_listing",
      title,
      body,
      data: { listingId, screen: "listing" },
    })
  );

  await Promise.allSettled(promises);
}
