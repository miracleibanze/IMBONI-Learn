"use client";
import CourseDetails from "@/components/CourseDetails";
import { setBreadcrumbs } from "@/redux/slices/BreadcrumbSlice";
import { AppDispatch } from "@/redux/store";
import { FC, useEffect } from "react";
import { useDispatch } from "react-redux";

export default function Page() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(
      setBreadcrumbs([
        {
          name: "Courses Management",
          href: "/iLearn/admin/management/courses",
        },
      ])
    );
  }, []);
  return <CourseDetails />;
}
