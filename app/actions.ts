"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "@/db";
import { users, viewingRequests } from "@/db/schema";

import { fetchListingById } from "@/lib/listings";
import { PROFILE_COOKIE, getSessionUser } from "@/lib/session";
import { commitDraft, draftLandlordSms } from "@/lib/sms";

const registerSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  phone: z
    .string()
    .trim()
    .regex(
      /^\+[1-9]\d{7,14}$/,
      "Use E.164 format (for example +447700900100)",
    ),
});

export type RegisterProfileFailure = {
  ok: false;
  message: string;
};

export async function registerProfileAction(
  input: unknown,
): Promise<RegisterProfileFailure | void> {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    const issue = parsed.error.issues.at(0);
    return {
      ok: false,
      message: issue?.message ?? "Please check the form and try again.",
    };
  }

  const { displayName, phone } = parsed.data;
  const db = getDb();

  const existingRows = await db
    .select()
    .from(users)
    .where(eq(users.phone, phone))
    .limit(1);

  let userId = existingRows[0]?.id;
  const nextId = randomUUID();

  if (userId) {
    await db
      .update(users)
      .set({ displayName })
      .where(eq(users.id, userId));
  } else {
    userId = nextId;
    await db.insert(users).values({
      id: userId,
      displayName,
      phone,
    });
  }

  const jar = await cookies();

  jar.set(PROFILE_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  });

  redirect("/dashboard");
}

const viewingSchema = z.object({
  listingId: z.string().min(1),
  body: z.string().trim().min(8).max(1000),
});

export type SubmitViewingOutcome =
  | { ok: true }
  | { ok: false; message: string };

export async function submitViewingRequest(
  input: unknown,
): Promise<SubmitViewingOutcome> {
  const parsed = viewingSchema.safeParse(input);

  if (!parsed.success) {
    const issue = parsed.error.issues.at(0);
    return { ok: false, message: issue?.message ?? "Invalid request" };
  }

  const user = await getSessionUser();

  if (!user) {
    return { ok: false, message: "You need to finish onboarding first." };
  }

  const listing = await fetchListingById(parsed.data.listingId);

  if (!listing) {
    return { ok: false, message: "That listing could not be loaded." };
  }

  let draftId: string;

  try {
    const draft = await draftLandlordSms({
      to: listing.landlord_phone,
      body: parsed.data.body,
    });
    draftId = draft.draftId;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to prepare the SMS.";
    return { ok: false, message };
  }

  const requestId = randomUUID();

  try {
    await getDb().insert(viewingRequests).values({
      id: requestId,
      userId: user.id,
      listingId: listing.id,
      listingSummary: `${listing.address} – £${listing.price_per_month.toLocaleString(
        "en-GB",
      )}/mo`,
      landlordName: listing.landlord_name,
      landlordPhone: listing.landlord_phone,
      messageBody: parsed.data.body,
      smsDraftId: draftId,
      smsStatus: "draft",
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to save the viewing request.";
    return { ok: false, message };
  }

  try {
    await commitDraft(draftId);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to send the SMS.";

    await getDb()
      .update(viewingRequests)
      .set({
        smsStatus: "failed",
        updatedAt: sql`(unixepoch())`,
      })
      .where(eq(viewingRequests.id, requestId));

    return { ok: false, message };
  }

  await getDb()
    .update(viewingRequests)
    .set({
      smsStatus: "sent",
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(viewingRequests.id, requestId));

  revalidatePath("/dashboard");

  return { ok: true };
}

export async function loadRecentRequests() {
  const user = await getSessionUser();

  if (!user) {
    return [];
  }

  const rows = await getDb()
    .select({
      id: viewingRequests.id,
      listingSummary: viewingRequests.listingSummary,
      landlordName: viewingRequests.landlordName,
      smsStatus: viewingRequests.smsStatus,
      createdAt: viewingRequests.createdAt,
    })
    .from(viewingRequests)
    .where(eq(viewingRequests.userId, user.id))
    .orderBy(desc(viewingRequests.createdAt))
    .limit(10);

  return rows;
}
