import { authOptions } from "@/lib/authOptions";
import { canManageAssignment } from "@/lib/assignmentAccess";
import { connectDB } from "@/lib/db";
import { Answer } from "@/lib/models/Answers";
import { Assignment } from "@/lib/models/Assignment";
import { Types } from "mongoose";
import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";

type RouteContext = { params: Promise<{ assignmentId: string }> };

export async function GET(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { assignmentId } = await params;
    if (!Types.ObjectId.isValid(assignmentId)) {
      return NextResponse.json(
        { error: "Invalid assignment ID" },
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

    const one = new URL(req.url).searchParams.get("one") === "true";
    if (one) {
      const answerQuery = Answer.find({
        assignmentId,
        userId: session.user._id.toString(),
      });
      if (!assignment.showMarks) answerQuery.select("-score");
      const answers = await answerQuery
        .lean()
        .exec();
      return NextResponse.json(answers, { status: 200 });
    }

    if (
      !(await canManageAssignment(
        session.user._id.toString(),
        session.user.role || "",
        assignment
      ))
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const answers = await Answer.find({ assignmentId }).lean().exec();
    return NextResponse.json(answers, { status: 200 });
  } catch (error) {
    console.error("Error fetching assignment submissions:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { assignmentId } = await params;
    if (!Types.ObjectId.isValid(assignmentId)) {
      return NextResponse.json(
        { error: "Invalid assignment ID" },
        { status: 400 }
      );
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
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
      !(await canManageAssignment(
        session.user._id.toString(),
        session.user.role || "",
        assignment
      ))
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updates: { isClosed?: boolean; showMarks?: boolean } = {};
    if (body.deadlineReached === true) updates.isClosed = true;
    if (typeof body.showMarks === "boolean") {
      updates.showMarks = body.showMarks;
    }
    if (!Object.keys(updates).length) {
      return NextResponse.json(
        { error: "No supported assignment changes provided" },
        { status: 400 }
      );
    }

    const updatedAssignment = await Assignment.findByIdAndUpdate(
      assignmentId,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .lean()
      .exec();
    return NextResponse.json(updatedAssignment, { status: 200 });
  } catch (error) {
    console.error("Error updating assignment:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
