import { z } from "zod";

import { env } from "@/lib/env";

const listingSchema = z.object({
  id: z.string(),
  address: z.string(),
  price_per_month: z.number(),
  photo_urls: z.array(z.string()),
  landlord_name: z.string(),
  landlord_phone: z.string(),
});

export type Listing = z.infer<typeof listingSchema>;

export async function fetchListings(): Promise<Listing[]> {
  const base = env().CLAIMSORTED_BASE_URL.replace(/\/$/, "");
  const response = await fetch(`${base}/api/listings`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`Listings request failed (${response.status})`);
  }

  const json: unknown = await response.json();
  return z.array(listingSchema).parse(json);
}

export async function fetchListingById(
  listingId: string,
): Promise<Listing | undefined> {
  const listings = await fetchListings();
  return listings.find((item) => item.id === listingId);
}
