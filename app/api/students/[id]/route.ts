import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  DuplicatePhoneError,
  ValidationError,
  deleteStudent,
  updateStudent,
} from "@/lib/store";

// UPDATE A STUDENT (PUT)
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
    const updatedStudent = await updateStudent(params.id, body);

    if (!updatedStudent) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    revalidatePath("/api/students");
    return NextResponse.json({ success: true, data: updatedStudent });
  } catch (error: any) {
    if (error?.code === 11000 || error instanceof DuplicatePhoneError) {
      return NextResponse.json(
        {
          success: false,
          error: "This phone number is already registered to another student!",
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

    console.error("PUT /api/students/[id] failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to update student" },
      { status: 500 }
    );
  }
}

// DELETE A STUDENT (DELETE)
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const deleted = await deleteStudent(params.id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    revalidatePath("/api/students");
    return NextResponse.json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error("DELETE /api/students/[id] failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete student" },
      { status: 500 }
    );
  }
}
