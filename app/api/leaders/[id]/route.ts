import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  DuplicateLeaderError,
  LeaderValidationError,
  deleteLeader,
  updateLeader,
} from "@/lib/leaderStore";

export const dynamic = "force-dynamic";

// UPDATE A LEADER (PUT) — renames their students when the name changes.
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const result = await updateLeader(params.id, body);

    if (!result) {
      return NextResponse.json(
        { success: false, error: "Leader not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.leader,
      studentsUpdated: result.studentsUpdated,
    });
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

    console.error("PUT /api/leaders/[id] failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to update leader" },
      { status: 500 }
    );
  }
}

// DELETE A LEADER (DELETE) — students are kept and reassigned, never deleted.
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const result = await deleteLeader(params.id);

    if (!result) {
      return NextResponse.json(
        { success: false, error: "Leader not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Leader deleted and students unassigned.",
      studentsUnassigned: result.studentsUnassigned,
    });
  } catch (error) {
    console.error("DELETE /api/leaders/[id] failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete leader" },
      { status: 500 }
    );
  }
}
