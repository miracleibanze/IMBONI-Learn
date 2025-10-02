import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Course } from "@/lib/models/Course";
import User from "@/lib/models/User";
import { Assignment } from "@/lib/models/Assignment";

export async function GET(req: Request) {
  await connectDB();

  try {
    const totalCourses = await Course.countDocuments();
    const totalAssignments = await Assignment.countDocuments();
    const totalUsers = await User.countDocuments();
    const users = await User.find()
      .select("sessions fees updates createdAt")
      .lean();

    let totalSessions = 0;
    let totalFees = 0;
    let totalEmailUpdates = 0;

    users.forEach((user) => {
      totalSessions += user.sessions || 0;
      if (user.fees) totalFees += user.fees;
      if (user.updates) totalEmailUpdates += 1;
    });

    const now = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(now.getMonth() - 1);

    const newUsers = await User.countDocuments({
      createdAt: { $gt: lastMonth },
    });
    const basicUsers = await User.countDocuments({ fees: { $gt: 40000 } });
    const proUsers = await User.countDocuments({ fees: { $gt: 4000 } });
    const publishedCount = await Course.countDocuments({ status: "Published" });
    const draftCount = await Course.countDocuments({ status: "Draft" });

    // Courses insights
    const courses = await Course.find()
      .select("students rating createdAt")
      .lean();
    let totalStudents = 0;
    let ratingSum = 0;
    let ratingCount = 0;
    courses.forEach((course) => {
      if (Array.isArray(course.students)) {
        totalStudents += course.students.length;
      }
      if (typeof course.rating === "number") {
        ratingSum += course.rating;
        ratingCount++;
      }
    });
    const averageRating = ratingCount > 0 ? ratingSum / ratingCount : 0;

    // Monthly course creation
    const eightMonthsAgo = new Date();
    eightMonthsAgo.setMonth(now.getMonth() - 8);
    eightMonthsAgo.setDate(1);

    const monthlyCourses = await Course.aggregate([
      { $match: { createdAt: { $gte: eightMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const monthlyAssignments = await Assignment.aggregate([
      { $match: { createdAt: { $gte: eightMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const fillMonthly = (aggregation: any[]) => {
      const filled: { month: string; count: number }[] = [];
      for (let i = 0; i < 9; i++) {
        const date = new Date();
        date.setMonth(now.getMonth() - 8 + i);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const found = aggregation.find(
          (m) => m._id.year === year && m._id.month === month
        );
        filled.push({
          month: monthNames[month - 1],
          count: found ? found.count : 0,
        });
      }
      return filled;
    };

    const monthlyCourseCounts = fillMonthly(monthlyCourses);
    const monthlyAssignmentCounts = fillMonthly(monthlyAssignments);

    // Insights & ratios
    const avgSessionsPerUser = totalUsers > 0 ? totalSessions / totalUsers : 0;
    const avgStudentsPerCourse =
      totalCourses > 0 ? totalStudents / totalCourses : 0;
    const avgAssignmentsPerCourse =
      totalCourses > 0 ? totalAssignments / totalCourses : 0;
    const revenuePerUser = totalUsers > 0 ? totalFees / totalUsers : 0;
    const revenuePerCourse = totalCourses > 0 ? totalFees / totalCourses : 0;

    return NextResponse.json({
      summary: {
        totals: {
          users: totalUsers,
          courses: totalCourses,
          assignments: totalAssignments,
          students: totalStudents,
        },
        users: {
          newThisMonth: newUsers,
          basic: basicUsers,
          pro: proUsers,
          emailUpdatesEnabled: totalEmailUpdates,
          totalSessions,
          totalFees,
          avgSessionsPerUser,
          avgFeePerUser: revenuePerUser,
        },
      },
      courses: {
        status: {
          published: publishedCount,
          draft: draftCount,
          publishedPercentage:
            totalCourses > 0 ? (publishedCount / totalCourses) * 100 : 0,
        },
        engagement: {
          averageRating,
          avgStudentsPerCourse,
        },
        monthlyCreation: monthlyCourseCounts,
      },
      assignments: {
        total: totalAssignments,
        avgAssignmentsPerCourse,
        monthlyCreation: monthlyAssignmentCounts,
      },
      insights: {
        revenuePerCourse,
        studentToCourseRatio: avgStudentsPerCourse,
        assignmentToCourseRatio: avgAssignmentsPerCourse,
        userToCourseRatio: totalUsers > 0 ? totalCourses / totalUsers : 0,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch course analytics" },
      { status: 500 }
    );
  }
}
