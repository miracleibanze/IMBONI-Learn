import { authOptions } from "@/lib/authOptions";
import { canAccessCourse } from "@/lib/courseAccess";
import { connectDB } from "@/lib/db";
import { Assignment } from "@/lib/models/Assignment";
import { Course } from "@/lib/models/Course";
import { Types } from "mongoose";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!["instructor", "admin"].includes(session.user.role || "")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const filter =
      session.user.role === "admin"
        ? {}
        : { "createdBy.id": session.user._id.toString() };
    const assignments = await Assignment.find(filter)
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return NextResponse.json(assignments, { status: 200 });
  } catch (error) {
    console.error("Error fetching assignments:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!["instructor", "admin"].includes(session.user.role || "")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      type,
      courseId,
      codeInstructions,
      deadline,
      questions,
      maxScore,
      gradingCriteria,
    } = body;
    const deadlineDate = new Date(deadline);
    const assignmentMaxScore = maxScore === undefined ? 100 : Number(maxScore);
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 200 ||
      typeof description !== "string" ||
      !description.trim() ||
      description.length > 5000 ||
      !Types.ObjectId.isValid(courseId) ||
      !["quiz", "coding"].includes(type) ||
      !Number.isFinite(deadlineDate.getTime()) ||
      !Number.isFinite(assignmentMaxScore) ||
      assignmentMaxScore <= 0 ||
      assignmentMaxScore > 10000 ||
      (gradingCriteria !== undefined &&
        (typeof gradingCriteria !== "string" ||
          gradingCriteria.length > 10000))
    ) {
      return NextResponse.json(
        { message: "Invalid assignment details" },
        { status: 400 }
      );
    }
    if (
      type === "quiz" &&
      (!Array.isArray(questions) ||
        questions.length === 0 ||
        questions.some(
          (question) =>
            !question ||
            typeof question.question !== "string" ||
            !question.question.trim() ||
            !Array.isArray(question.options) ||
            question.options.length < 2 ||
            question.options.some(
              (option: unknown) =>
                typeof option !== "string" || !option.trim()
            ) ||
            !Number.isInteger(question.correctIndex) ||
            question.correctIndex < 0 ||
            question.correctIndex >= question.options.length
        ))
    ) {
      return NextResponse.json(
        { message: "Invalid quiz questions" },
        { status: 400 }
      );
    }
    if (
      type === "coding" &&
      (typeof codeInstructions !== "string" ||
        !codeInstructions.trim() ||
        codeInstructions.length > 10000)
    ) {
      return NextResponse.json(
        { message: "Coding instructions are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const course = await Course.findById(courseId).select("title instructor students");
    if (!course) {
      return NextResponse.json({ message: "Course not found" }, { status: 404 });
    }
    if (
      !canAccessCourse(
        course,
        session.user._id.toString(),
        session.user.role
      ) &&
      session.user.role !== "admin"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description.trim(),
      type,
      courseId,
      courseTitle: course.title,
      codeInstructions:
        type === "coding" ? codeInstructions.trim() : undefined,
      deadline: deadlineDate,
      maxScore: assignmentMaxScore,
      gradingCriteria:
        typeof gradingCriteria === "string" ? gradingCriteria.trim() : "",
      autoGraded: type === "quiz",
      requiresManualGrading: type === "coding",
      createdBy: {
        id: session.user._id.toString(),
        username: session.user.username,
        name: session.user.name,
        about: session.user.about,
        picture: session.user.picture,
        role: session.user.role,
      },
      questions: type === "quiz" ? questions : [],
    });

    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    console.error("Error creating assignment:", error);
    return NextResponse.json(
      { message: "Failed to create assignment" },
      { status: 500 }
    );
  }
}
