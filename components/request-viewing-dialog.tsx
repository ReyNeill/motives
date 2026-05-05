"use client";

import { useMemo, useState, useTransition } from "react";

import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import type { Listing } from "@/lib/listings";

import { submitViewingRequest } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  listing: Listing;
  applicantName: string;
  applicantPhone: string;
};

export function RequestViewingTrigger({
  listing,
  applicantName,
  applicantPhone,
}: Props) {
  const defaultBody = useMemo(
    () => buildDraftMessage(applicantName, applicantPhone, listing),
    [applicantName, applicantPhone, listing],
  );

  const [open, setOpen] = useState(false);
  const [body, setBody] = useState(defaultBody);
  const [isPending, startTransition] = useTransition();

  return (
    <Dialog
      onOpenChange={(next) => {
        setOpen(next);
        if (next)
          setBody(buildDraftMessage(applicantName, applicantPhone, listing));
      }}
      open={open}
    >
      <DialogTrigger
        nativeButton={false}
        render={
          <Button className="w-full" variant="outline" size="sm">
            Request viewing via SMS
          </Button>
        }
      />

      <DialogContent className="max-w-lg gap-6">
        <DialogHeader className="text-left">
          <DialogTitle>Request viewing</DialogTitle>
          <DialogDescription>
            We will send this SMS to{" "}
            <span className="text-foreground font-medium">
              {listing.landlord_name}
            </span>
            {" at "}
            <span className="text-foreground">{listing.landlord_phone}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground text-xs uppercase tracking-wide">
            SMS body
          </Label>
          <Textarea
            className="min-h-44 font-mono text-sm leading-relaxed"
            spellCheck={false}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </div>

        <DialogFooter className="gap-3 sm:flex-row sm:justify-end">
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button
            disabled={isPending}
            type="button"
            variant="secondary"
            onClick={() =>
              startTransition(async () => {
                const outcome = await submitViewingRequest({
                  listingId: listing.id,
                  body,
                });

                if (!outcome.ok) {
                  toast.error(outcome.message);
                  return;
                }

                toast.success("SMS sent to the landlord");
                setOpen(false);
              })
            }
          >
            {isPending ? (
              <>
                <Loader2Icon className="animate-spin" />
                Sending
              </>
            ) : (
              "Draft and send SMS"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function buildDraftMessage(
  applicantName: string,
  applicantPhone: string,
  listing: Listing,
) {
  return [
    `Hello ${listing.landlord_name},`,
    "",
    `${applicantName} here (${applicantPhone}). I spotted your listing for ${listing.address} and I'd love to book a viewing. Could you please share a few viewing slots that work over the coming week?`,
    "",
    "Thanks,",
    applicantName,
  ].join("\n");
}
