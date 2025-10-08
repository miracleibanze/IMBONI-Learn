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
  const url = new URL(req.url);
  const totalParam = url.searchParams.get("total");
  const totalModules = totalParam !== null ? Number(totalParam) : undefined;
  const hasTotal = totalModules !== undefined && Number.isFinite(totalModules);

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

    // See if a progress entry for this course already exists
    const existing = await User.findOne(
      { _id: userId, "progress.courseId": course._id },
      { "progress.$": 1 }
    );

    // If progress exists — update it
    if (existing && existing.progress && existing.progress.length) {
      const prog = existing.progress[0];
      const chapterKey = String(chapterOrder);
      const alreadyDone = (prog.completedModulesIds || [])
        .map(String)
        .includes(chapterKey);

      // Build update ops dynamically
      const updateOps: any = {
        $addToSet: { "progress.$.completedModulesIds": chapterOrder },
        $set: { "progress.$.lastAccessedModule": chapterOrder },
      };

      // Only increment if the chapter wasn't already completed
      if (!alreadyDone) updateOps.$inc = { "progress.$.completedModules": 1 };

      // Add totalModules to the $set only if provided
      if (hasTotal) updateOps.$set["progress.$.totalModules"] = totalModules;

      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, "progress.courseId": course._id },
        updateOps,
        { new: true }
      );

      const courseProgress = updatedUser?.progress.find(
        (p: any) => p.courseId.toString() === course._id.toString()
      );

      return NextResponse.json(courseProgress, { status: 200 });
    }

    // If no progress entry exists — push a new one (include totalModules only if present)
    const pushItem: any = {
      courseId: course._id,
      completedModulesIds: [chapterOrder],
      completedModules: 1,
      lastAccessedModule: chapterOrder,
    };
    if (hasTotal) pushItem.totalModules = totalModules;

    const fallbackUser = await User.findByIdAndUpdate(
      userId,
      { $push: { progress: pushItem } },
      { new: true }
    );

    return NextResponse.json(fallbackUser, { status: 200 });
  } catch (err: any) {
    console.error("Error updating chapter progress:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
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

    const updatedUser = await User.findOneAndUpdate(
      { _id: userId, "progress.courseId": course._id },
      {
        $pull: { "progress.$.completedModulesIds": chapterOrder },
        $inc: { "progress.$.completedModules": -1 },
        $set: { "progress.$.lastAccessedModule": chapterOrder },
      },
      { new: true }
    );

    if (!updatedUser)
      return NextResponse.json(
        { error: "Progress not found" },
        { status: 404 }
      );

    const courseProgress = updatedUser.progress.find(
      (p: any) => p.courseId.toString() === course._id.toString()
    );

    return NextResponse.json(courseProgress, { status: 200 });
  } catch (err: any) {
    console.error("Error unmarking chapter:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
