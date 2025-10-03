// /api/courses/[courseId]/[chapterOrder]/route.ts

import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/lib/models/User";
import { Course } from "@/lib/models/Course";
import { getServerSession } from "next-auth";

import { connectDB } from "@/lib/db";
import { Content } from "@/lib/models/Content";
import { authOptions } from "@/lib/authOptions";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string; chapterOrder: string }> }
) {
  try {
    await connectDB();

    const { courseId, chapterOrder } = await params;

    // Find the course and filter only the chapter with that order
    const course = await Course.findById(courseId).select("chapters").exec();

    if (!course) {
      return NextResponse.json(
        { success: false, message: "Course not found or has no chapters" },
        { status: 404 }
      );
    }

    // Find the specific chapter by order
    const chapter = course.chapters.find(
      (ch: any) => ch.order === parseInt(chapterOrder)
    );

    if (!chapter) {
      return NextResponse.json(
        { success: false, message: "Chapter not found" },
        { status: 404 }
      );
    }

    // ✅ Return only this chapter
    return NextResponse.json(chapter, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching chapter:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,

  { params }: { params: Promise<{ courseId: string; chapterOrder: string }> }
) {
  await connectDB();
  const { courseId, chapterOrder } = await params;

  try {
    const session = await getServerSession(authOptions);
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user?._id;
    if (!userId)
      return NextResponse.json({ error: "User not found" }, { status: 404 });

    const course = await Course.findById(courseId);
    if (!course)
      return NextResponse.json({ error: "Course not found" }, { status: 404 });

    // Atomically add chapterOrder to completedModulesIds and increment completedModules
    const updatedUser = await User.findOneAndUpdate(
      { _id: userId, "progress.courseId": course._id },
      {
        $addToSet: { "progress.$.completedModulesIds": chapterOrder },
        $inc: { "progress.$.completedModules": 1 },
        $set: { "progress.$.lastAccessedModule": chapterOrder },
      },
      { new: true }
    );

    // If not found, manually push a new progress entry
    if (!updatedUser) {
      const fallbackUser = await User.findByIdAndUpdate(
        userId,
        {
          $push: {
            progress: {
              courseId: course._id,
              completedModulesIds: [chapterOrder],
              completedModules: 1,
              lastAccessedModule: chapterOrder,
            },
          },
        },
        { new: true }
      );
      return NextResponse.json(fallbackUser, { status: 200 });
    }

    const courseProgress = updatedUser.progress.find(
      (p: any) => p.courseId.toString() === course._id.toString()
    );

    console.log(courseProgress);
    return NextResponse.json(courseProgress, { status: 200 });
  } catch (err: any) {
    console.error("Error updating chapter progress:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
