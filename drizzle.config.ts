import path from "node:path";

import type { Config } from "drizzle-kit";

const file = process.env.SQLITE_FILE?.trim() || "app.db";
const abs = path.isAbsolute(file)
  ? file
  : path.join(process.cwd(), "data", file.replace(/^\.\//, ""));

export default {
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: `file:${abs}`,
  },
  strict: true,
} satisfies Config;
