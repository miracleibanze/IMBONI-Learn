import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { Assignment } from "@/lib/models/Assignment";
import { Course } from "@/lib/models/Course";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "student") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const userId = session.user._id;

  // console.log("Fetching pending assignments for user:", userId);

  await connectDB();

  try {
    const user = await User.findById(userId).select("myCourses");

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const enrolledCourses = await Course.find({ students: userId })
      .select("_id")
      .lean()
      .exec();
    const courseIds = Array.from(
      new Set([
        ...(user.myCourses || []).map((courseId: unknown) => String(courseId)),
        ...enrolledCourses.map((course) => String(course._id)),
      ])
    );

    const pendingAssignments = await Assignment.find({
      courseId: { $in: courseIds },
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean()
      .exec();

    return NextResponse.json(
      pendingAssignments.map((assignment) => ({
        ...assignment,
        questions: assignment.showMarks
          ? assignment.questions
          : assignment.questions?.map((question: Record<string, unknown>) => {
              const safeQuestion = { ...question };
              delete safeQuestion.correctIndex;
              return safeQuestion;
            }),
        students: assignment.students?.some(
          (studentId: unknown) => String(studentId) === userId.toString()
        )
          ? [userId.toString()]
          : [],
      }))
    );
  } catch (error) {
    console.error("Error fetching pending assignments:", error);
    return NextResponse.json(
      { message: "Error fetching pending assignments" },
      { status: 500 }
    );
  }
}
