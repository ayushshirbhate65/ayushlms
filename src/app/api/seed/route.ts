import { seedDatabase } from "@/db/seed";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await seedDatabase();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Seed Error:", error);
    return NextResponse.json({ status: "error", message: error?.message || String(error) }, { status: 500 });
  }
}
