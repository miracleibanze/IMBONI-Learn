"use client";

import { FC } from "react";
import { useParams } from "next/navigation";

const CourseModerate: FC<{ courseId: string }> = ({ courseId }) => {
  // You would fetch reports or pending moderation items
  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Course Moderation</h1>
      <p>Moderation panel for course ID: {courseId}</p>
      {/* Add reports table or actions here */}
    </div>
  );
};

export default CourseModerate;
