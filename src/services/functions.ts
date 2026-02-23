import { httpsCallable } from "firebase/functions";
import { functions } from "../lib/firebase";

// Auth
export const registerUser = httpsCallable(functions, "registerUser");
export const acceptTermsOfService = httpsCallable(functions, "acceptTermsOfService");

// Listings
export const createListing = httpsCallable(functions, "createListing");
export const updateListing = httpsCallable(functions, "updateListing");
export const publishListing = httpsCallable(functions, "publishListing");
export const deleteListing = httpsCallable(functions, "deleteListing");
export const getUploadUrl = httpsCallable(functions, "getUploadUrl");

// Offers
export const createOffer = httpsCallable(functions, "createOffer");
export const respondToOffer = httpsCallable(functions, "respondToOffer");
export const cancelOffer = httpsCallable(functions, "cancelOffer");

// Messages
export const sendMessage = httpsCallable(functions, "sendMessage");
export const markConversationRead = httpsCallable(functions, "markConversationRead");

// Payments
export const createConnectAccount = httpsCallable(functions, "createConnectAccount");
export const getConnectOnboardingLink = httpsCallable(functions, "getConnectOnboardingLink");
export const createPaymentIntent = httpsCallable(functions, "createPaymentIntent");
export const confirmTransaction = httpsCallable(functions, "confirmTransaction");

// Assignments
export const signAssignment = httpsCallable(functions, "signAssignment");
export const getAssignmentAgreement = httpsCallable(functions, "getAssignmentAgreement");

// Contract Documents
export const getContractUploadUrl = httpsCallable(functions, "getContractUploadUrl");
export const getContractDownloadUrl = httpsCallable(functions, "getContractDownloadUrl");

// Notifications
export const registerPushToken = httpsCallable(functions, "registerPushToken");
export const markNotificationRead = httpsCallable(functions, "markNotificationRead");
export const markAllNotificationsRead = httpsCallable(functions, "markAllNotificationsRead");
export const updateNotificationPreferences = httpsCallable(functions, "updateNotificationPreferences");

// Listing Photos
export const generateListingPhotos = httpsCallable(functions, "generateListingPhotos");

// Reviews
export const createReview = httpsCallable(functions, "createReview");
