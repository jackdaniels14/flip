import * as admin from "firebase-admin";

admin.initializeApp();

// Auth
export { registerUser, completeOnboarding, updateProfile, acceptTermsOfService } from "./auth/registerUser";

// Listings
export {
  createListing,
  updateListing,
  publishListing,
  deleteListing,
  getUploadUrl,
  getContractUploadUrl,
  getContractDownloadUrl,
} from "./listings/createListing";
export { generateListingPhotos } from "./listings/generatePhotos";

// Offers
export { createOffer, respondToOffer, cancelOffer } from "./offers/createOffer";

// Messages
export { sendMessage, markConversationRead } from "./messages/sendMessage";

// Payments
export {
  createConnectAccount,
  getConnectOnboardingLink,
  createPaymentIntent,
  stripeWebhook,
  confirmTransaction,
} from "./payments/stripe";

// Reviews
export { createReview } from "./reviews/createReview";

// Assignments
export { signAssignment, getAssignmentAgreement } from "./assignments/assignmentWorkflow";

// Notifications
export {
  registerPushToken,
  markNotificationRead,
  markAllNotificationsRead,
  updateNotificationPreferences,
} from "./notifications/notificationFunctions";

// Triggers
export { onFileFinalized } from "./triggers/onFileFinalized";

// Scheduled
export { expireOffers, expireListings } from "./scheduled/expireOffers";
export { importHudListings, importHudListingsManual, enrichHudListingsManual } from "./scheduled/importHud";

// Seed / Backfill
export { backfillListingPhotos } from "./seedWA";
