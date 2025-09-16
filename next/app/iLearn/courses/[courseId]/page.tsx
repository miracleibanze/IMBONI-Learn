"use client";

import CourseDetails from "@components/CourseDetails";
import CourseStudy from "@components/CourseStudy";
import { useSearchParams } from "next/navigation";
import { FC } from "react";

export default function Page() {
  const searchParams = useSearchParams();
  const study = searchParams.get("study");
  return study ? <CourseStudy /> : <CourseDetails />;
}
