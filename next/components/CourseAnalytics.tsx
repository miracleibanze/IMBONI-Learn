"use client";

import { FC } from "react";
import { useParams } from "next/navigation";

const CourseAnalytics: FC<{ courseId: string }> = ({ courseId }) => {
  // You would fetch analytics here using courseId
  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Course Analytics</h1>
      <p>Analytics for course ID: {courseId}</p>
      {/* Add charts or tables here */}
    </div>
  );
};

export default CourseAnalytics;
