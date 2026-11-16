import { NextResponse } from "next/server";
import { Course } from "@/lib/models/Course";
import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim();
  const index = Number(searchParams.get("index") || "0");
  if (!Number.isInteger(index) || index < 0) {
    return NextResponse.json({ message: "Invalid page index" }, { status: 400 });
  }
  const limit = 12;
  const skip = index * limit;
  const requestedStatus = searchParams.get("status");
  const status = requestedStatus === "Draft" ? "Draft" : "Published";

  if (status === "Draft") {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id || session.user.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
  }

  if (query) {
    const regex = new RegExp(
      query.split(/\s+/).map(escapeRegex).join("|"),
      "i"
    );

    try {
      const courses = await Course.find({
        status,
        $or: [{ title: { $regex: regex } }, { description: { $regex: regex } }],
      })
        .populate("instructor", "name picture email")
        .select("title description students status createdAt plan price tags")
        .skip(skip)
        .limit(limit);

      return NextResponse.json(courses, { status: 200 });
    } catch (error) {
      // console.log("[SEARCH COURSES ERROR]", error);
      return NextResponse.json(
        { message: "Error searching courses" },
        { status: 500 }
      );
    }
  } else {
    try {
      const courses = await Course.find({ status })
        .select("title description students status createdAt plan price tags")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      return NextResponse.json(courses, { status: 200 });
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      return NextResponse.json(
        { success: false, message: "Failed to fetch courses" },
        { status: 500 }
      );
    }
  }
}

export async function POST() {
  try {
    await connectDB();

    // console.log("fetching top courses");
    let topCourses = await Course.aggregate([
      { $match: { status: "Published" } },
      // Ensure students array exists
      {
        $addFields: {
          students: {
            $cond: {
              if: { $isArray: "$students" },
              then: "$students",
              else: [],
            },
          },
        },
      },

      // Compute student count
      {
        $addFields: {
          studentCount: { $size: "$students" },
        },
      },

      // Sort by student count (descending)
      { $sort: { studentCount: -1 } },

      // Fetch instructor details
      {
        $lookup: {
          from: "users", // Ensure this matches your actual User collection name
          localField: "instructor",
          foreignField: "_id",
          as: "instructorDetails",
        },
      },

      // Handle cases where instructorDetails may be empty
      {
        $addFields: {
          instructorDetails: {
            $arrayElemAt: ["$instructorDetails", 0],
          },
        },
      },

      // Ensure at least 4 courses are returned by taking random ones if needed
      { $limit: 4 },

      {
        $project: {
          _id: 1,
          title: 1,
          description: 1,
          category: 1,
          language: 1,
          level: 1,
          price: 1,
          status: 1,
          plan: 1,
          students: 1,
          tags: 1,
          thumbnail: 1,
          chapters: { $size: "$chapters" },
          "instructor._id": "$instructorDetails._id",
          "instructor.name": "$instructorDetails.name",
          "instructor.email": "$instructorDetails.email",
          "instructor.picture": "$instructorDetails.picture",
        },
      },
    ]);
    // If not enough courses, return random 4 from all available
    // if (topCourses.length < 4) {
    //   const allCourses = await Course.find({})
    //     .populate("instructor", "_id name email picture")
    //     .select("-chapters")
    //     .limit(4)
    //     .lean();
    //   topCourses = allCourses;
    // }
    // console.log("fetched courses in top courses: ", topCourses.length);
    return NextResponse.json(
      { success: true, data: topCourses },
      { status: 200 }
    );
  } catch (error) {
    // console.log("🚨 Error fetching top courses:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch top courses" },
      { status: 500 }
    );
  }
}

// import { NextResponse } from "next/server";
// import { Course } from "@/lib/models/Course";
// import { connectDB } from "@/lib/db";

// export async function GET(req: Request) {
//   await connectDB();

//   const { searchParams } = new URL(req.url);
//   const status = searchParams.get("status"); // "Published" or "Draft"
//   const indexParam = searchParams.get("index") || "0";
//   const index = parseInt(indexParam, 10);
//   const limit = 12;
//   const skip = index * limit;

//   try {
//     const query: any = {};
//     if (status === "Published" || status === "Draft") {
//       query.status = status;
//     }

//     const courses = await Course.find(query)
//       .select("title description status createdAt")
//       .skip(skip)
//       .limit(limit)
//       .sort({ createdAt: -1 });

//     return NextResponse.json(courses, { status: 200 });
//   } catch (error) {
//     // console.log("[GET COURSES ERROR]", error);
//     return NextResponse.json({ message: "Error fetching courses" }, { status: 500 });
//   }
// }
