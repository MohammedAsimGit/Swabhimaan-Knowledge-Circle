import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { saveAttendance, type AttendanceUpdate } from "@/lib/store";

// The session check reads cookies, so this route is dynamic.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    if (!Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Expected an array of students." },
        { status: 400 }
      );
    }

    const updates: AttendanceUpdate[] = body
      .filter((entry: any) => entry && entry._id)
      .map((entry: any) => ({
        _id: String(entry._id),
        isPresent: Boolean(entry.isPresent),
        referrals: Array.isArray(entry.referrals)
          ? entry.referrals.map((referral: any) => ({
              name: referral?.name ? String(referral.name) : undefined,
              isPresent: Boolean(referral?.isPresent),
            }))
          : [],
      }));

    const updated = await saveAttendance(updates);
    // The Students page and the Dashboard both read the student list.
    revalidatePath("/api/students");

    return NextResponse.json({ success: true, updated });
  } catch (error) {
    console.error("POST /api/attendance failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to save attendance" },
      { status: 500 }
    );
  }
}
