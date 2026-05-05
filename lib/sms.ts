import { z } from "zod";

import { env, requireSmsApiKey } from "@/lib/env";

const draftResponseSchema = z.object({
  draft_id: z.number().optional(),
  id: z.number().optional(),
  status: z.string().optional(),
  body: z.string().optional(),
  created_at: z.string().optional(),
});

function smsHeaders() {
  return {
    "Content-Type": "application/json",
    "X-API-Key": requireSmsApiKey(),
  } as const;
}

function smsBase() {
  return env().CLAIMSORTED_BASE_URL.replace(/\/$/, "");
}

export async function draftLandlordSms(input: {
  to: string;
  body: string;
}): Promise<{ draftId: string }> {
  const response = await fetch(`${smsBase()}/api/messages/draft`, {
    method: "POST",
    headers: smsHeaders(),
    body: JSON.stringify({ to: input.to, body: input.body }),
  });

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : response.statusText;
    throw new Error(`Draft SMS failed: ${detail}`);
  }

  const parsed = draftResponseSchema.parse(json);
  const rawId = parsed.draft_id ?? parsed.id;
  if (rawId === undefined) {
    throw new Error("Draft SMS response missing id");
  }

  return { draftId: String(rawId) };
}

export async function commitDraft(draftId: string): Promise<void> {
  const response = await fetch(
    `${smsBase()}/api/messages/${encodeURIComponent(draftId)}/commit`,
    {
      method: "POST",
      headers: smsHeaders(),
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Commit SMS failed (${response.status}): ${text.slice(0, 200)}`,
    );
  }
}

const inboxSchema = z.array(z.record(z.string(), z.unknown()));

export async function fetchInbox(): Promise<Record<string, unknown>[]> {
  const response = await fetch(`${smsBase()}/api/inbox`, {
    headers: {
      "X-API-Key": requireSmsApiKey(),
    },
    cache: "no-store",
  });

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`Inbox request failed (${response.status})`);
  }

  return inboxSchema.parse(json);
}
