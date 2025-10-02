"use client";

import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCoursesToEnroll } from "@/redux/slices/coursesSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { FC, useEffect } from "react";
import { CourseCardSkeleton } from "@/components/designs/Skeletons";
import { usePathname } from "next/navigation";
import Link from "next/link";
import ErrorBox from "@/components/ErrorBox";
import { useTranslation } from "@/hooks/useTranslation";
import { CourseCard } from "@/components/CourseCards";

const CoursesPage: FC = () => {
  const { t } = useTranslation("CoursesPage");
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { data, coursesToEnrollLoading, coursesToEnrollError } = useSelector(
    (state: RootState) => state.courses.coursesToEnroll
  );

  useEffect(() => {
    if (!data || data.length === 0) dispatch(fetchCoursesToEnroll());
  }, [dispatch, data]);

  return (
    <main className="h-full flex-1 px-4 py-6">
      <h4 className="h4 font-semibold text-darkPrimary dark:text-zinc-200">
        {t("title")}
      </h4>
      <p className="body-2 text-primary leading-none mb-5">
        {t("description")}
      </p>
      <div className="flex gap-x-4 gap-y-3 flex-wrap w-full">
        {data?.length > 0 ? (
          data.map((course, index) => (
            <Link
              href={`/iLearn/enroll/${course._id}`}
              key={course._id + " " + index}
              className="shrink-0 w-64 bg-white dark:bg-white/5 shadow-md rounded-lg overflow-hidden border border-gray-200  dark:border-white/60 hover:shadow-lg cursor-pointer dark:hover:border-white flex flex-col"
            >
              <CourseCard course={course} />
            </Link>
          ))
        ) : coursesToEnrollLoading ? (
          Array.from({ length: 8 }).map((_, index) => (
            <CourseCardSkeleton key={index} />
          ))
        ) : (
          <div className="w-full h-52 flex items-center justify-center">
            <p className="text-gray-500 text-sm text-center py-2">
              {t("noCourse")}
            </p>
          </div>
        )}
        {coursesToEnrollError && <ErrorBox />}
      </div>
    </main>
  );
};

export default CoursesPage;
