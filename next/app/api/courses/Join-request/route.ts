import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { JoinRequest } from "@/lib/models/JoinRequest";
import User from "@/lib/models/User";
import { Course } from "@/lib/models/Course";

export async function GET(req: Request) {
  connectDB();

  const { searchParams } = new URL(req.url);
  const indexParam = searchParams.get("index") || "0";

  const index = parseInt(indexParam, 10);
  const limit = 12;
  const skip = index * limit;

  const session = await getServerSession(authOptions);
  if (!session?.user?._id || session.user.role !== "admin") {
    // console.log("❌ Unauthorized access attempt");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    // console.log("");
    const response = await JoinRequest.find().skip(skip).limit(limit).exec();

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    // console.log("🚨 Error get Join Request data:", error);
    return NextResponse.json(
      { success: false, message: "Failed to get Join Request data" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      // console.log("❌ Unauthorized access attempt");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      courseId,
      courseName,
      instructorId,
      instructorName,
      coursePrice,
      picture,
    } = body;
    console.log("params : ", body);
    if (!courseId || !courseName || !instructorId || !instructorName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await connectDB();

    const joinRequest = new JoinRequest({
      courseId,
      courseName,
      instructorId,
      instructorName,
      name: session.user.name,
      userId: session.user._id,
      userPicture: picture,
      coursePrice,
    });

    await joinRequest.save();

    await User.findByIdAndUpdate(session.user._id, {
      $addToSet: { joinRequests: courseId },
    })
      .lean()
      .exec();

    return NextResponse.json(
      { message: "Join Request sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    // console.log("🚨 Error Sending Join Request data:", error);
    return NextResponse.json(
      { success: false, message: "Failed to Send Join Request data" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  await connectDB();

  try {
    const { courseId, userId } = await req.json();

    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { students: userId },
    })
      .lean()
      .exec();

    await User.findByIdAndUpdate(userId, {
      $addToSet: { myCourses: courseId },
    })
      .lean()
      .exec();

    return NextResponse.json({ status: 200 });
  } catch (error) {
    // console.log("Failed to update user:", error);
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || "";
    const courseId = searchParams.get("courseId") || "";
    const userId = searchParams.get("userId") || "";

    await connectDB();

    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { students: userId },
    })
      .lean()
      .exec();

    await User.findByIdAndUpdate(userId, {
      $addToSet: { myCourses: courseId },
    })
      .lean()
      .exec();

    await JoinRequest.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Join Request confirmed" },
      { status: 200 }
    );
  } catch (error) {
    // console.log("🚨 Error confirming Join Request:", error);
    return NextResponse.json(
      { success: false, message: "Failed to confirm Join Request" },
      { status: 500 }
    );
  }
}
