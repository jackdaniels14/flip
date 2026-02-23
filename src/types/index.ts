import { Timestamp } from "firebase/firestore";

// ─── User ────────────────────────────────────────────────────────────────────

export type UserType = "wholesaler" | "flipper" | "agent";

export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  phone: string;
  location: {
    state: string;
    city: string;
  };
  isVerified: boolean;
  stripeConnectAccountId: string;
  stripeConnectOnboarded: boolean;
  ratingAvg: number;
  ratingCount: number;
  listingCount: number;
  completedTransactionCount: number;
  userType: UserType;
  createdAt: Timestamp;
}

// ─── Listing ─────────────────────────────────────────────────────────────────

export type PropertyType =
  | "single_family"
  | "multi_family"
  | "condo"
  | "townhouse"
  | "land"
  | "commercial"
  | "mobile_home"
  | "other";

export type PropertyCondition =
  | "excellent"
  | "good"
  | "fair"
  | "poor"
  | "needs_rehab";

export type ListingStatus =
  | "draft"
  | "active"
  | "under_contract"
  | "assignment_pending"
  | "assigned"
  | "sold"
  | "expired"
  | "cancelled";

export interface PropertyAddress {
  street: string;
  city: string;
  state: string;
  zip: string;
  county: string;
}

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface Listing {
  id: string;
  sellerId: string;
  sellerUsername: string;
  sellerDisplayName: string;
  sellerAvatarUrl: string;
  propertyAddress: PropertyAddress;
  coordinates?: GeoCoordinates;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lotSizeSqft: number;
  yearBuilt: number;
  propertyCondition: PropertyCondition;
  contractPrice: number;
  assignmentFee: number;
  totalPrice: number;
  estimatedArv: number;
  estimatedRepairCost: number;
  contractExpirationDate: Timestamp;
  closingDeadline: Timestamp;
  earnestMoneyDeposit: number;
  title: string;
  description: string;
  photos: string[];
  photoThumbnails: string[];
  status: ListingStatus;
  stateCode: string;
  cityLower: string;
  priceRange: string;
  viewCount: number;
  saveCount: number;
  offerCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  source?: string;
  externalId?: string;
  contractDocPath?: string;
  contractDocName?: string;
  stateDisclosureAcknowledged?: boolean;
}

// ─── Offer ───────────────────────────────────────────────────────────────────

export type OfferStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "countered"
  | "cancelled"
  | "expired";

export interface CounterEntry {
  amount: number;
  message: string;
  by: "buyer" | "seller";
  createdAt: Timestamp;
}

export interface Offer {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPhoto: string;
  buyerId: string;
  buyerUsername: string;
  buyerDisplayName: string;
  buyerAvatarUrl: string;
  sellerId: string;
  sellerUsername: string;
  sellerDisplayName: string;
  offerAmount: number;
  message: string;
  status: OfferStatus;
  counterHistory: CounterEntry[];
  stripePaymentIntentId: string;
  transactionId: string;
  createdAt: Timestamp;
  expiresAt: Timestamp;
}

// ─── Conversation & Message ──────────────────────────────────────────────────

export interface ParticipantInfo {
  username: string;
  displayName: string;
  avatarUrl: string;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPhoto: string;
  participants: string[];
  participantInfo: Record<string, ParticipantInfo>;
  lastMessage: string;
  lastMessageAt: Timestamp;
  unreadCount: Record<string, number>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Message {
  id: string;
  senderId: string;
  senderUsername: string;
  text: string;
  imageUrl: string;
  readBy: string[];
  createdAt: Timestamp;
}

// ─── Transaction ─────────────────────────────────────────────────────────────

export type TransactionStatus =
  | "pending_payment"
  | "payment_received"
  | "assignment_pending"
  | "completed"
  | "disputed"
  | "refunded";

export interface Transaction {
  id: string;
  listingId: string;
  listingTitle: string;
  offerId: string;
  buyerId: string;
  buyerUsername: string;
  buyerDisplayName: string;
  sellerId: string;
  sellerUsername: string;
  sellerDisplayName: string;
  totalAmount: number;
  platformFee: number;
  sellerPayout: number;
  stripePaymentIntentId: string;
  stripeTransferId: string;
  status: TransactionStatus;
  buyerReviewId: string;
  sellerReviewId: string;
  sellerSignedAt: Timestamp | null;
  buyerSignedAt: Timestamp | null;
  assignmentCompletedAt: Timestamp | null;
  createdAt: Timestamp;
  completedAt: Timestamp | null;
}

// ─── Review ──────────────────────────────────────────────────────────────────

export interface Review {
  id: string;
  transactionId: string;
  listingId: string;
  reviewerId: string;
  reviewerUsername: string;
  reviewerDisplayName: string;
  reviewerAvatarUrl: string;
  revieweeId: string;
  revieweeUsername: string;
  revieweeDisplayName: string;
  reviewerRole: "buyer" | "seller";
  rating: number;
  title: string;
  text: string;
  createdAt: Timestamp;
}

// ─── SavedListing ────────────────────────────────────────────────────────────

export interface SavedListing {
  id: string;
  userId: string;
  listingId: string;
  createdAt: Timestamp;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getPriceRange(price: number): string {
  if (price < 25000) return "0-25k";
  if (price < 50000) return "25k-50k";
  if (price < 100000) return "50k-100k";
  if (price < 250000) return "100k-250k";
  if (price < 500000) return "250k-500k";
  if (price < 1000000) return "500k-1m";
  return "1m+";
}

export const PROPERTY_TYPES: { label: string; value: PropertyType }[] = [
  { label: "Single Family", value: "single_family" },
  { label: "Multi Family", value: "multi_family" },
  { label: "Condo", value: "condo" },
  { label: "Townhouse", value: "townhouse" },
  { label: "Land", value: "land" },
  { label: "Commercial", value: "commercial" },
  { label: "Mobile Home", value: "mobile_home" },
  { label: "Other", value: "other" },
];

export const PROPERTY_CONDITIONS: { label: string; value: PropertyCondition }[] = [
  { label: "Excellent", value: "excellent" },
  { label: "Good", value: "good" },
  { label: "Fair", value: "fair" },
  { label: "Poor", value: "poor" },
  { label: "Needs Rehab", value: "needs_rehab" },
];

export const USER_TYPES: { label: string; value: UserType; description: string; icon: string }[] = [
  {
    label: "Wholesaler",
    value: "wholesaler",
    description: "I have contracts and need to find cash buyers",
    icon: "📋",
  },
  {
    label: "Flipper / Cash Buyer",
    value: "flipper",
    description: "I'm looking for deals to buy and flip",
    icon: "🔨",
  },
  {
    label: "Real Estate Agent",
    value: "agent",
    description: "I find deals for my clients",
    icon: "🏢",
  },
];

export const US_STATES: { label: string; value: string }[] = [
  { label: "Alabama", value: "AL" },
  { label: "Alaska", value: "AK" },
  { label: "Arizona", value: "AZ" },
  { label: "Arkansas", value: "AR" },
  { label: "California", value: "CA" },
  { label: "Colorado", value: "CO" },
  { label: "Connecticut", value: "CT" },
  { label: "Delaware", value: "DE" },
  { label: "Florida", value: "FL" },
  { label: "Georgia", value: "GA" },
  { label: "Hawaii", value: "HI" },
  { label: "Idaho", value: "ID" },
  { label: "Illinois", value: "IL" },
  { label: "Indiana", value: "IN" },
  { label: "Iowa", value: "IA" },
  { label: "Kansas", value: "KS" },
  { label: "Kentucky", value: "KY" },
  { label: "Louisiana", value: "LA" },
  { label: "Maine", value: "ME" },
  { label: "Maryland", value: "MD" },
  { label: "Massachusetts", value: "MA" },
  { label: "Michigan", value: "MI" },
  { label: "Minnesota", value: "MN" },
  { label: "Mississippi", value: "MS" },
  { label: "Missouri", value: "MO" },
  { label: "Montana", value: "MT" },
  { label: "Nebraska", value: "NE" },
  { label: "Nevada", value: "NV" },
  { label: "New Hampshire", value: "NH" },
  { label: "New Jersey", value: "NJ" },
  { label: "New Mexico", value: "NM" },
  { label: "New York", value: "NY" },
  { label: "North Carolina", value: "NC" },
  { label: "North Dakota", value: "ND" },
  { label: "Ohio", value: "OH" },
  { label: "Oklahoma", value: "OK" },
  { label: "Oregon", value: "OR" },
  { label: "Pennsylvania", value: "PA" },
  { label: "Rhode Island", value: "RI" },
  { label: "South Carolina", value: "SC" },
  { label: "South Dakota", value: "SD" },
  { label: "Tennessee", value: "TN" },
  { label: "Texas", value: "TX" },
  { label: "Utah", value: "UT" },
  { label: "Vermont", value: "VT" },
  { label: "Virginia", value: "VA" },
  { label: "Washington", value: "WA" },
  { label: "West Virginia", value: "WV" },
  { label: "Wisconsin", value: "WI" },
  { label: "Wyoming", value: "WY" },
];
