import { NextResponse } from "next/server";
import {
  DuplicateLeaderError,
  LeaderValidationError,
  createLeader,
  getLeaders,
} from "@/lib/leaderStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const leaders = await getLeaders();
    return NextResponse.json({ success: true, data: leaders });
  } catch (error) {
    console.error("GET /api/leaders failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch leaders" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const leader = await createLeader(body);
    return NextResponse.json({ success: true, data: leader }, { status: 201 });
  } catch (error: any) {
    if (error?.code === 11000 || error instanceof DuplicateLeaderError) {
      return NextResponse.json(
        { success: false, error: "A leader with this name already exists." },
        { status: 400 }
      );
    }

    if (error instanceof LeaderValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    console.error("POST /api/leaders failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to add leader" },
      { status: 500 }
    );
  }
}
