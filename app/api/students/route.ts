import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  DuplicatePhoneError,
  ValidationError,
  createStudent,
  getStudents,
} from "@/lib/store";

// The session check reads cookies, so this route is dynamic.
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const students = await getStudents();
    return NextResponse.json({ success: true, data: students });
  } catch (error) {
    console.error("GET /api/students failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}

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
    const newStudent = await createStudent(body);
    // Drop the cached list so the new student shows up at once.
    revalidatePath("/api/students");
    return NextResponse.json({ success: true, data: newStudent }, { status: 201 });
  } catch (error: any) {
    // Catch the MongoDB Duplicate Key Error (code 11000)
    if (error?.code === 11000 || error instanceof DuplicatePhoneError) {
      return NextResponse.json(
        {
          success: false,
          error: "This phone number is already registered by another leader!",
        },
        { status: 400 }
      );
    }

    if (error instanceof ValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    console.error("POST /api/students failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to add student" },
      { status: 500 }
    );
  }
}
