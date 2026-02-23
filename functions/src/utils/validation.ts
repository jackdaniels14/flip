import { HttpsError } from "firebase-functions/v2/https";

export function assertAuth(auth: { uid: string } | undefined): asserts auth is { uid: string } {
  if (!auth) {
    throw new HttpsError("unauthenticated", "Must be signed in");
  }
}

export function assertString(val: unknown, name: string): asserts val is string {
  if (typeof val !== "string" || !val.trim()) {
    throw new HttpsError("invalid-argument", `${name} is required`);
  }
}

export function assertNumber(val: unknown, name: string): asserts val is number {
  if (typeof val !== "number" || isNaN(val)) {
    throw new HttpsError("invalid-argument", `${name} must be a number`);
  }
}

export function assertPositiveNumber(val: unknown, name: string): asserts val is number {
  assertNumber(val, name);
  if (val <= 0) {
    throw new HttpsError("invalid-argument", `${name} must be positive`);
  }
}

export function getPriceRange(price: number): string {
  if (price < 25000) return "0-25k";
  if (price < 50000) return "25k-50k";
  if (price < 100000) return "50k-100k";
  if (price < 250000) return "100k-250k";
  if (price < 500000) return "250k-500k";
  if (price < 1000000) return "500k-1m";
  return "1m+";
}

export const PLATFORM_FEE_RATE = 0.03; // 3%
