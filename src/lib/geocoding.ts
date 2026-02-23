import { PropertyAddress, GeoCoordinates } from "../types";

const geocodeCache = new Map<string, GeoCoordinates | null>();
let lastRequestTime = 0;

function buildCacheKey(addr: PropertyAddress): string {
  return `${addr.city}-${addr.state}-${addr.zip}`.toLowerCase();
}

async function throttle(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 1100) {
    await new Promise((r) => setTimeout(r, 1100 - elapsed));
  }
  lastRequestTime = Date.now();
}

export async function geocodeAddress(
  addr: PropertyAddress
): Promise<GeoCoordinates | null> {
  const key = buildCacheKey(addr);
  if (geocodeCache.has(key)) return geocodeCache.get(key)!;

  await throttle();

  const params = new URLSearchParams({
    format: "json",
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
      const coords: GeoCoordinates = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
      geocodeCache.set(key, coords);
      return coords;
    }
  } catch (e) {
    console.warn("Geocoding failed:", e);
  }

  geocodeCache.set(key, null);
  return null;
}
