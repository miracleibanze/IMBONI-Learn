"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@redux/store";
import {
  fetchDraftCourses,
  fetchPublishedCourses,
  toggleCourseStatus,
} from "@redux/slices/coursesSlice";
import Link from "next/link";
import ErrorBox from "@components/ErrorBox";
import axios from "@node_modules/axios";
import { LoadingCircle } from "@app/loading";

export const courseStatuses = ["Published", "Draft"];
export default function CoursesAdminPage() {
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

      const res = await axios.patch(`/api/courses/${id}`);
      dispatch(
        isPublished
          ? fetchPublishedCourses({ index: pageIndex })
          : fetchDraftCourses({ index: pageIndex })
      );
    } catch (error) {
      // console.log("Error toggling course status:", error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="p-4 max-w-5xl w-full mx-auto">
      <h3 className="h3 font-bold mb-6">Courses Management</h3>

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
          Published Courses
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
          Draft Courses
        </button>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          {loading && <LoadingCircle />}
          {error && (
            <>
              <p className="text-red-600 italic">{error}</p>
              <ErrorBox />
            </>
          )}

          <thead>
            <tr>
              <th className="border border-gray-300 p-2">Title</th>
              <th className="border border-gray-300 p-2">Description</th>
              <th className="border border-gray-300 p-2">Students</th>
              <th className="border border-gray-300 p-2">
                Status&nbsp;&nbsp;&nbsp;&nbsp;
              </th>
              <th className="border border-gray-300 p-2"> Time</th>
            </tr>
          </thead>
          <tbody className="relative">
            {loading ? (
              Array.from({ length: 8 }).map((_, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                  <td className="border border-gray-300 p-2">...</td>
                </tr>
              ))
            ) : error ? (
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
                <td colSpan={4} className="text-center p-4">
                  No {pageIndex !== 0 && "more"} {view} found.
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
                      className="border p-2 rounded w-full dark:bg-opacityPrimary h-full"
                      value={course.status}
                      onChange={(e) =>
                        toggleCoursePublish({
                          id: course._id,
                          isPublished: course.status === "Published",
                        })
                      }
                    >
                      {courseStatuses.map((plan) => (
                        <option key={plan} value={plan}>
                          {plan}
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
          Previous
        </button>
        <span>Page {pageIndex + 1}</span>
        <button
          disabled={courses.length < 12}
          className="px-3 py-1 bg-primary rounded disabled:opacity-50 disabled:dark:text-black"
          onClick={() => setPageIndex((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
