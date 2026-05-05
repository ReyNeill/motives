import Image from "next/image";

import { MapPinIcon } from "lucide-react";

import type { Listing } from "@/lib/listings";

import { RequestViewingTrigger } from "@/components/request-viewing-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

type Props = {
  listing: Listing;
  applicantName: string;
  applicantPhone: string;
};

export function ListingCard({
  listing,
  applicantName,
  applicantPhone,
}: Props) {
  const primaryPhoto =
    listing.photo_urls[0] ?? "https://placehold.co/800x560?text=Listing";

  return (
    <Card className="border-border shadow-none transition hover:border-foreground/20">
      <CardHeader className="relative space-y-0 px-4 pt-4">
        <div className="bg-muted mb-4 aspect-video w-full overflow-hidden rounded-lg">
          <Image
            alt={`Photo for ${listing.address}`}
            className="h-full w-full object-cover"
            height={630}
            src={primaryPhoto}
            width={840}
            unoptimized
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full" variant="secondary">
            {listing.id}
          </Badge>
          <span className="text-muted-foreground flex items-center gap-1 text-xs">
            <MapPinIcon className="size-3" />
            {listing.address}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 px-4 pb-2">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-muted-foreground text-xs uppercase tracking-wide">
              Monthly rent
            </p>
            <p className="text-lg font-semibold tabular-nums">
              £{listing.price_per_month.toLocaleString("en-GB")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs uppercase tracking-wide">
              Landlord
            </p>
            <p className="text-sm font-medium">{listing.landlord_name}</p>
            <p className="text-muted-foreground text-xs tracking-tight">
              {listing.landlord_phone}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="px-4 pb-4">
        <RequestViewingTrigger
          applicantName={applicantName}
          applicantPhone={applicantPhone}
          listing={listing}
        />
      </CardFooter>
    </Card>
  );
}
