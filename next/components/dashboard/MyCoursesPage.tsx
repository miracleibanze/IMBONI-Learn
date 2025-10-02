"use client";

import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCoursesCreated,
  fetchMyCourses,
} from "@/redux/slices/coursesSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { FC, useEffect, useState } from "react";
import { CourseCard, EnrolledCourseCard } from "@/components/CourseCards";
import { CourseCardSkeleton } from "@/components/designs/Skeletons";
import Link from "next/link";
import ErrorBox from "@/components/ErrorBox";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/hooks/useTranslation";

const MyCoursesPage: FC = () => {
  const { t } = useTranslation("myCourses"); // ✅ Translation hook
  const pathname = usePathname();
  const { data: session } = useSession();
  const { coursesCreated, myCourses } = useSelector(
    (state: RootState) => state.courses
  );
  const { user } = useSelector((state: RootState) => state.user);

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
    dispatch(areEnrolledCourses ? fetchMyCourses() : fetchCoursesCreated());
  }, [dispatch, pathname, areEnrolledCourses]);

  return (
    <main className="h-full flex-1 px-4 py-6">
      <h4 className="h4 font-semibold text-darkPrimary dark:text-zinc-200">
        {t("title")}
      </h4>
      <p className="body-2 text-primary leading-none mb-5">
        {areEnrolledCourses
          ? t("enrolledDescription")
          : t("createdDescription")}
      </p>

      {session?.user.role !== "student" && (
        <div className="mb-6 flex space-x-2">
          <button
            className={`px-4 py-2 rounded-lg transition-all ${
              !areEnrolledCourses
                ? "bg-primary text-white shadow-md"
                : "bg-gray-200 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
            onClick={() => setAreEnrolledCourses(false)}
          >
            {t("createdCourses")}
          </button>
          <button
            className={`px-4 py-2 rounded-lg transition-all ${
              areEnrolledCourses
                ? "bg-primary text-white shadow-md"
                : "bg-gray-200 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
            onClick={() => setAreEnrolledCourses(true)}
          >
            {t("enrolledCourses")}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {error && (
          <div className="col-span-full">
            <ErrorBox message={t("errorLoadCourses")} />
          </div>
        )}

        {loading ? (
          Array.from({ length: 8 }).map((_, index) => (
            <CourseCardSkeleton key={index} />
          ))
        ) : data.length > 0 ? (
          data.map((course) => (
            <div key={course._id}>
              {areEnrolledCourses ? (
                <EnrolledCourseCard course={course} user={user} />
              ) : (
                <Link
                  href={`/iLearn/${session?.user.role}/courses/${course._id}`}
                >
                  <CourseCard course={course} created={true} />
                </Link>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="text-gray-500 dark:text-gray-400 text-lg mb-2">
              {areEnrolledCourses
                ? t("noEnrolledCourses")
                : t("noCreatedCourses")}
            </div>
            <p className="text-gray-400 dark:text-gray-500 mb-4">
              {areEnrolledCourses
                ? t("browseCatalog")
                : t("startCreatingCourse")}
            </p>
            <Link
              href={
                areEnrolledCourses
                  ? "/iLearn/courses"
                  : "/iLearn/instructor/create-course"
              }
              className="inline-block bg-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              {areEnrolledCourses
                ? t("browseCoursesBtn")
                : t("createCourseBtn")}
            </Link>
          </div>
        )}
      </div>
    </main>
  );
};

export default MyCoursesPage;
