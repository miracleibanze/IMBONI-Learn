import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@app/api/auth/[...nextauth]/route";
import { Answer } from "@lib/models/Answers";

// Define the expected params structure
interface RouteParams {
  params: {
    assignmentId: string;
  };
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { searchParams } = new URL(req.url);
  const one = searchParams.get("one");
  await connectDB();

  const { assignmentId } = params; // No need for 'await' here

  const session = await getServerSession(authOptions);
  const user = session?.user;

  // if (!user || user.role !== "instructor") {
  //   console.warn(
  //     "❌ Unauthorized access attempt by user:",
  //     user?.email || "unknown"
  //   );
  //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // }

  try {
    const answers = !one
      ? await Answer.find({ assignmentId }).lean().exec()
      : await Answer.find({
          $and: [{ userId: session?.user._id.toString() }, { assignmentId }],
        })
          .lean()
          .exec();
    // console.log(answers);
    return NextResponse.json(answers, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
