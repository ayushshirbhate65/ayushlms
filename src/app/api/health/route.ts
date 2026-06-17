import { db } from "@/db";
import { users } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.select({ id: users.id }).from(users).limit(1);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: (err as any)?.message || String(err) }, { status: 500 });
  }
}
