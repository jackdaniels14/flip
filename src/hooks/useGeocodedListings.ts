import { useState, useEffect } from "react";
import { Listing, GeoCoordinates } from "../types";
import { geocodeAddress } from "../lib/geocoding";

export function useGeocodedListings(listings: Listing[]): Listing[] {
  const [geocodedMap, setGeocodedMap] = useState<Map<string, GeoCoordinates>>(
    new Map()
  );

  useEffect(() => {
    let cancelled = false;

    async function geocodeAll() {
      for (const listing of listings) {
        if (cancelled) break;
        if (listing.coordinates) continue;

        const key = listing.id;
        if (geocodedMap.has(key)) continue;

        const coords = await geocodeAddress(listing.propertyAddress);
        if (coords && !cancelled) {
          setGeocodedMap((prev) => {
            const next = new Map(prev);
            next.set(key, coords);
            return next;
          });
        }
      }
    }

    geocodeAll();
    return () => {
      cancelled = true;
    };
  }, [listings]);

  return listings.map((listing) => {
    if (listing.coordinates) return listing;
    const cached = geocodedMap.get(listing.id);
    if (cached) return { ...listing, coordinates: cached };
    return listing;
  });
}
