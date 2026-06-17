import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import { migrate } from "drizzle-orm/libsql/migrator";
import path from "path";

const globalForDb = globalThis as typeof globalThis & {
  __sqliteClient?: ReturnType<typeof createClient>;
};

const dbUrl = process.env.DATABASE_URL || "file:app_db.sqlite";

export const client =
  globalForDb.__sqliteClient ??
  createClient({
    url: dbUrl,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__sqliteClient = client;
}

export const db = drizzle(client);

// Automatically execute migrations on startup if database is empty
if (typeof window === "undefined") {
  const migrationsFolder = path.join(process.cwd(), "drizzle");
  client.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
    .then((res) => {
      if (res.rows && res.rows.length > 0) {
        console.log("⚡ Database schema already exists. Skipping migrations.");
      } else {
        console.log("🌱 Database is empty. Running migrations...");
        migrate(db, { migrationsFolder })
          .then(() => {
            console.log("🚀 Migrations completed successfully!");
          })
          .catch((err) => {
            console.error("❌ Failed to run migrations:", err);
          });
      }
    })
    .catch((err) => {
      console.error("❌ Error checking database schema:", err);
    });
}
