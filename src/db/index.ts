import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";

const globalForDb = globalThis as typeof globalThis & {
  __sqliteClient?: ReturnType<typeof createClient>;
};

const dbUrl = process.env.DATABASE_URL || "file:app_db.sqlite";

export const client =
  globalForDb.__sqliteClient ??
  createClient({
    url: dbUrl,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__sqliteClient = client;
}

export const db = drizzle(client);
