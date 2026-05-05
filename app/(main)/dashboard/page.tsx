import { fetchListings } from "@/lib/listings";

import { loadRecentRequests } from "@/app/actions";
import { ListingCard } from "@/components/listing-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [user, listings, recent] = await Promise.all([
    getSessionUser(),
    fetchListings(),
    loadRecentRequests(),
  ]);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return (
    <div className="space-y-12">
      <header className="space-y-4">
        <p className="text-muted-foreground text-[11px] font-semibold uppercase tracking-[0.3em]">
          London availability
        </p>
        <div className="space-y-3">
          <h1 className="text-foreground text-3xl font-semibold tracking-tight md:text-4xl">
            Apartments you can tour this week
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
            Every card shows the landlord&apos;s direct mobile. When you request a
            viewing we create an SMS draft via the interview API, persist the
            outcome in SQLite, and commit the message so they receive it
            instantly.
          </p>
        </div>
      </header>

      <section aria-label="London apartment listings">
        <div className="grid gap-6 lg:grid-cols-2">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              applicantName={user.displayName}
              applicantPhone={user.phone}
              listing={listing}
            />
          ))}
        </div>
      </section>

      <section aria-label="Recent SMS activity">
        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle>Recent viewing requests</CardTitle>
            <CardDescription>
              Pulls from local SQLite so you can prove the flow offline.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recent.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No SMS drafts yet. Trigger one from a listing card above.
              </p>
            ) : (
              recent.map((request) => (
                <div
                  className="flex flex-col gap-1 border-b pb-3 last:border-none last:pb-0"
                  key={request.id}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">
                      {request.landlordName}
                    </p>
                    <Badge
                      variant={
                        request.smsStatus === "sent" ? "secondary" : "outline"
                      }
                      className="rounded-full text-[10px] uppercase tracking-wide"
                    >
                      {request.smsStatus}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {request.listingSummary}
                  </p>
                  <p className="text-muted-foreground text-[11px] uppercase tracking-wide">
                    {new Date(request.createdAt * 1000).toLocaleString(
                      "en-GB",
                      {
                        dateStyle: "medium",
                        timeStyle: "short",
                      },
                    )}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
