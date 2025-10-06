"use client";

import { FC, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { fetchStudents, fetchTeachers } from "@/redux/slices/userSlice";
import Link from "next/link";
import ErrorBox from "@/components/ErrorBox";
import { LoadingCircle, LoadingIcon } from "@/app/loading";
import { useTranslation } from "@/hooks/useTranslation";
import { setBreadcrumbs } from "@/redux/slices/BreadcrumbSlice";
import { usePathname } from "next/navigation";

export default function Page() {
  const { t } = useTranslation("UsersAdminPage");
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const { students, teachers, loading, error } = useSelector(
    (state: RootState) => state.user.allUsers
  );

  const [view, setView] = useState<"students" | "teachers">("students");
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    if (view === "students") {
      dispatch(fetchStudents({ index: pageIndex }));
    } else {
      dispatch(fetchTeachers({ index: pageIndex }));
    }
  }, [view, pageIndex, dispatch]);

  const users = view === "students" ? students : teachers;

  return (
    <div className="p-4 max-w-5xl w-full mx-auto">
      <h3 className="h3 font-bold mb-6">{t("title")}</h3>

      {/* Tabs */}
      <div className="mb-4">
        <button
          className={`px-4 py-2 mr-2 rounded ${
            view === "students"
              ? "bg-primary text-white"
              : "bg-gray-200 hover:scale-[1.03] dark:bg-white/20 transition-all"
          }`}
          onClick={() => setView("students")}
        >
          {t("studentsTab")}
        </button>
        <button
          className={`px-4 py-2 rounded ${
            view === "teachers"
              ? "bg-primary text-white"
              : "bg-gray-200 hover:scale-[1.03] dark:bg-white/20 transition-all"
          }`}
          onClick={() => setView("teachers")}
        >
          {t("teachersTab")}
        </button>
      </div>

      {/* Table */}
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
              <th className="border border-gray-300 p-2">{t("table.name")}</th>
              <th className="border border-gray-300 p-2">{t("table.email")}</th>
              <th className="border border-gray-300 p-2">{t("table.role")}</th>
              <th className="border border-gray-300 p-2">{t("table.about")}</th>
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
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center p-4">
                  {t("noUsers", {
                    more: pageIndex !== 0 ? t("more") : "",
                    type: t(view),
                  })}
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id}>
                  <td className="border border-gray-300 p-2 text-sky-600 dark:text-sky-400 hover:underline">
                    <Link href={`${pathname}/${user.username}`}>
                      {user.name}
                    </Link>
                  </td>
                  <td className="border border-gray-300 p-2">{user.email}</td>
                  <td className="border border-gray-300 p-2">{user.role}</td>
                  <td className="border border-gray-300 p-2">
                    {user.about || "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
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
          disabled={users.length < 12}
          className="px-3 py-1 rounded disabled:opacity-50 disabled:dark:text-black bg-primary"
          onClick={() => setPageIndex((p) => p + 1)}
        >
          {t("pagination.next")}
        </button>
      </div>
    </div>
  );
}
