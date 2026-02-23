import { Timestamp } from "firebase/firestore";
import { Listing } from "../types";

export interface DealMetrics {
  profit: number;
  roi: number;
  cashOnCash: number;
  pricePerSqft: number;
  arvPerSqft: number;
  seventyPercentMax: number;
  meetsSeventyPercent: boolean;
  grade: string;
  gradeColor: string;
}

export function computeDealMetrics(listing: Listing): DealMetrics {
  const profit =
    (listing.estimatedArv || 0) -
    listing.totalPrice -
    (listing.estimatedRepairCost || 0);
  const roi = listing.totalPrice > 0 ? (profit / listing.totalPrice) * 100 : 0;
  const cashOnCash =
    listing.earnestMoneyDeposit > 0
      ? (profit / listing.earnestMoneyDeposit) * 100
      : 0;
  const pricePerSqft =
    listing.sqft > 0 ? listing.totalPrice / listing.sqft : 0;
  const arvPerSqft =
    listing.sqft > 0 ? (listing.estimatedArv || 0) / listing.sqft : 0;
  const seventyPercentMax =
    0.7 * (listing.estimatedArv || 0) - (listing.estimatedRepairCost || 0);
  const meetsSeventyPercent = listing.totalPrice <= seventyPercentMax;

  let grade: string;
  let gradeColor: string;
  if (roi >= 30 && meetsSeventyPercent) {
    grade = "A";
    gradeColor = "#16a34a";
  } else if (roi >= 20) {
    grade = "B";
    gradeColor = "#2563eb";
  } else if (roi >= 10) {
    grade = "C";
    gradeColor = "#ca8a04";
  } else if (roi >= 0) {
    grade = "D";
    gradeColor = "#ea580c";
  } else {
    grade = "F";
    gradeColor = "#dc2626";
  }

  return {
    profit,
    roi,
    cashOnCash,
    pricePerSqft,
    arvPerSqft,
    seventyPercentMax,
    meetsSeventyPercent,
    grade,
    gradeColor,
  };
}

export interface MarketStats {
  count: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  medianPrice: number;
  avgArv: number;
  avgAssignmentFee: number;
  avgRepairCost: number;
  avgPricePerSqft: number;
  avgViews: number;
  avgOffers: number;
  propertyTypeBreakdown: { type: string; count: number; pct: number }[];
}

export function computeMarketStats(listings: Listing[]): MarketStats | null {
  if (listings.length === 0) return null;

  const prices = listings.map((l) => l.totalPrice).sort((a, b) => a - b);
  const count = listings.length;
  const minPrice = prices[0];
  const maxPrice = prices[count - 1];
  const avgPrice = prices.reduce((a, b) => a + b, 0) / count;
  const medianPrice = prices[Math.floor(count / 2)];

  const arvs = listings.filter((l) => l.estimatedArv > 0);
  const avgArv =
    arvs.length > 0
      ? arvs.reduce((a, l) => a + l.estimatedArv, 0) / arvs.length
      : 0;

  const avgAssignmentFee =
    listings.reduce((a, l) => a + l.assignmentFee, 0) / count;

  const repairs = listings.filter((l) => l.estimatedRepairCost > 0);
  const avgRepairCost =
    repairs.length > 0
      ? repairs.reduce((a, l) => a + l.estimatedRepairCost, 0) / repairs.length
      : 0;

  const withSqft = listings.filter((l) => l.sqft > 0);
  const avgPricePerSqft =
    withSqft.length > 0
      ? withSqft.reduce((a, l) => a + l.totalPrice / l.sqft, 0) /
        withSqft.length
      : 0;

  const avgViews = listings.reduce((a, l) => a + l.viewCount, 0) / count;
  const avgOffers = listings.reduce((a, l) => a + l.offerCount, 0) / count;

  const typeCounts: Record<string, number> = {};
  listings.forEach((l) => {
    typeCounts[l.propertyType] = (typeCounts[l.propertyType] || 0) + 1;
  });
  const propertyTypeBreakdown = Object.entries(typeCounts)
    .map(([type, c]) => ({ type, count: c, pct: (c / count) * 100 }))
    .sort((a, b) => b.count - a.count);

  return {
    count,
    minPrice,
    maxPrice,
    avgPrice,
    medianPrice,
    avgArv,
    avgAssignmentFee,
    avgRepairCost,
    avgPricePerSqft,
    avgViews,
    avgOffers,
    propertyTypeBreakdown,
  };
}

export function formatPrice(price: number): string {
  if (price >= 1_000_000) return `$${(price / 1_000_000).toFixed(1)}M`;
  if (price >= 1_000) return `$${(price / 1_000).toFixed(0)}K`;
  return `$${Math.round(price).toLocaleString()}`;
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

export function getDaysRemaining(timestamp: Timestamp | string | null): number | null {
  if (!timestamp) return null;
  try {
    const target =
      typeof timestamp === "string"
        ? new Date(timestamp)
        : timestamp.toDate();
    const now = new Date();
    const diff = target.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  } catch {
    return null;
  }
}

const TYPE_LABELS: Record<string, string> = {
  single_family: "SFH",
  multi_family: "Multi",
  condo: "Condo",
  townhouse: "Town",
  land: "Land",
  commercial: "Comm",
  mobile_home: "Mobile",
  other: "Other",
};

export function getTypeLabel(type: string): string {
  return TYPE_LABELS[type] || type;
}
