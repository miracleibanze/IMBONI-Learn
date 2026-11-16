// app/api/user/progress/quiz/route.ts
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/lib/models/User";
import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { Course } from "@/lib/models/Course";
import { canAccessCourse } from "@/lib/courseAccess";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { courseId, moduleId, selectedOption } = body;
    const order = Number(moduleId);
    const answerIndex = Number(selectedOption);
    if (
      typeof courseId !== "string" ||
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !Number.isInteger(order) ||
      order < 1 ||
      !Number.isInteger(answerIndex) ||
      answerIndex < 0
    ) {
      return NextResponse.json(
        { error: "Invalid quiz submission" },
        { status: 400 }
      );
    }

    const course = await Course.findById(courseId).select(
      "title chapters instructor students"
    );
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    if (!canAccessCourse(course, session.user._id, session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const chapter = course.chapters.find(
      (item: any) => item.order === order
    );
    const quiz = chapter?.content?.find((item: any) => item.type === "quiz");
    if (!quiz || !Array.isArray(quiz.options) || !Number.isInteger(quiz.answer)) {
      return NextResponse.json(
        { error: "Quiz not found or is not configured" },
        { status: 404 }
      );
    }
    if (answerIndex >= quiz.options.length) {
      return NextResponse.json(
        { error: "Selected answer is not valid" },
        { status: 400 }
      );
    }

    const user = await User.findById(session.user._id).select("progress").exec();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const score = answerIndex === quiz.answer ? 1 : 0;
    let progress = user.progress.find(
      (item: any) => item.courseId.toString() === course._id.toString()
    );
    if (!progress) {
      user.progress.push({
        courseId: course._id,
        courseName: course.title,
        completedModules: 0,
        completedModulesIds: [],
        totalModules: course.chapters.length,
        lastAccessedModule: order,
        completedModuleQuizzes: [{ moduleId: String(order), score }],
        lastAccessed: new Date(),
      });
    } else {
      progress.totalModules = course.chapters.length;
      progress.lastAccessedModule = order;
      progress.lastAccessed = new Date();
      const savedQuiz = progress.completedModuleQuizzes?.find(
        (item: any) => item.moduleId === String(order)
      );
      if (savedQuiz) {
        savedQuiz.score = score;
      } else {
        progress.completedModuleQuizzes?.push({
          moduleId: String(order),
          score,
        });
      }
    }

    await user.save();
    return NextResponse.json({ score, correct: score === 1 }, { status: 200 });
  } catch (err) {
    console.error("Quiz submission error:", err);
    return NextResponse.json(
      { error: "Failed to save quiz result" },
      { status: 500 }
    );
  }
}
