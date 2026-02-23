import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { defineSecret } from "firebase-functions/params";
import { assertAuth, assertString } from "../utils/validation";

interface GeoCoordinates {
  lat: number;
  lng: number;
}

interface PropertyAddress {
  street: string;
  city: string;
  state: string;
  zip: string;
  county: string;
}

const googleMapsApiKey = defineSecret("GOOGLE_MAPS_API_KEY");

function getApiKey(): string {
  return googleMapsApiKey.value();
}

/**
 * Geocode a property address using Nominatim (server-side).
 * Mirrors the client-side pattern from src/lib/geocoding.ts.
 */
async function geocodeAddress(addr: PropertyAddress): Promise<GeoCoordinates | null> {
  const params = new URLSearchParams({
    format: "json",
    street: addr.street,
    city: addr.city,
    state: addr.state,
    postalcode: addr.zip,
    country: "US",
    limit: "1",
  });

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
      { headers: { "User-Agent": "FlipApp/1.0" } }
    );
    const data = await res.json();
    if (data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
    }
  } catch (e) {
    console.warn("Geocoding failed:", e);
  }
  return null;
}

interface PhotoSpec {
  url: string;
  storageName: string;
}

function buildPhotoUrls(lat: number, lng: number): PhotoSpec[] {
  const apiKey = getApiKey();
  return [
    {
      url: `https://maps.googleapis.com/maps/api/streetview?size=800x600&location=${lat},${lng}&key=${apiKey}`,
      storageName: "auto_streetview.jpg",
    },
    {
      url: `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=18&size=800x600&maptype=satellite&key=${apiKey}`,
      storageName: "auto_satellite.jpg",
    },
    {
      url: `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=16&size=800x600&maptype=mapnik&markers=${lat},${lng},red-pushpin`,
      storageName: "auto_map.png",
    },
  ];
}

/**
 * Core logic for generating listing photos. Exported so it can be called
 * internally (fire-and-forget from publishListing) or via the callable.
 */
export async function generatePhotosForListing(listingId: string): Promise<void> {
  const db = admin.firestore();
  const ref = db.collection("listings").doc(listingId);
  const snap = await ref.get();

  if (!snap.exists) {
    throw new HttpsError("not-found", "Listing not found");
  }

  const listing = snap.data()!;
  const addr = listing.propertyAddress as PropertyAddress | undefined;

  if (!addr || !addr.street) {
    console.warn(`Listing ${listingId}: no property address, skipping photo generation`);
    return;
  }

  // Use existing coordinates or geocode
  let coords: GeoCoordinates | null = listing.coordinates || null;
  if (!coords) {
    coords = await geocodeAddress(addr);
    if (!coords) {
      console.warn(`Listing ${listingId}: geocoding failed for ${addr.street}, ${addr.city}, ${addr.state}`);
      return;
    }
  }

  const bucket = admin.storage().bucket();
  const specs = buildPhotoUrls(coords.lat, coords.lng);
  const publicUrls: string[] = [];

  for (const spec of specs) {
    try {
      const res = await fetch(spec.url);
      if (!res.ok) {
        console.warn(`Failed to fetch ${spec.storageName}: ${res.status}`);
        continue;
      }

      const buffer = Buffer.from(await res.arrayBuffer());
      const storagePath = `listings/${listingId}/photos/${spec.storageName}`;
      const file = bucket.file(storagePath);

      await file.save(buffer, {
        metadata: {
          contentType: spec.storageName.endsWith(".png") ? "image/png" : "image/jpeg",
        },
      });

      await file.makePublic();
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${storagePath}`;
      publicUrls.push(publicUrl);
    } catch (e) {
      console.warn(`Error generating ${spec.storageName}:`, e);
    }
  }

  if (publicUrls.length === 0) {
    console.warn(`Listing ${listingId}: no photos generated`);
    return;
  }

  // Update listing doc with photos and coordinates
  const update: Record<string, unknown> = {
    photos: admin.firestore.FieldValue.arrayUnion(...publicUrls),
    photoThumbnails: admin.firestore.FieldValue.arrayUnion(...publicUrls),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  if (!listing.coordinates) {
    update.coordinates = coords;
  }

  await ref.update(update);
  console.log(`Listing ${listingId}: generated ${publicUrls.length} auto photos`);
}

/**
 * Callable Cloud Function — allows manual regeneration of listing photos.
 */
export const generateListingPhotos = onCall(
  { secrets: [googleMapsApiKey] },
  async (request) => {
    assertAuth(request.auth);
    const { listingId } = request.data;
    assertString(listingId, "listingId");

    const db = admin.firestore();
    const snap = await db.collection("listings").doc(listingId).get();
    if (!snap.exists) {
      throw new HttpsError("not-found", "Listing not found");
    }
    if (snap.data()!.sellerId !== request.auth.uid) {
      throw new HttpsError("permission-denied", "Not your listing");
    }

    await generatePhotosForListing(listingId);
    return { success: true };
  }
);
