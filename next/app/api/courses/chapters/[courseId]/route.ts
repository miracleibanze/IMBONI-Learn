import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Course } from "@/lib/models/Course";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  await connectDB();

  const { courseId } = await params;
  console.log("fetching chapters for course:", courseId);

  try {
    const result = await Course.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(courseId) } },
      {
        $project: {
          chapters: {
            $map: {
              input: "$chapters",
              as: "chapter",
              in: {
                order: "$$chapter.order",
                title: "$$chapter.title",
              },
            },
          },
        },
      },
    ]);

    if (!result.length || !result[0].chapters) {
      return NextResponse.json(
        { success: false, message: "Course or chapters not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(result[0].chapters, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Server error", error },
      { status: 500 }
    );
  }
}
