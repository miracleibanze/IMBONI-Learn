import { Course } from "@/lib/models/Course";
import User from "@/lib/models/User";

type AssignmentAccessRecord = {
  createdBy?: { id?: string };
  courseId?: unknown;
};

export async function canManageAssignment(
  userId: string,
  role: string,
  assignment: AssignmentAccessRecord
) {
  if (role === "admin") return true;
  if (role !== "instructor") return false;
  if (assignment.createdBy?.id === userId) return true;
  if (!assignment.courseId) return false;

  return Boolean(
    await Course.exists({ _id: assignment.courseId, instructor: userId })
  );
}

export async function canSubmitAssignment(
  userId: string,
  role: string,
  courseId?: unknown
) {
  if (role !== "student") return false;
  if (!courseId) return false;

  const course = await Course.exists({
    _id: courseId,
    students: userId,
  });
  if (course) return true;

  return Boolean(await User.exists({ _id: userId, myCourses: courseId }));
}
