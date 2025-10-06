import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { connectDB } from "@/lib/db";
import { authOptions } from "@/lib/authOptions";
import mongoose from "mongoose";
import User from "@/lib/models/User";

export async function GET(req: Request) {
  try {
    await connectDB();

    // Get session
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch requester
    const requester = await User.findOne({
      username: session.user.username,
    }).exec();
    if (!requester)
      return NextResponse.json({ error: "User not found" }, { status: 404 });

    const searchParams = new URL(req.url).searchParams;
    const searchStr = searchParams.get("search")?.trim() || "";
    const pageNum = parseInt(searchParams.get("page") || "0");
    const perPage = parseInt(searchParams.get("limit") || "12");
    const sort = searchParams.get("sort") || "score";

    // Step 1: Build eligible users query
    let eligibleUsersQuery: any = {};

    if (requester.role === "admin") {
      eligibleUsersQuery = { _id: { $ne: requester._id } };
    } else if (requester.role === "instructor") {
      const createdCoursesIds = requester.createdCourses || [];
      eligibleUsersQuery = {
        role: "student",
        "progress.courseId": {
          $in: createdCoursesIds.map(
            (id: any) => new mongoose.Types.ObjectId(id)
          ),
        },
      };
    } else if (requester.role === "student") {
      const enrolledCourseIds = requester.progress.map(
        (p: any) => new mongoose.Types.ObjectId(p.courseId)
      );
      eligibleUsersQuery = {
        role: "student",
        "progress.courseId": { $in: enrolledCourseIds },
      };
    }

    // Search filter
    if (searchStr) {
      eligibleUsersQuery.$or = [
        { name: { $regex: searchStr, $options: "i" } },
        { username: { $regex: searchStr, $options: "i" } },
      ];
      if (requester.role === "admin") {
        eligibleUsersQuery.$or.push({
          email: { $regex: searchStr, $options: "i" },
        });
      }
    }

    // Step 2: Aggregation pipeline
    const pipeline: any[] = [
      { $match: eligibleUsersQuery },
      {
        $addFields: {
          progressArray: { $ifNull: ["$progress", []] },
          quizzesArray: { $ifNull: ["$quizzes", []] },
        },
      },
    ];

    // Filter progress/quizzes based on instructor/student scope
    let allowedCourseIds: any[] = [];
    if (requester.role === "instructor") {
      allowedCourseIds = requester.createdCourses || [];
    } else if (requester.role === "student") {
      allowedCourseIds = requester.progress.map((p: any) => p.courseId);
    }

    if (allowedCourseIds.length > 0) {
      pipeline.push({
        $addFields: {
          progressArray: {
            $filter: {
              input: "$progressArray",
              as: "p",
              cond: { $in: ["$$p.courseId", allowedCourseIds] },
            },
          },
          quizzesArray: {
            $filter: {
              input: "$quizzesArray",
              as: "q",
              cond: { $in: ["$$q.courseId", allowedCourseIds] },
            },
          },
        },
      });
    }

    // Step 3: Compute metrics
    pipeline.push(
      {
        $addFields: {
          modulesPercent: {
            $cond: [
              { $gt: [{ $size: "$progressArray" }, 0] },
              {
                $avg: {
                  $map: {
                    input: "$progressArray",
                    as: "p",
                    in: {
                      $cond: [
                        { $gt: ["$$p.totalModules", 0] },
                        {
                          $divide: ["$$p.completedModules", "$$p.totalModules"],
                        },
                        0,
                      ],
                    },
                  },
                },
              },
              0,
            ],
          },
          avgQuizNormalized: {
            $cond: [
              { $gt: [{ $size: "$quizzesArray" }, 0] },
              {
                $avg: {
                  $map: {
                    input: "$quizzesArray",
                    as: "q",
                    in: {
                      $cond: [
                        { $gt: ["$$q.totalQuestions", 0] },
                        { $divide: ["$$q.score", "$$q.totalQuestions"] },
                        0,
                      ],
                    },
                  },
                },
              },
              0,
            ],
          },
          totalCoursesCount: { $size: "$progressArray" },
          completedCoursesCount: {
            $size: {
              $filter: {
                input: "$progressArray",
                as: "p",
                cond: { $eq: ["$$p.completedModules", "$$p.totalModules"] },
              },
            },
          },
        },
      },
      {
        $addFields: {
          completedCoursesRatio: {
            $cond: [
              { $gt: ["$totalCoursesCount", 0] },
              { $divide: ["$completedCoursesCount", "$totalCoursesCount"] },
              0,
            ],
          },
          finalScore: {
            $multiply: [
              {
                $add: [
                  { $multiply: ["$modulesPercent", 0.6] },
                  { $multiply: ["$avgQuizNormalized", 0.3] },
                  { $multiply: ["$completedCoursesRatio", 0.1] },
                ],
              },
              100,
            ],
          },
        },
      }
    );

    // Sorting
    const sortStage: any = {};
    switch (sort) {
      case "modules":
        sortStage.modulesPercent = -1;
        break;
      case "quizzes":
        sortStage.avgQuizNormalized = -1;
        break;
      case "completed":
        sortStage.completedCoursesCount = -1;
        break;
      default:
        sortStage.finalScore = -1;
    }
    pipeline.push({ $sort: sortStage });

    // Pagination
    pipeline.push({ $skip: pageNum * perPage }, { $limit: perPage });

    // Project output (admin sees email, others don’t)
    const projectStage: any = {
      name: 1,
      username: 1,
      picture: 1,
      role: 1,
      finalScore: { $round: ["$finalScore", 2] },
      modulesPercent: {
        $multiply: [
          { $round: [{ $multiply: ["$modulesPercent", 100] }, 2] },
          1,
        ],
      },
      avgQuizNormalized: {
        $round: [{ $multiply: ["$avgQuizNormalized", 100] }, 2],
      },
      completedCoursesCount: 1,
      totalCoursesCount: 1,
      createdAt: 1,
    };
    if (requester.role === "admin") projectStage.email = 1;

    pipeline.push({ $project: projectStage });

    const users = await User.aggregate(pipeline).exec();

    // Map for rankOffset
    const mapped = users.map((u: any, idx: number) => ({
      ...u,
      modulesPercent: u.modulesPercent || 0,
      avgQuiz: u.avgQuizNormalized || 0,
      rankOffset: pageNum * perPage + idx + 1,
    }));

    return NextResponse.json({ users: mapped, total: mapped.length });
  } catch (err: any) {
    console.error("Rankings error:", err);
    return NextResponse.json(
      { error: "Failed to load rankings" },
      { status: 500 }
    );
  }
}
