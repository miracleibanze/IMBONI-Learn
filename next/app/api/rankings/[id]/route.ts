import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    if (!id)
      return NextResponse.json({ error: "Invalid user id" }, { status: 400 });

    const user = await User.findById(id)
      .select("-password -notifications")
      .exec();
    if (!user)
      return NextResponse.json({ error: "User not found" }, { status: 404 });

    user.progress = (user.progress || []).map((p: any) => ({
      ...p,
      completionPercent:
        p.totalModules && p.totalModules > 0
          ? Math.round((p.completedModules / p.totalModules) * 10000) / 100
          : 0,
    }));

    const avgQuiz =
      user.quizzes && user.quizzes.length
        ? Math.round(
            (user.quizzes.reduce((s: any, q: any) => {
              const denom =
                q.totalQuestions && q.totalQuestions > 0 ? q.totalQuestions : 1;
              return s + (q.score / denom) * 100;
            }, 0) /
              user.quizzes.length) *
              100
          ) / 100
        : 0;

    user._computed = {
      avgQuiz,
      totalQuizzes: user.quizzes ? user.quizzes.length : 0,
    };
    return NextResponse.json({ user });
  } catch (err: any) {
    console.error("Ranking user detail error:", err);
    return NextResponse.json(
      { error: "Failed to load user detail" },
      { status: 500 }
    );
  }
}
