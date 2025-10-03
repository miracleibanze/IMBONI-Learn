"use client";

import { CourseCard } from "@/components/CourseCards";
import { CourseCardSkeleton } from "@/components/designs/Skeletons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { fetchTop4Courses } from "@/redux/slices/coursesSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { User } from "next-auth";
import { FC, useEffect } from "react";
import { useTranslation } from "@/hooks/useTranslation";

const PopularCourses: FC<{ session: User }> = ({ session }) => {
  const { t } = useTranslation("PopularCourses");
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { top4Courses } = useSelector((state: RootState) => state.courses);
  const currentUser = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (session) {
      if (!top4Courses?.data || top4Courses?.data.length === 0)
        dispatch(fetchTop4Courses());
    }
  }, [session, dispatch, pathname]);

  return (
    <>
      <div
        className="w-full mt-3 lg:col-span-3 col-span-1 flex pr-8 md:flex-row flex-col"
        data-testid="popular-course-section"
      >
        <div className="w-full flex-1">
          <h4
            className="h4 text-primary font-semibold px-3 pt-2"
            data-testid="popular-course-header"
          >
            {t("title")}
          </h4>
          <p
            className="body-2 text-primary leading-none px-3 pb-2"
            data-testid="popular-course-description"
          >
            {t("description")}
          </p>
        </div>
        <Link
          className="ml-auto"
          href={
            session.role === "student"
              ? "/iLearn/enroll"
              : `/iLearn/${session.role}/courses`
          }
        >
          <button
            className="button bg-primary hover:bg-primary text-white"
            data-testid="view-courses-button"
          >
            {session.role === "student" ? t("allCourses") : t("myCoursesTitle")}
          </button>
        </Link>
      </div>

      <div
        className="lg:col-span-3 col-span-1 flex flex-row overflow-x-auto gap-5 pb-5 h-max overflow-y-hidden flex-nowrap"
        data-testid="course-list"
      >
        {top4Courses?.top4CoursesLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <CourseCardSkeleton key={index} data-testid="course-skeleton" />
          ))
        ) : top4Courses?.data?.length > 0 ? (
          top4Courses?.data.map((course, index) => (
            <Link
              href={
                session.role !== "admin"
                  ? `/iLearn/${
                      (currentUser.user?.myCourses ?? []).includes(course._id)
                        ? "courses"
                        : "enroll"
                    }/${course._id}`
                  : `/iLearn/admin/management/courses/${course._id}`
              }
              key={course._id + " " + index}
              className="shrink-0 w-64 bg-white dark:bg-white/5 shadow-md rounded-lg overflow-hidden border border-gray-200  dark:border-white/60 hover:shadow-lg cursor-pointer dark:hover:border-white flex flex-col"
            >
              <CourseCard
                course={course}
                data-testid={`course-card-${course._id}`}
                purchased={(currentUser.user?.myCourses ?? []).includes(
                  course._id
                )}
                created={
                  course.instructor && course.instructor._id === session._id
                }
              />
            </Link>
          ))
        ) : (
          <p
            className="text-gray-500 dark:text-gray-400"
            data-testid="no-top-courses"
          >
            {t("noTopCourses")}
          </p>
        )}
      </div>
    </>
  );
};

export default PopularCourses;
