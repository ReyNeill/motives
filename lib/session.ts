import { cookies } from "next/headers";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { users } from "@/db/schema";

export const PROFILE_COOKIE = "claimsorted_profile";

export async function getSessionUser() {
  const jar = await cookies();
  const id = jar.get(PROFILE_COOKIE)?.value;
  if (!id) {
    return undefined;
  }

  const rows = await getDb().select().from(users).where(eq(users.id, id)).limit(1);

  const user = rows[0];
  if (!user) {
    jar.delete(PROFILE_COOKIE);
    return undefined;
  }

  return user;
}
