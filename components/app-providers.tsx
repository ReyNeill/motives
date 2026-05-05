"use client";

import { Toaster } from "@/components/ui/sonner";

import { ThemeProvider } from "@/components/theme-provider";

export function AppProviders({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeProvider forcedTheme="light" enableSystem={false}>
      {children}
      <Toaster position="top-center" richColors />
    </ThemeProvider>
  );
}
