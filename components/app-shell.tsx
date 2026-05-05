import Link from "next/link";

import { Building2, Inbox, Settings2 } from "lucide-react";

import type { users } from "@/db/schema";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AppShell({
  user,
  children,
}: Readonly<{
  user: Pick<typeof users.$inferSelect, "displayName" | "phone">;
  children: React.ReactNode;
}>) {
  return (
    <div className="bg-muted/30 min-h-screen">
      <div className="border-border sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link className="text-sm font-semibold tracking-tight" href="/dashboard">
              Viewings<span className="text-muted-foreground">.app</span>
            </Link>
            <nav className="text-muted-foreground flex items-center gap-1 text-xs font-medium uppercase tracking-[0.2em]">
              <Link
                className={cn(
                  buttonVariants({ variant: "ghost", size: "xs" }),
                  "rounded-full uppercase tracking-[0.15em]",
                )}
                href="/dashboard"
              >
                <Building2 className="size-3.5" />
                Listings
              </Link>
              <Link
                className={cn(
                  buttonVariants({ variant: "ghost", size: "xs" }),
                  "rounded-full uppercase tracking-[0.15em]",
                )}
                href="/inbox"
              >
                <Inbox className="size-3.5" />
                SMS inbox
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden flex-col items-end md:flex">
              <span className="text-[11px] font-medium text-foreground">
                {user.displayName}
              </span>
              <span className="text-muted-foreground text-[11px]">
                {user.phone}
              </span>
            </div>
            <Link
              aria-label="Update profile details"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon-xs" }),
                "border-border border-dashed",
              )}
              href="/setup"
            >
              <Settings2 className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10">
        {children}
      </div>
    </div>
  );
}
