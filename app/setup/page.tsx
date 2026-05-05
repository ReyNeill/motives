import { SetupForm } from "@/components/setup-form";

import { getSessionUser } from "@/lib/session";

export default async function SetupPage() {
  const profile = await getSessionUser();

  return (
    <div className="bg-muted/20 min-h-screen">
      <header className="border-border sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-muted-foreground text-[11px] font-semibold uppercase tracking-[0.3em]">
              Claimsorted MVP
            </p>
            <h1 className="text-foreground text-4xl font-semibold tracking-tight">
              Tenant dashboard
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
              Complete the onboarding form to unlock listing cards, persisted
              viewing requests, and the SMS inbox explorer.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto mb-24 w-full max-w-5xl px-4">
        <SetupForm
          defaultDisplayName={profile?.displayName}
          defaultPhone={profile?.phone}
        />
      </main>
    </div>
  );
}
