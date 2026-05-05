import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  phone: text("phone").notNull().unique(),
  createdAt:
    integer("created_at")
      .notNull()
      .default(sql`(unixepoch())`),
});

export const viewingRequests = sqliteTable("viewing_requests", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  listingId: text("listing_id").notNull(),
  listingSummary: text("listing_summary").notNull(),
  landlordName: text("landlord_name").notNull(),
  landlordPhone: text("landlord_phone").notNull(),
  messageBody: text("message_body").notNull(),
  smsDraftId: text("sms_draft_id"),
  smsStatus: text("sms_status", { enum: ["draft", "sent", "failed"] })
    .notNull()
    .default("draft"),
  createdAt:
    integer("created_at")
      .notNull()
      .default(sql`(unixepoch())`),
  updatedAt:
    integer("updated_at")
      .notNull()
      .default(sql`(unixepoch())`),
});
