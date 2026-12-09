import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  DuplicatePhoneError,
  ValidationError,
  createStudent,
  getStudents,
} from "@/lib/store";

// Cache the list for 10 seconds. The first request in that window hits
// MongoDB; the rest are served from the route cache.
export const revalidate = 10;

export async function GET() {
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
