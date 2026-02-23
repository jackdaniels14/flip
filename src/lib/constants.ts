export const COLLECTIONS = {
  USERS: "users",
  USERNAMES: "usernames",
  LISTINGS: "listings",
  OFFERS: "offers",
  CONVERSATIONS: "conversations",
  MESSAGES: "messages",
  TRANSACTIONS: "transactions",
  REVIEWS: "reviews",
  SAVED_LISTINGS: "savedListings",
  NOTIFICATIONS: "notifications",
} as const;

export const PLATFORM_FEE_RATE = 0.03; // 3%

export const LISTING_PAGE_SIZE = 20;
export const MESSAGE_PAGE_SIZE = 50;
export const REVIEW_PAGE_SIZE = 20;

export const MAX_LISTING_PHOTOS = 20;
export const MAX_PHOTO_SIZE_MB = 10;

export const OFFER_EXPIRY_HOURS = 48;
