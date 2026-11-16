import { authOptions } from "@/lib/authOptions";
import { canManageAssignment, canSubmitAssignment } from "@/lib/assignmentAccess";
import { connectDB } from "@/lib/db";
import { Answer } from "@/lib/models/Answers";
import { Assignment } from "@/lib/models/Assignment";
import User from "@/lib/models/User";
import { Types } from "mongoose";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    const { type, assignmentId, answers, codeAnswer } = body;
    if (
      !Types.ObjectId.isValid(assignmentId) ||
      !["quiz", "coding"].includes(type)
    ) {
      return NextResponse.json(
        { message: "Invalid assignment submission" },
        { status: 400 }
      );
    }

    await connectDB();
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return NextResponse.json(
        { message: "Assignment not found" },
        { status: 404 }
      );
    }

    const userId = session.user._id.toString();
    if (assignment.type !== type) {
      return NextResponse.json(
        { message: "Submission type does not match the assignment" },
        { status: 400 }
      );
    }
    if (
      assignment.isClosed ||
      new Date(assignment.deadline).getTime() < Date.now()
    ) {
      return NextResponse.json(
        { message: "This assignment is closed" },
        { status: 409 }
      );
    }
    if (
      !(await canSubmitAssignment(
        userId,
        session.user.role || "",
        assignment.courseId
      ))
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (type === "quiz") {
      if (
        !Array.isArray(answers) ||
        answers.length !== assignment.questions.length ||
        answers.some(
          (answer, index) =>
            !Number.isInteger(answer) ||
            answer < 0 ||
            answer >= assignment.questions[index].options.length
        )
      ) {
        return NextResponse.json(
          { message: "Invalid quiz answers" },
          { status: 400 }
        );
      }

      const score = answers.reduce(
        (total: number, answer: number, index: number) =>
          total +
          (answer === assignment.questions[index]?.correctIndex ? 1 : 0),
        0
      );
      await Answer.findOneAndUpdate(
        { userId, assignmentId },
        {
          $set: {
            userId,
            name: session.user.name || "Student",
            assignmentId,
            answers,
            score,
            totalQuestions: assignment.questions.length,
            requiresGrading: false,
          },
          $unset: { codeAnswer: 1 },
        },
        { new: true, upsert: true, runValidators: true }
      );
      await User.findByIdAndUpdate(userId, {
        $pull: { quizzes: { quizId: assignmentId } },
      });
      await User.findByIdAndUpdate(userId, {
        $addToSet: {
          quizzes: {
            quizId: assignmentId,
            quizName: assignment.title,
            score,
            totalQuestions: assignment.questions.length,
            completed: true,
            requiresGrading: false,
          },
        },
      });
    } else {
      if (
        typeof codeAnswer !== "string" ||
        !codeAnswer.trim() ||
        codeAnswer.length > 50000
      ) {
        return NextResponse.json(
          { message: "Invalid code submission" },
          { status: 400 }
        );
      }

      await Answer.findOneAndUpdate(
        { userId, assignmentId },
        {
          $set: {
            userId,
            name: session.user.name || "Student",
            assignmentId,
            codeAnswer,
            score: 0,
            totalQuestions: 1,
            requiresGrading: true,
          },
          $unset: { answers: 1 },
        },
        { new: true, upsert: true, runValidators: true }
      );
      await User.findByIdAndUpdate(userId, {
        $pull: { quizzes: { quizId: assignmentId } },
      });
      await User.findByIdAndUpdate(userId, {
        $addToSet: {
          quizzes: {
            quizId: assignmentId,
            quizName: assignment.title,
            score: 0,
            totalQuestions: 1,
            completed: true,
            requiresGrading: true,
          },
        },
      });
    }

    await Assignment.findByIdAndUpdate(assignmentId, {
      $addToSet: { students: userId },
    });

    return NextResponse.json(
      { message: "Answer submitted successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Answer submission error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    const { marks, assignmentId, studentId, type } = body;
    if (
      !Types.ObjectId.isValid(assignmentId) ||
      !["quiz", "coding"].includes(type)
    ) {
      return NextResponse.json(
        { message: "Invalid grading request" },
        { status: 400 }
      );
    }

    await connectDB();
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }
    if (
      assignment.type !== type ||
      !(await canManageAssignment(
        session.user._id.toString(),
        session.user.role || "",
        assignment
      ))
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (type === "quiz") {
      const submissions = await Answer.find({ assignmentId })
        .select("userId name score")
        .lean()
        .exec();
      const persistedMarks = submissions.map((submission) => ({
        name: submission.name,
        id: submission.userId,
        marks: String(submission.score),
      }));
      await Assignment.findByIdAndUpdate(assignmentId, {
        $set: {
          marks: persistedMarks,
          isClosed: true,
          showMarks: true,
        },
      });
    } else {
      if (!Types.ObjectId.isValid(studentId)) {
        return NextResponse.json(
          { message: "Invalid student ID" },
          { status: 400 }
        );
      }

      const numericMarks = Number(marks);
      if (
        !Number.isFinite(numericMarks) ||
        numericMarks < 0 ||
        numericMarks > assignment.maxScore
      ) {
        return NextResponse.json(
          { message: "Marks are outside the allowed range" },
          { status: 400 }
        );
      }

      const answer = await Answer.findOne({
        assignmentId,
        userId: studentId,
        codeAnswer: { $exists: true },
      });
      if (!answer) {
        return NextResponse.json(
          { error: "Student answer not found" },
          { status: 404 }
        );
      }

      await Answer.findByIdAndUpdate(answer._id, {
        $set: {
          score: numericMarks,
          requiresGrading: false,
          gradedAt: new Date(),
        },
      });
      const user = await User.findOneAndUpdate(
        { _id: studentId, "quizzes.quizId": assignmentId },
        {
          $set: {
            "quizzes.$.score": numericMarks,
            "quizzes.$.requiresGrading": false,
          },
        },
        { new: true }
      );
      if (!user) {
        return NextResponse.json(
          { message: "Student quiz record not found" },
          { status: 404 }
        );
      }

      await Assignment.findByIdAndUpdate(assignmentId, {
        $addToSet: { gradedStudents: studentId },
      });
    }

    return NextResponse.json(
      { message: "Marks updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Assignment grading error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
