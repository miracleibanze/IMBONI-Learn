"use client";

import CourseDetails from "@components/CourseDetails";
import CourseStudy from "@components/CourseStudy";
import { useSearchParams } from "next/navigation";
import React from "react";

const page = () => {
  const searchParams = useSearchParams();
  const study = searchParams.get("study");
  return study ? <CourseStudy /> : <CourseDetails />;
};

export default page;
