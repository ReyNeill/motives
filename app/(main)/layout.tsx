import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/session";

import { AppShell } from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/setup");
  }

  const profile = {
    displayName: user.displayName,
    phone: user.phone,
  };

  return <AppShell user={profile}>{children}</AppShell>;
}
