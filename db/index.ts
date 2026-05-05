import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "@/db/schema";

const sqliteFileSetting = process.env.SQLITE_FILE?.trim() ?? "app.db";

function resolveDatabasePath(raw: string): string {
  const clean = raw.replace(/^\.\//, "");
  const relativeOrAbsolute = path.isAbsolute(clean)
    ? clean
    : path.join(process.cwd(), "data", clean);
  return path.resolve(relativeOrAbsolute);
}

const dbPathResolved = resolveDatabasePath(sqliteFileSetting);

let sqliteInstance: Database.Database | undefined;
let drizzleInstance: ReturnType<typeof drizzle<typeof schema>> | undefined;

export function ensureSchema(sqlite: Database.Database) {
  sqlite.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS viewing_requests (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id TEXT NOT NULL,
  listing_summary TEXT NOT NULL,
  landlord_name TEXT NOT NULL,
  landlord_phone TEXT NOT NULL,
  message_body TEXT NOT NULL,
  sms_draft_id TEXT,
  sms_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (sms_status IN ('draft', 'sent', 'failed')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS viewing_requests_user_id_idx
ON viewing_requests (user_id);
`);
}

export function getDb() {
  fs.mkdirSync(path.dirname(dbPathResolved), { recursive: true });

  if (!sqliteInstance) {
    sqliteInstance = new Database(dbPathResolved);
    sqliteInstance.pragma("journal_mode = WAL");
    sqliteInstance.pragma("foreign_keys = ON");
    ensureSchema(sqliteInstance);
    drizzleInstance = drizzle(sqliteInstance, { schema });
  }

  return drizzleInstance!;
}
