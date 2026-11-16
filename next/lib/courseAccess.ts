export function canAccessCourse(
  course: { instructor?: unknown; students?: unknown[] },
  userId: string,
  role?: string
) {
  if (role === "admin") return true;

  const identifier = (value: unknown) =>
    value && typeof value === "object" && "_id" in value
      ? String((value as { _id: unknown })._id)
      : String(value ?? "");

  return (
    identifier(course.instructor) === userId ||
    Boolean(course.students?.some((student) => identifier(student) === userId))
  );
}
