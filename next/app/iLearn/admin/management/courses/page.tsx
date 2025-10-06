"use client";

import { FC, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import {
  fetchDraftCourses,
  fetchPublishedCourses,
} from "@/redux/slices/coursesSlice";
import Link from "next/link";
import ErrorBox from "@/components/ErrorBox";
import axios from "axios";
import { LoadingCircle, LoadingIcon } from "@/app/loading";
import { useTranslation } from "@/hooks/useTranslation";
import { setBreadcrumbs } from "@/redux/slices/BreadcrumbSlice";

export default function Page() {
  const courseStatuses = ["Published", "Draft"];
  const { t } = useTranslation("CoursesAdminPage");
  const dispatch = useDispatch<AppDispatch>();
  const {
    data: published,
    loading: loadingPublished,
    error: errorPublished,
  } = useSelector((state: RootState) => state.courses.publishedCourses);
  const {
    data: drafts,
    loading: loadingDrafts,
    error: errorDrafts,
  } = useSelector((state: RootState) => state.courses.draftCourses);

  const [view, setView] = useState<"published" | "draft">("published");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    if (view === "published") {
      dispatch(fetchPublishedCourses({ index: pageIndex }));
    } else {
      dispatch(fetchDraftCourses({ index: pageIndex }));
    }
  }, [view, pageIndex, dispatch]);

  const courses = view === "published" ? published : drafts;
  const loading = view === "published" ? loadingPublished : loadingDrafts;
  const error = view === "published" ? errorPublished : errorDrafts;

  const toggleCoursePublish = async ({
    id,
    isPublished,
  }: {
    id: string;
    isPublished: boolean;
  }) => {
    try {
      setIsUpdatingStatus(true);
      await axios.patch(`/api/courses/${id}`);
      dispatch(
        isPublished
          ? fetchPublishedCourses({ index: pageIndex })
          : fetchDraftCourses({ index: pageIndex })
      );
    } catch (error) {
      // logging skipped
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="p-4 max-w-5xl w-full mx-auto">
      <h3 className="h3 font-bold mb-6">{t("title")}</h3>

      <div className="mb-4">
        <button
          className={`px-4 py-2 mr-2 rounded ${
            view === "published"
              ? "bg-primary text-white"
              : "bg-gray-200 hover:scale-[1.03] dark:bg-white/20 transition-all"
          }`}
          onClick={() => {
            setView("published");
            setPageIndex(0);
          }}
        >
          {t("publishedTab")}
        </button>
        <button
          className={`px-4 py-2 rounded ${
            view === "draft"
              ? "bg-primary text-white"
              : "bg-gray-200 hover:scale-[1.03] dark:bg-white/20 transition-all"
          }`}
          onClick={() => {
            setView("draft");
            setPageIndex(0);
          }}
        >
          {t("draftTab")}
        </button>
      </div>

      <div className="w-full overflow-x-auto">
        {loading && (
          <p className="absolute inset-0 flex items-center justify-center bg-black/70 z-50">
            <LoadingIcon />
          </p>
        )}
        <table className="w-full border-collapse border border-gray-300">
          {error && (
            <>
              <p className="text-red-600 italic">{error}</p>
              <ErrorBox />
            </>
          )}

          <thead>
            <tr>
              <th className="border border-gray-300 p-2">{t("table.title")}</th>
              <th className="border border-gray-300 p-2">
                {t("table.description")}
              </th>
              <th className="border border-gray-300 p-2">
                {t("table.students")}
              </th>
              <th className="border border-gray-300 p-2">
                {t("table.status")}
              </th>
              <th className="border border-gray-300 p-2">{t("table.time")}</th>
            </tr>
          </thead>
          <tbody className="relative">
            {loading || error ? (
              Array.from({ length: 8 }).map((_, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                </tr>
              ))
            ) : courses.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center p-4">
                  {t("noCourses", {
                    more: pageIndex !== 0 ? t("more") : "",
                    type: t(view),
                  })}
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr key={course._id}>
                  <td className="border border-gray-300 p-2 text-sky-600 dark:text-sky-400 hover:underline">
                    <Link
                      href={`/iLearn/admin/management/courses/${course._id}`}
                    >
                      {course.title}
                    </Link>
                  </td>
                  <td className="border border-gray-300 p-2">
                    {course.description || "-"}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {course.students.length}
                  </td>
                  <td className="border !p-0">
                    <select
                      className="border p-2 rounded w-full dark:bg-primary h-full dark:text-black"
                      value={course.status}
                      onChange={() =>
                        toggleCoursePublish({
                          id: course._id,
                          isPublished: course.status === "Published",
                        })
                      }
                    >
                      {courseStatuses.map((plan) => (
                        <option key={plan} value={plan}>
                          {t(`status.${plan.toLowerCase()}`)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-gray-300 p-2">
                    {new Date(course.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-between">
        <button
          disabled={pageIndex === 0}
          className="px-3 py-1 rounded disabled:opacity-50 disabled:dark:text-black bg-primary"
          onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
        >
          {t("pagination.previous")}
        </button>
        <span>
          {t("pagination.page")} {pageIndex + 1}
        </span>
        <button
          disabled={courses.length < 12}
          className="px-3 py-1 bg-primary rounded disabled:opacity-50 disabled:dark:text-black"
          onClick={() => setPageIndex((p) => p + 1)}
        >
          {t("pagination.next")}
        </button>
      </div>
    </div>
  );
}
