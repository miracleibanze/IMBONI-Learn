// app/api/user/progress/quiz/route.ts
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/lib/models/User";
import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(session.user._id)
      .select("progress")
      .exec();

    const body = await req.json();
    const { courseId, moduleId, score } = body;

    const result = await User.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(session.user._id),
        "progress.courseId": new mongoose.Types.ObjectId(courseId as string),
      },
      {
        $addToSet: {
          "progress.$.completedModuleQuizzes": { moduleId, score },
        },
      },
      { new: true }
    );

    if (!result) {
      return NextResponse.json(
        { error: "User or course progress not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Quiz progress added", result });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Server error", details: err.message },
      { status: 500 }
    );
  }
}
