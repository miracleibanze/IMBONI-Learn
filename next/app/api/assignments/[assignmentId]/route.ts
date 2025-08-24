import { NextResponse, type NextRequest } from "next/server";

import { connectDB } from "@lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@app/api/auth/[...nextauth]/route";
import { Answer } from "@lib/models/Answers";

export async function GET(
  req: NextRequest,
  { params }: { params: Record<string, string> }
) {
  await connectDB();

  const { assignmentId } = params;

  const session = await getServerSession(authOptions);
  const user = session?.user;

  if (!user || user.role !== "instructor") {
    console.warn(
      "❌ Unauthorized access attempt by user:",
      user?.email || "unknown"
    );
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const answers = await Answer.find({ assignmentId }).lean().exec();
    return NextResponse.json(answers, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
