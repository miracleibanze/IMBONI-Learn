import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Course } from "@/lib/models/Course";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { canAccessCourse } from "@/lib/courseAccess";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  await connectDB();

  const { courseId } = await params;
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return NextResponse.json({ message: "Invalid course ID" }, { status: 400 });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?._id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const course = await Course.findById(courseId)
      .select("chapters instructor students")
      .exec();
    if (!course) {
      return NextResponse.json(
        { success: false, message: "Course not found" },
        { status: 404 }
      );
    }
    if (!canAccessCourse(course, session.user._id, session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      course.chapters.map((chapter: any) => ({
        order: chapter.order,
        title: chapter.title,
      })),
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Server error", error },
      { status: 500 }
    );
  }
}
