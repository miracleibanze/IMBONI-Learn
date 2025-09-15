import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Course } from "@/lib/models/Course";

// Define the expected params structure
interface RouteParams {
  params: {
    courseId: string;
  };
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  await connectDB();

  const { courseId } = params;
  try {
    await connectDB();

    // Find the course and select only chapters (no content population)
    const course = await Course.findById(courseId).select("chapters").exec();

    if (!course || !course.chapters) {
      return NextResponse.json(
        { success: false, message: "Course or chapters not found" },
        { status: 404 }
      );
    }

    // console.log("found contents", course);

    return NextResponse.json({ chapters: course.chapters });
  } catch (error) {
    // console.log("❌ Error fetching chapters:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
