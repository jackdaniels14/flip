/**
 * One-off script: Delete all HUD listings, insert WA placeholder contract assignments.
 * Run: npx ts-node scripts/seedWA.ts
 */
import * as admin from "firebase-admin";

admin.initializeApp({ projectId: "flip-bf7b2" });
const db = admin.firestore();

async function deleteHudListings() {
  console.log("Deleting HUD listings...");
  let total = 0;

  while (true) {
    const snap = await db
      .collection("listings")
      .where("source", "==", "hud_reo")
      .limit(400)
      .get();

    if (snap.empty) break;

    const batch = db.batch();
    snap.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    total += snap.size;
    console.log(`  Deleted ${total} so far...`);
  }

  console.log(`Done. Deleted ${total} HUD listings.`);
}

const WA_LISTINGS = [
  {
    title: "Under-Market Deal — Capitol Hill",
    description:
      "3-bed bungalow in the heart of Capitol Hill. Seller motivated, contract expires in 30 days. Minor cosmetic updates needed — kitchen and bathrooms. Walk to shops and restaurants on Broadway.",
    propertyAddress: { street: "1427 E Pine St", city: "Seattle", state: "WA", zip: "98122", county: "King" },
    propertyType: "single_family",
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1620,
    lotSizeSqft: 4200,
    yearBuilt: 1948,
    propertyCondition: "fair",
    contractPrice: 415000,
    assignmentFee: 18000,
    estimatedArv: 585000,
    estimatedRepairCost: 45000,
    earnestMoneyDeposit: 5000,
    contractExpirationDate: "2026-04-15",
    closingDeadline: "2026-05-01",
  },
  {
    title: "Distressed Duplex — Tacoma Hilltop",
    description:
      "Side-by-side duplex with separate meters. Each unit is 2bd/1ba. Needs new roof, updated electrical panel, and cosmetic refresh. Strong rental demand in the area. Great BRRRR candidate.",
    propertyAddress: { street: "2814 S J St", city: "Tacoma", state: "WA", zip: "98405", county: "Pierce" },
    propertyType: "multi_family",
    bedrooms: 4,
    bathrooms: 2,
    sqft: 2100,
    lotSizeSqft: 5800,
    yearBuilt: 1955,
    propertyCondition: "needs_rehab",
    contractPrice: 245000,
    assignmentFee: 12000,
    estimatedArv: 420000,
    estimatedRepairCost: 75000,
    earnestMoneyDeposit: 3000,
    contractExpirationDate: "2026-03-28",
    closingDeadline: "2026-04-20",
  },
  {
    title: "Move-In Ready Condo — Bellevue",
    description:
      "Updated 2bd/2ba condo in Crossroads area. New flooring, painted, modern kitchen. HOA covers water, sewer, garbage. Assigned parking spot. Seller relocating — priced to move.",
    propertyAddress: { street: "15600 NE 8th St #B12", city: "Bellevue", state: "WA", zip: "98008", county: "King" },
    propertyType: "condo",
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1050,
    lotSizeSqft: 0,
    yearBuilt: 2004,
    propertyCondition: "good",
    contractPrice: 365000,
    assignmentFee: 15000,
    estimatedArv: 440000,
    estimatedRepairCost: 5000,
    earnestMoneyDeposit: 5000,
    contractExpirationDate: "2026-04-01",
    closingDeadline: "2026-04-30",
  },
  {
    title: "Fixer on Large Lot — Spokane",
    description:
      "3bd/1ba rambler on over-sized lot in South Hill. Foundation is solid, but needs full interior renovation. Huge upside — comps in the neighborhood selling at $340K+ renovated. Cash or hard money only.",
    propertyAddress: { street: "3207 E 29th Ave", city: "Spokane", state: "WA", zip: "99223", county: "Spokane" },
    propertyType: "single_family",
    bedrooms: 3,
    bathrooms: 1,
    sqft: 1280,
    lotSizeSqft: 8400,
    yearBuilt: 1962,
    propertyCondition: "needs_rehab",
    contractPrice: 165000,
    assignmentFee: 8000,
    estimatedArv: 340000,
    estimatedRepairCost: 85000,
    earnestMoneyDeposit: 2500,
    contractExpirationDate: "2026-04-10",
    closingDeadline: "2026-05-10",
  },
  {
    title: "Townhouse Near State Capitol — Olympia",
    description:
      "End-unit townhouse, 3bd/2.5ba. Attached garage. Walking distance to downtown Olympia and the farmer's market. Light cosmetic work only — paint and carpet. Owner is an estate sale.",
    propertyAddress: { street: "809 Central St SE", city: "Olympia", state: "WA", zip: "98501", county: "Thurston" },
    propertyType: "townhouse",
    bedrooms: 3,
    bathrooms: 3,
    sqft: 1540,
    lotSizeSqft: 2200,
    yearBuilt: 1998,
    propertyCondition: "fair",
    contractPrice: 295000,
    assignmentFee: 10000,
    estimatedArv: 395000,
    estimatedRepairCost: 20000,
    earnestMoneyDeposit: 4000,
    contractExpirationDate: "2026-05-01",
    closingDeadline: "2026-05-30",
  },
  {
    title: "Everett 4-Plex — Cash Flow Machine",
    description:
      "Fully occupied 4-unit building. All units are 1bd/1ba. New plumbing in 2022. Rents are below market — significant upside with modest improvements. Seller retiring, wants a quick close.",
    propertyAddress: { street: "2916 Lombard Ave", city: "Everett", state: "WA", zip: "98201", county: "Snohomish" },
    propertyType: "multi_family",
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3200,
    lotSizeSqft: 6000,
    yearBuilt: 1972,
    propertyCondition: "fair",
    contractPrice: 520000,
    assignmentFee: 25000,
    estimatedArv: 720000,
    estimatedRepairCost: 60000,
    earnestMoneyDeposit: 7500,
    contractExpirationDate: "2026-03-30",
    closingDeadline: "2026-04-25",
  },
  {
    title: "Kirkland Cottage — Flip Opportunity",
    description:
      "Charming 2bd/1ba cottage just blocks from downtown Kirkland. Needs a full kitchen remodel and bathroom update. Original hardwoods underneath carpet. Excellent school district.",
    propertyAddress: { street: "425 3rd Ave S", city: "Kirkland", state: "WA", zip: "98033", county: "King" },
    propertyType: "single_family",
    bedrooms: 2,
    bathrooms: 1,
    sqft: 980,
    lotSizeSqft: 3600,
    yearBuilt: 1942,
    propertyCondition: "needs_rehab",
    contractPrice: 395000,
    assignmentFee: 20000,
    estimatedArv: 590000,
    estimatedRepairCost: 65000,
    earnestMoneyDeposit: 5000,
    contractExpirationDate: "2026-04-20",
    closingDeadline: "2026-05-15",
  },
  {
    title: "Tech Corridor Condo — Redmond",
    description:
      "Modern 2bd/2ba condo near Microsoft campus. Granite counters, stainless appliances, in-unit laundry. HOA includes gym and pool. Perfect rental or primary residence. Below market pricing.",
    propertyAddress: { street: "15806 NE 85th St #206", city: "Redmond", state: "WA", zip: "98052", county: "King" },
    propertyType: "condo",
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1120,
    lotSizeSqft: 0,
    yearBuilt: 2012,
    propertyCondition: "good",
    contractPrice: 445000,
    assignmentFee: 22000,
    estimatedArv: 530000,
    estimatedRepairCost: 3000,
    earnestMoneyDeposit: 6000,
    contractExpirationDate: "2026-04-05",
    closingDeadline: "2026-05-05",
  },
  {
    title: "Warehouse Conversion — Tacoma Brewery District",
    description:
      "Former commercial space zoned mixed-use. 2400 sqft open floor plan with 14-ft ceilings. Previous tenant left it gutted. Ideal for live/work loft conversion or small business. Creative financing available.",
    propertyAddress: { street: "711 St Helens Ave", city: "Tacoma", state: "WA", zip: "98402", county: "Pierce" },
    propertyType: "commercial",
    bedrooms: 0,
    bathrooms: 1,
    sqft: 2400,
    lotSizeSqft: 3000,
    yearBuilt: 1938,
    propertyCondition: "needs_rehab",
    contractPrice: 185000,
    assignmentFee: 8000,
    estimatedArv: 350000,
    estimatedRepairCost: 95000,
    earnestMoneyDeposit: 3000,
    contractExpirationDate: "2026-05-15",
    closingDeadline: "2026-06-15",
  },
  {
    title: "Starter Home — Lakewood",
    description:
      "3bd/1.5ba split-level near Joint Base Lewis-McChord. Updated furnace and water heater. Needs cosmetic work — flooring, paint, landscaping. Strong rental market with military tenants.",
    propertyAddress: { street: "9612 Lawndale Ave SW", city: "Lakewood", state: "WA", zip: "98498", county: "Pierce" },
    propertyType: "single_family",
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1340,
    lotSizeSqft: 7200,
    yearBuilt: 1975,
    propertyCondition: "fair",
    contractPrice: 235000,
    assignmentFee: 10000,
    estimatedArv: 365000,
    estimatedRepairCost: 40000,
    earnestMoneyDeposit: 3000,
    contractExpirationDate: "2026-04-12",
    closingDeadline: "2026-05-12",
  },
];

function getPriceRange(price: number): string {
  if (price <= 100000) return "0-100k";
  if (price <= 200000) return "100k-200k";
  if (price <= 300000) return "200k-300k";
  if (price <= 500000) return "300k-500k";
  if (price <= 750000) return "500k-750k";
  return "750k+";
}

async function seedWAListings() {
  console.log("Inserting WA placeholder listings...");
  const batch = db.batch();

  for (const l of WA_LISTINGS) {
    const totalPrice = l.contractPrice + l.assignmentFee;
    const ref = db.collection("listings").doc();
    batch.set(ref, {
      sellerId: "demo",
      sellerUsername: "demo_wholesaler",
      sellerDisplayName: "Demo Wholesaler",
      sellerAvatarUrl: "",
      ...l,
      totalPrice,
      photos: [],
      photoThumbnails: [],
      status: "active",
      stateCode: "WA",
      cityLower: l.propertyAddress.city.toLowerCase(),
      priceRange: getPriceRange(totalPrice),
      stateDisclosureAcknowledged: true,
      viewCount: Math.floor(Math.random() * 120) + 10,
      saveCount: Math.floor(Math.random() * 15),
      offerCount: Math.floor(Math.random() * 5),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();
  console.log(`Inserted ${WA_LISTINGS.length} WA listings.`);
}

async function main() {
  await deleteHudListings();
  await seedWAListings();
  console.log("Done!");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
