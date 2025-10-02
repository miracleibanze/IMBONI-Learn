import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Course } from "@/lib/models/Course";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { authOptions } from "@/lib/authOptions";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  await connectDB();

  const { courseId } = await params;

  try {
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return NextResponse.json(
        { message: "Invalid course ID" },
        { status: 400 }
      );
    }

    const courseData = await Course.aggregate([
      // Match course by ID
      { $match: { _id: new mongoose.Types.ObjectId(courseId) } },

      // Lookup instructor details
      {
        $lookup: {
          from: "users",
          localField: "instructor",
          foreignField: "_id",
          as: "instructorDetails",
        },
      },
      { $unwind: "$instructorDetails" },

      // Lookup first 3 participants from students field
      {
        $lookup: {
          from: "users",
          let: { studentIds: "$students" },
          pipeline: [
            { $match: { $expr: { $in: ["$_id", "$$studentIds"] } } },
            { $project: { _id: 1, name: 1, picture: 1, about: 1 } },
            { $limit: 3 }, // limit to 3 students
          ],
          as: "participants",
        },
      },

      // Project the final shape
      {
        $project: {
          title: 1,
          description: 1,
          category: 1,
          language: 1,
          level: 1,
          price: 1,
          status: 1,
          students: 1,
          tags: 1,
          plan: 1,
          thumbnail: 1,
          chapters: { $size: "$chapters" },
          instructor: {
            _id: "$instructorDetails._id",
            name: "$instructorDetails.name",
            email: "$instructorDetails.email",
            picture: "$instructorDetails.picture",
          },
          participants: 1,
        },
      },
    ]);

    if (!courseData.length) {
      return NextResponse.json(
        { message: "Course not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(courseData[0]);
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch course details" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  await connectDB();

  const { courseId } = await params;
  await connectDB();
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const course = await Course.findById(courseId).select("status").exec();
    if (!course) {
      return NextResponse.json(
        { message: "Course not found" },
        { status: 404 }
      );
    }

    // Only instructor can toggle the course status
    if (
      // course.instructor.toString() !== session.user._id ||
      session.user.role === "students"
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // Toggle status: if currently 'published', switch to 'draft'; otherwise publish it
    course.status = course.status === "Published" ? "Draft" : "Published";
    await course.save();

    return NextResponse.json(
      {
        message: `Course status updated to ${course.status}`,
        status: course.status,
      },
      { status: 200 }
    );
  } catch (err) {
    console.log("Error toggling course status:", err);
    return NextResponse.json(
      { message: "Server error while toggling course status" },
      { status: 500 }
    );
  }
}
