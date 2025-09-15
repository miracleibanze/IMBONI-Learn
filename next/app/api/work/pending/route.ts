import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@lib/db";
import { User } from "@lib/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@app/api/auth/[...nextauth]/route";
import { Assignment } from "@lib/models/Assignment";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    // console.log("❌ Unauthorized access attempt");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!session.user._id) {
    return NextResponse.json(
      { message: "Student ID is required" },
      { status: 400 }
    );
  }

  await connectDB();
  const userId = session.user._id;
  try {
    // Fetch the user document based on userId
    const user = await User.findById(userId).select("myCourses");
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const myCourseIds = user.myCourses.map((course: any) => course.toString());
    const coursesCreatedIds = user.createdCourses.map((course: any) =>
      course.toString()
    );

    const courseIds = [...myCourseIds, ...coursesCreatedIds];

    const pendingAssignments = await Assignment.find({
      $and: [
        { _id: { $in: user.courseIds } },
        { $nor: [{ instructor: userId }] },
      ],
    })
      .sort({ createdAt: -1 }) // Sort by createdAt in descending order
      .limit(10); // Limit to 10 assignments

    return NextResponse.json(pendingAssignments);
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching pending assignment", error },
      { status: 500 }
    );
  }
}
