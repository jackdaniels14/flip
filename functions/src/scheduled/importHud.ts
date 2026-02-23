import { onSchedule } from "firebase-functions/v2/scheduler";
import { onCall } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { getPriceRange } from "../utils/validation";

const HUD_API_URL =
  "https://services.arcgis.com/VTyQ9soqVukalItT/arcgis/rest/services/SF_REO/FeatureServer/0/query";

// Census ACS 2022 — Median value of owner-occupied housing units by state
const STATE_MEDIANS: Record<string, number> = {
  AL: 154000, AK: 282200, AZ: 308900, AR: 142100, CA: 659300,
  CO: 460800, CT: 301500, DE: 281200, FL: 383500, GA: 245900,
  HI: 722500, ID: 349600, IL: 239100, IN: 177500, IA: 160700,
  KS: 176400, KY: 163800, LA: 182500, ME: 249400, MD: 370600,
  MA: 478600, MI: 201100, MN: 275400, MS: 133000, MO: 181200,
  MT: 305200, NE: 186200, NV: 361100, NH: 318900, NJ: 393500,
  NM: 229400, NY: 369000, NC: 234900, ND: 218800, OH: 170500,
  OK: 152300, OR: 398500, PA: 222700, RI: 325000, SC: 211800,
  SD: 212400, TN: 222800, TX: 238000, UT: 408500, VT: 272500,
  VA: 339800, WA: 486600, WV: 117600, WI: 211900, WY: 252100,
  DC: 645900,
};

interface HudRecord {
  attributes: {
    OBJECTID: number;
    CASE_NUM: string;
    ADDRESS: string;
    CITY: string;
    STATE_CODE: string;
    DISPLAY_ZIP_CODE: number;
    MAP_LATITUDE: number;
    MAP_LONGITUDE: number;
    DATE_ACQUIRED: number | null;
    STREET_NUM: string;
    STREET_NAME: string;
    DIRECTION_PREFIX: string;
  };
}

async function fetchHudListings(): Promise<HudRecord[]> {
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "*",
    resultRecordCount: "2000",
    f: "json",
  });

  const res = await fetch(`${HUD_API_URL}?${params}`);
  if (!res.ok) {
    throw new Error(`HUD API returned ${res.status}`);
  }

  const data = await res.json();
  return data.features || [];
}

function buildListing(record: HudRecord): Record<string, unknown> {
  const { attributes: a } = record;
  const state = (a.STATE_CODE || "").toUpperCase();
  const city = (a.CITY || "").trim();
  const street = (a.ADDRESS || "").trim();
  const zip = a.DISPLAY_ZIP_CODE ? String(a.DISPLAY_ZIP_CODE).padStart(5, "0") : "";
  const caseNum = (a.CASE_NUM || "").trim();

  const areaMedian = STATE_MEDIANS[state] || 0;

  const title = `HUD Foreclosure — ${street}, ${city}`;
  const description =
    `Government-owned foreclosure property available through HUD. ` +
    `Case #${caseNum}. Visit hudhomestore.gov for pricing, photos, and bidding details.`;

  return {
    sellerId: "hud",
    sellerUsername: "HUD",
    sellerDisplayName: "U.S. Dept of Housing",
    sellerAvatarUrl: "",
    propertyAddress: { street, city, state, zip, county: "" },
    coordinates:
      a.MAP_LATITUDE && a.MAP_LONGITUDE
        ? { lat: a.MAP_LATITUDE, lng: a.MAP_LONGITUDE }
        : null,
    propertyType: "single_family",
    bedrooms: 0,
    bathrooms: 0,
    sqft: 0,
    lotSizeSqft: 0,
    yearBuilt: 0,
    propertyCondition: "needs_rehab",
    contractPrice: 0,
    assignmentFee: 0,
    totalPrice: 0,
    estimatedArv: areaMedian,
    estimatedRepairCost: 0,
    contractExpirationDate: "",
    closingDeadline: "",
    earnestMoneyDeposit: 0,
    title,
    description,
    photos: [],
    photoThumbnails: [],
    status: "active",
    stateCode: state,
    cityLower: city.toLowerCase(),
    priceRange: getPriceRange(0),
    viewCount: 0,
    saveCount: 0,
    offerCount: 0,
    source: "hud_reo",
    externalId: caseNum,
    areaMedianValue: areaMedian,
    createdAt: a.DATE_ACQUIRED
      ? admin.firestore.Timestamp.fromMillis(a.DATE_ACQUIRED)
      : admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
}

async function runImport(): Promise<{ added: number; removed: number; total: number }> {
  const db = admin.firestore();

  const hudRecords = await fetchHudListings();
  console.log(`Fetched ${hudRecords.length} records from HUD API`);

  const existingSnap = await db
    .collection("listings")
    .where("source", "==", "hud_reo")
    .get();

  const existingByExternalId = new Map<string, string>();
  existingSnap.forEach((doc) => {
    const data = doc.data();
    if (data.externalId) {
      existingByExternalId.set(data.externalId, doc.id);
    }
  });

  const currentCaseNums = new Set<string>();
  const newRecords: Record<string, unknown>[] = [];

  for (const record of hudRecords) {
    const caseNum = (record.attributes.CASE_NUM || "").trim();
    if (!caseNum) continue;
    currentCaseNums.add(caseNum);

    if (!existingByExternalId.has(caseNum)) {
      newRecords.push(buildListing(record));
    }
  }

  let added = 0;
  for (let i = 0; i < newRecords.length; i += 500) {
    const batch = db.batch();
    const chunk = newRecords.slice(i, i + 500);
    for (const listing of chunk) {
      const ref = db.collection("listings").doc();
      batch.set(ref, listing);
    }
    await batch.commit();
    added += chunk.length;
  }

  let removed = 0;
  const removedIds: string[] = [];
  existingByExternalId.forEach((docId, caseNum) => {
    if (!currentCaseNums.has(caseNum)) {
      removedIds.push(docId);
    }
  });

  for (let i = 0; i < removedIds.length; i += 500) {
    const batch = db.batch();
    const chunk = removedIds.slice(i, i + 500);
    for (const docId of chunk) {
      batch.update(db.collection("listings").doc(docId), {
        status: "sold",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    await batch.commit();
    removed += chunk.length;
  }

  console.log(
    `HUD import complete: ${added} added, ${removed} removed, ${hudRecords.length} total from API`
  );

  return { added, removed, total: hudRecords.length };
}

// Backfill existing HUD listings with area median values
async function runEnrichment(): Promise<{ updated: number }> {
  const db = admin.firestore();

  const snap = await db
    .collection("listings")
    .where("source", "==", "hud_reo")
    .get();

  let updated = 0;

  for (let i = 0; i < snap.docs.length; i += 500) {
    const batch = db.batch();
    const chunk = snap.docs.slice(i, i + 500);

    for (const doc of chunk) {
      const data = doc.data();
      const state = (data.stateCode || "").toUpperCase();
      const areaMedian = STATE_MEDIANS[state] || 0;

      if (areaMedian > 0 && data.estimatedArv !== areaMedian) {
        batch.update(doc.ref, {
          estimatedArv: areaMedian,
          areaMedianValue: areaMedian,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        updated++;
      }
    }

    await batch.commit();
  }

  console.log(`HUD enrichment: updated ${updated} listings with area medians`);
  return { updated };
}

// Daily scheduled sync
export const importHudListings = onSchedule("every 24 hours", async () => {
  await runImport();
});

// Manual trigger
export const importHudListingsManual = onCall(async () => {
  const result = await runImport();
  return result;
});

// Manual enrichment trigger
export const enrichHudListingsManual = onCall(async () => {
  const result = await runEnrichment();
  return result;
});
