import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  DocumentSnapshot,
  onSnapshot,
  setDoc,
  deleteDoc,
  serverTimestamp,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { COLLECTIONS, LISTING_PAGE_SIZE } from "../lib/constants";
import {
  Listing,
  User,
  Offer,
  Conversation,
  Message,
  Transaction,
  Review,
  SavedListing,
} from "../types";
import { SortOption } from "../store/filters";

// ─── Users ───────────────────────────────────────────────────────────────────

export async function getUser(userId: string): Promise<User | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, userId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as User;
}

export function subscribeToUser(
  userId: string,
  callback: (user: User | null) => void
) {
  return onSnapshot(doc(db, COLLECTIONS.USERS, userId), (snap) => {
    if (snap.exists()) {
      callback({ id: snap.id, ...snap.data() } as User);
    } else {
      callback(null);
    }
  });
}

// ─── Listings ────────────────────────────────────────────────────────────────

interface ListingQueryParams {
  stateCode?: string;
  city?: string;
  propertyType?: string;
  priceRange?: string;
  sort?: SortOption;
  pageSize?: number;
  cursor?: DocumentSnapshot;
  sellerId?: string;
  status?: string;
}

export async function getListings(params: ListingQueryParams = {}) {
  const constraints: QueryConstraint[] = [];

  if (params.sellerId) {
    constraints.push(where("sellerId", "==", params.sellerId));
  }

  constraints.push(where("status", "==", params.status || "active"));

  if (params.stateCode) {
    constraints.push(where("stateCode", "==", params.stateCode));
  }
  if (params.propertyType) {
    constraints.push(where("propertyType", "==", params.propertyType));
  }
  if (params.priceRange) {
    constraints.push(where("priceRange", "==", params.priceRange));
  }

  // Sort
  const sortField =
    params.sort === "price_low" || params.sort === "price_high"
      ? "totalPrice"
      : "createdAt";
  const sortDir =
    params.sort === "price_low" ? "asc" : params.sort === "price_high" ? "asc" : "desc";
  constraints.push(orderBy(sortField, sortDir));

  constraints.push(limit(params.pageSize || LISTING_PAGE_SIZE));

  if (params.cursor) {
    constraints.push(startAfter(params.cursor));
  }

  const q = query(collection(db, COLLECTIONS.LISTINGS), ...constraints);
  const snap = await getDocs(q);

  const listings = snap.docs.map(
    (d) => ({ id: d.id, ...d.data() }) as Listing
  );
  const lastDoc = snap.docs[snap.docs.length - 1] || null;

  return { listings, lastDoc };
}

export async function getListing(id: string): Promise<Listing | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.LISTINGS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Listing;
}

// ─── Saved Listings ──────────────────────────────────────────────────────────

export async function saveListing(userId: string, listingId: string) {
  const id = `${userId}_${listingId}`;
  await setDoc(doc(db, COLLECTIONS.SAVED_LISTINGS, id), {
    userId,
    listingId,
    createdAt: serverTimestamp(),
  });
}

export async function unsaveListing(userId: string, listingId: string) {
  const id = `${userId}_${listingId}`;
  await deleteDoc(doc(db, COLLECTIONS.SAVED_LISTINGS, id));
}

export async function getSavedListings(userId: string) {
  const q = query(
    collection(db, COLLECTIONS.SAVED_LISTINGS),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as SavedListing);
}

export async function isListingSaved(
  userId: string,
  listingId: string
): Promise<boolean> {
  const id = `${userId}_${listingId}`;
  const snap = await getDoc(doc(db, COLLECTIONS.SAVED_LISTINGS, id));
  return snap.exists();
}

// ─── Offers ──────────────────────────────────────────────────────────────────

export async function getOffer(id: string): Promise<Offer | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.OFFERS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Offer;
}

export async function getOffersForListing(listingId: string) {
  const q = query(
    collection(db, COLLECTIONS.OFFERS),
    where("listingId", "==", listingId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Offer);
}

export async function getUserOffers(userId: string, role: "buyer" | "seller") {
  const field = role === "buyer" ? "buyerId" : "sellerId";
  const q = query(
    collection(db, COLLECTIONS.OFFERS),
    where(field, "==", userId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Offer);
}

// ─── Conversations ───────────────────────────────────────────────────────────

export function subscribeToConversations(
  userId: string,
  callback: (conversations: Conversation[]) => void
) {
  const q = query(
    collection(db, COLLECTIONS.CONVERSATIONS),
    where("participants", "array-contains", userId),
    orderBy("updatedAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    const conversations = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Conversation
    );
    callback(conversations);
  });
}

export function subscribeToMessages(
  conversationId: string,
  callback: (messages: Message[]) => void
) {
  const q = query(
    collection(db, COLLECTIONS.CONVERSATIONS, conversationId, COLLECTIONS.MESSAGES),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snap) => {
    const messages = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Message
    );
    callback(messages);
  });
}

// ─── Transactions ────────────────────────────────────────────────────────────

export async function getTransaction(id: string): Promise<Transaction | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.TRANSACTIONS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Transaction;
}

export async function getUserTransactions(userId: string) {
  // Get transactions where user is buyer or seller
  const buyerQ = query(
    collection(db, COLLECTIONS.TRANSACTIONS),
    where("buyerId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const sellerQ = query(
    collection(db, COLLECTIONS.TRANSACTIONS),
    where("sellerId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const [buyerSnap, sellerSnap] = await Promise.all([
    getDocs(buyerQ),
    getDocs(sellerQ),
  ]);

  const transactions = [
    ...buyerSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Transaction),
    ...sellerSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Transaction),
  ];

  transactions.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
  return transactions;
}

// ─── Reviews ─────────────────────────────────────────────────────────────────

export async function getUserReviews(userId: string) {
  const q = query(
    collection(db, COLLECTIONS.REVIEWS),
    where("revieweeId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Review);
}
