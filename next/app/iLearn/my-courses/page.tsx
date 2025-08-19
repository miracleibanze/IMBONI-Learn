"use client";

import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCoursesCreated,
  fetchMyCourses,
} from "@redux/slices/coursesSlice";
import { AppDispatch, RootState } from "@redux/store";
import { FC, useEffect, useState } from "react";
import CourseCard from "@components/CourseCard";
import { CourseCardSkeleton } from "@components/designs/Skeletons";
import Link from "next/link";
import ErrorBox from "@components/ErrorBox";
import { usePathname } from "next/navigation";

const MyCoursesPage: FC = () => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { coursesCreated, myCourses } = useSelector(
    (state: RootState) => state.courses
  );

  const [areEnrolledCourses, setAreEnrolledCourses] = useState(
    session?.user.role === "student"
  );
  const dispatch = useDispatch<AppDispatch>();
  const data = areEnrolledCourses ? myCourses.data : coursesCreated.data;
  const loading = areEnrolledCourses
    ? myCourses.myCourseLoading
    : coursesCreated.coursesCreatedLoading;
  const error = areEnrolledCourses
    ? myCourses.myCourseError
    : coursesCreated.coursesCreatedError;

  useEffect(() => {
    // if (!data || data.length === 0) {
    // console.log("fetching again : ", areEnrolledCourses);
    dispatch(areEnrolledCourses ? fetchMyCourses() : fetchCoursesCreated());
    // }
  }, [dispatch, pathname, areEnrolledCourses]);
  return (
    <main className="h-full flex-1 px-4 py-6">
      <h4 className="h4 font-semibold text-darkPrimary dark:text-zinc-200">
        My Courses
      </h4>
      <p className="body-2 text-primary leading-none mb-5">
        All Course i Have been enrolled in and assignmenting out.
      </p>
      {session?.user.role !== "student" && (
        <div className="mb-4">
          <button
            className={`px-4 py-2 mr-2 rounded ${
              !areEnrolledCourses
                ? "bg-primary text-white"
                : "bg-gray-200 hover:scale-[1.03] dark:bg-white/20 transition-all"
            }`}
            onClick={() => {
              setAreEnrolledCourses(false);
            }}
          >
            Created Courses
          </button>
          <button
            className={`px-4 py-2 rounded ${
              areEnrolledCourses
                ? "bg-primary text-white"
                : "bg-gray-200 hover:scale-[1.03] dark:bg-white/20 transition-all"
            }`}
            onClick={() => {
              setAreEnrolledCourses(true);
            }}
          >
            Enrolled Courses
          </button>
        </div>
      )}
      <div className="flex gap-x-4 flex-wrap gap-y-3 mx-auto">
        {error && <ErrorBox />}
        {loading ? (
          Array.from({ length: 8 }).map((_, index) => (
            <CourseCardSkeleton key={index} />
          ))
        ) : data.length > 0 ? (
          data.map((course) => (
            <Link
              href={
                session?.user.role === "strudent"
                  ? `/iLearn/my-courses/${course._id}`
                  : `/iLearn/${session?.user.role}/courses/${course._id}`
              }
            >
              <CourseCard course={course} created={true} />
            </Link>
          ))
        ) : (
          <p>
            You have {areEnrolledCourses ? "enrolled in " : "created"} no course
            yet
          </p>
        )}
      </div>
    </main>
  );
};

export default MyCoursesPage;
