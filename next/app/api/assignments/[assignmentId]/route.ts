import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@app/api/auth/[...nextauth]/route";
import { Answer } from "@lib/models/Answers";

// For Next.js 13+ with App Router, params is a Promise
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  const resolvedParams = await params;
  const { assignmentId } = resolvedParams;

  const { searchParams } = new URL(req.url);
  const one = searchParams.get("one");
  await connectDB();

  const session = await getServerSession(authOptions);
  const user = session?.user;

  try {
    const answers = !one
      ? await Answer.find({ assignmentId }).lean().exec()
      : await Answer.find({
          $and: [{ userId: session?.user._id.toString() }, { assignmentId }],
        })
          .lean()
          .exec();

    return NextResponse.json(answers, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
