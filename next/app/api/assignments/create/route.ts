// app/api/assignments/route.ts
import { connectDB } from "@lib/db";
import { Assignment } from "@lib/models/Assignment";
import { getServerSession } from "next-auth";
import { authOptions } from "@app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session.user || session.user.role === "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      description,
      type,
      courseId,
      codeInstructions,
      deadline,
      questions,
    } = body;

    if (!title || !type || !courseId || !deadline) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    const teacher = {
      id: session.user._id.toString(),
      username: session.user.username,
      name: session.user.name,
      about: session.user.about,
      picture: session.user.picture,
      role: session.user.role,
    };

    const assignment = new Assignment({
      title,
      description,
      type,
      courseId,
      codeInstructions,
      deadline,
      createdBy: teacher,
      questions,
    });

    await assignment.save();

    return NextResponse.json(assignment, { status: 201 });
  } catch (error: any) {
    console.error("🚨 Error creating assignment:", error);
    return NextResponse.json(
      { message: "Error creating assignment", error: error.message },
      { status: 500 }
    );
  }
}
