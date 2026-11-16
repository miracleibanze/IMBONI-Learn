import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { JoinRequest } from "@/lib/models/JoinRequest";
import User from "@/lib/models/User";
import { Course } from "@/lib/models/Course";
import mongoose from "mongoose";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?._id || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const index = Number(searchParams.get("index") || "0");
    if (!Number.isInteger(index) || index < 0) {
      return NextResponse.json({ error: "Invalid page index" }, { status: 400 });
    }

    const limit = 12;
    const skip = index * limit;
    const response = await JoinRequest.find().skip(skip).limit(limit).exec();

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch join requests:", error);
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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "student") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { courseId } = body;
    if (
      typeof courseId !== "string" ||
      !mongoose.Types.ObjectId.isValid(courseId)
    ) {
      return NextResponse.json(
        { error: "Invalid course ID" },
        { status: 400 }
      );
    }

    await connectDB();
    const [course, user] = await Promise.all([
      Course.findById(courseId).populate("instructor", "name"),
      User.findById(session.user._id).select(
        "name picture myCourses joinRequests"
      ),
    ]);
    if (!course || !user) {
      return NextResponse.json({ error: "Course or user not found" }, { status: 404 });
    }
    if (course.status !== "Published") {
      return NextResponse.json({ error: "Course is not available" }, { status: 400 });
    }
    if (user.myCourses.some((id: any) => id.toString() === courseId)) {
      return NextResponse.json({ error: "Already enrolled" }, { status: 409 });
    }
    const existingRequest = await JoinRequest.findOne({
      courseId,
      userId: session.user._id,
    });
    if (existingRequest) {
      return NextResponse.json(
        { error: "Join request already exists" },
        { status: 409 }
      );
    }

    const joinRequest = new JoinRequest({
      courseId,
      courseName: course.title,
      instructorId: course.instructor._id.toString(),
      instructorName: course.instructor.name,
      name: user.name,
      userId: session.user._id,
      userPicture: user.picture,
      coursePrice: String(course.price || 0),
    });

    await joinRequest.save();

    await user.updateOne({ $addToSet: { joinRequests: courseId } });

    return NextResponse.json(
      { message: "Join Request sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to send join request:", error);
    return NextResponse.json(
      { success: false, message: "Failed to Send Join Request data" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "student") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { courseId } = await req.json();
    if (
      typeof courseId !== "string" ||
      !mongoose.Types.ObjectId.isValid(courseId)
    ) {
      return NextResponse.json({ error: "Invalid course ID" }, { status: 400 });
    }
    await connectDB();

    const course = await Course.findById(courseId).select("status price");
    if (!course || course.status !== "Published") {
      return NextResponse.json({ error: "Course is not available" }, { status: 404 });
    }
    if (course.price > 0) {
      return NextResponse.json(
        { error: "Paid courses require instructor approval" },
        { status: 403 }
      );
    }
    const [updatedCourse, updatedUser] = await Promise.all([
      Course.findByIdAndUpdate(
        courseId,
        { $addToSet: { students: session.user._id } },
        { new: true }
      ),
      User.findByIdAndUpdate(
        session.user._id,
        { $addToSet: { myCourses: courseId } },
        { new: true }
      ),
    ]);
    if (!updatedCourse || !updatedUser) {
      return NextResponse.json({ error: "Enrollment failed" }, { status: 500 });
    }

    return NextResponse.json({ message: "Enrolled successfully" });
  } catch (error) {
    console.error("Course enrollment failed:", error);
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || "";
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
    }
    const joinRequest = await JoinRequest.findById(id);
    if (!joinRequest) {
      return NextResponse.json({ error: "Join request not found" }, { status: 404 });
    }
    const { courseId, userId } = joinRequest;
    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return NextResponse.json({ error: "Invalid join request data" }, { status: 400 });
    }

    const [course, user] = await Promise.all([
      Course.findByIdAndUpdate(
        courseId,
        { $addToSet: { students: userId } },
        { new: true }
      ),
      User.findByIdAndUpdate(
        userId,
        {
          $addToSet: { myCourses: courseId },
          $pull: { joinRequests: courseId },
        },
        { new: true }
      ),
    ]);
    if (!course || !user) {
      return NextResponse.json({ error: "Course or user not found" }, { status: 404 });
    }
    await JoinRequest.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Join Request confirmed" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to confirm join request:", error);
    return NextResponse.json(
      { success: false, message: "Failed to confirm Join Request" },
      { status: 500 }
    );
  }
}
