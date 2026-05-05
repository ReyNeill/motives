"use client";

import { useTransition } from "react";

import { toast } from "sonner";

import { registerProfileAction } from "@/app/actions";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = Readonly<{
  defaultDisplayName?: string;
  defaultPhone?: string;
}>;

export function SetupForm({ defaultDisplayName, defaultPhone }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const payload = {
      displayName: String(formData.get("displayName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
    };

    startTransition(async () => {
      const outcome = await registerProfileAction(payload);
      if (outcome?.ok === false) {
        toast.error(outcome.message);
      }
    });
  }

  return (
    <Card className="border-border mx-auto mt-14 w-full max-w-lg border-dashed shadow-none md:mx-0">
      <CardHeader className="space-y-3">
        <p className="text-muted-foreground text-[11px] font-semibold uppercase tracking-[0.3em]">
          Setup
        </p>
        <div className="space-y-1">
          <h1 className="text-foreground text-xl font-semibold tracking-tight">
            Tell landlords how to reach you
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Save your viewing number in E.164 format. SMS replies from
            landlords will appear in your inbox dashboard.
          </p>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs uppercase tracking-wide">
              Preferred name
            </Label>
            <Input
              autoComplete="name"
              defaultValue={defaultDisplayName}
              disabled={isPending}
              name="displayName"
              placeholder="Alex Morgan"
              required
              type="text"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs uppercase tracking-wide">
              SMS contact number (E.164)
            </Label>
            <Input
              autoComplete="tel"
              defaultValue={defaultPhone}
              disabled={isPending}
              inputMode="tel"
              name="phone"
              placeholder="+447700900105"
              required
              type="tel"
              pattern="^\+[1-9]\d{7,14}$"
            />
            <p className="text-muted-foreground text-xs">
              Include the country prefix, example +447700900105.
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          <p className="text-muted-foreground text-xs md:max-w-sm">
            We store this locally in SQLite until you migrate to Postgres for
            production.
          </p>
          <Button className="w-full sm:w-auto" disabled={isPending}>
            Continue to listings
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
