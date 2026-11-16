// /api/courses/[courseId]/[chapterOrder]/route.ts

import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/lib/models/User";
import { Course } from "@/lib/models/Course";
import { getServerSession } from "next-auth";

import { connectDB } from "@/lib/db";
import { authOptions } from "@/lib/authOptions";
import { canAccessCourse } from "@/lib/courseAccess";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string; chapterOrder: string }> }
) {
  try {
    await connectDB();

    const { courseId, chapterOrder } = await params;
    const order = Number(chapterOrder);
    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !Number.isInteger(order) ||
      order < 1
    ) {
      return NextResponse.json({ message: "Invalid course or chapter" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    const chapter = course.chapters.find(
      (ch: any) => ch.order === order
    );

    if (!chapter) {
      return NextResponse.json(
        { success: false, message: "Chapter not found" },
        { status: 404 }
      );
    }

    const safeChapter = chapter.toObject();
    const content = Array.isArray(safeChapter.content)
      ? safeChapter.content
      : typeof safeChapter.content === "string"
        ? [
            {
              type: "text",
              description: safeChapter.description,
              data: safeChapter.content,
            },
          ]
        : [];
    safeChapter.content = content.map((item: any) =>
      item.type === "quiz" ? { ...item, answer: undefined } : item
    );

    return NextResponse.json(safeChapter, { status: 200 });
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
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    if (!session?.user?._id)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { courseId, chapterOrder } = await params;
    const order = Number(chapterOrder);
    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !Number.isInteger(order) ||
      order < 1
    ) {
      return NextResponse.json({ error: "Invalid course or chapter" }, { status: 400 });
    }

    const course = await Course.findById(courseId).select(
      "title chapters instructor students"
    );
    if (!course)
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    if (!canAccessCourse(course, session.user._id, session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!course.chapters.some((chapter: any) => chapter.order === order)) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    const userId = session.user._id;
    const chapterKey = String(order);
    const user = await User.findById(userId).select("progress").exec();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existingProgress = user.progress.find(
      (progress: any) => progress.courseId.toString() === course._id.toString()
    );

    if (existingProgress) {
      const alreadyDone = (existingProgress.completedModulesIds || [])
        .map(String)
        .includes(chapterKey);
      const update: Record<string, unknown> = {
        $addToSet: { "progress.$.completedModulesIds": chapterKey },
        $set: {
          "progress.$.courseName": course.title,
          "progress.$.totalModules": course.chapters.length,
          "progress.$.lastAccessedModule": order,
          "progress.$.lastAccessed": new Date(),
        },
      };

      if (!alreadyDone) {
        update.$inc = { "progress.$.completedModules": 1 };
      }

      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, "progress.courseId": course._id },
        update,
        { new: true }
      );
      const courseProgress = updatedUser?.progress.find(
        (p: any) => p.courseId.toString() === course._id.toString()
      );

      return courseProgress
        ? NextResponse.json(courseProgress, { status: 200 })
        : NextResponse.json({ error: "Progress update failed" }, { status: 500 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          progress: {
            courseId: course._id,
            courseName: course.title,
            completedModulesIds: [chapterKey],
            completedModules: 1,
            totalModules: course.chapters.length,
            lastAccessedModule: order,
            lastAccessed: new Date(),
          },
        },
      },
      { new: true, runValidators: true }
    );

    const courseProgress = updatedUser?.progress.find(
      (progress: any) => progress.courseId.toString() === course._id.toString()
    );
    return courseProgress
      ? NextResponse.json(courseProgress, { status: 200 })
      : NextResponse.json({ error: "Progress update failed" }, { status: 500 });
  } catch (err) {
    console.error("Error updating chapter progress:", err);
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string; chapterOrder: string }> }
) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId, chapterOrder } = await params;
    const order = Number(chapterOrder);
    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !Number.isInteger(order) ||
      order < 1
    ) {
      return NextResponse.json({ error: "Invalid course or chapter" }, { status: 400 });
    }

    const course = await Course.findById(courseId).select(
      "chapters instructor students"
    );
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    if (!canAccessCourse(course, session.user._id, session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!course.chapters.some((chapter: any) => chapter.order === order)) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    const chapterKey = String(order);
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: session.user._id,
        progress: {
          $elemMatch: {
            courseId: course._id,
            completedModulesIds: chapterKey,
          },
        },
      },
      {
        $pull: { "progress.$.completedModulesIds": chapterKey },
        $inc: { "progress.$.completedModules": -1 },
        $set: {
          "progress.$.lastAccessedModule": order,
          "progress.$.lastAccessed": new Date(),
        },
      },
      { new: true }
    );

    const user =
      updatedUser ||
      (await User.findById(session.user._id).select("progress").exec());
    const courseProgress = user?.progress.find(
      (progress: any) => progress.courseId.toString() === course._id.toString()
    );
    if (!courseProgress) {
      return NextResponse.json({ error: "Progress not found" }, { status: 404 });
    }

    return NextResponse.json(courseProgress, { status: 200 });
  } catch (err) {
    console.error("Error unmarking chapter:", err);
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}
