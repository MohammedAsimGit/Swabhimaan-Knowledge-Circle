import { NextResponse } from "next/server";
import dbConnect, { hasMongoUri } from "@/lib/mongodb";

// Never cache this route: a cron job must reach the database every time.
export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasMongoUri) {
    return NextResponse.json({ success: true, database: "json-fallback" });
  }

  try {
    const mongoose = await dbConnect();
    const db = mongoose.connection.db;
    if (!db) throw new Error("No database handle");
    await db.admin().ping();
    return NextResponse.json({ success: true, database: "connected" });
  } catch (error) {
    console.error("GET /api/health failed", error);
    return NextResponse.json(
      { success: false, error: "Database ping failed" },
      { status: 500 }
    );
  }
}
