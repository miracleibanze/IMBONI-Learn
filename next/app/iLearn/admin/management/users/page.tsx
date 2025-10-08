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
import Image from "next/image";
import { UserCircle2 } from "lucide-react";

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

      <div className="border rounded shadow p-4 relative">
        {loading && (
          <p className="absolute inset-0 flex items-center justify-center bg-black/70 z-50">
            <LoadingIcon />
          </p>
        )}
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            {t("Loading...")}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">#</th>
                    <th className="border border-gray-300 p-2">
                      {t("table.name")}
                    </th>
                    <th className="border border-gray-300 p-2">
                      {t("table.email")}
                    </th>
                    <th className="border border-gray-300 p-2">
                      {t("table.role")}
                    </th>
                    <th className="border border-gray-300 p-2">
                      {t("table.about")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-6 text-center italic text-gray-600"
                      >
                        {t("No users found.")}
                      </td>
                    </tr>
                  ) : (
                    users.map((user, index) => (
                      <tr
                        key={user._id + index}
                        className="border-b hover:bg-gray-50 dark:hover:bg-opacityPrimary"
                      >
                        <td className="p-2">{pageIndex * 12 + index + 1}.</td>
                        <td className="p-2">
                          <Link
                            href={`${pathname}/${user.username}`}
                            className="flex items-center gap-3"
                          >
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100">
                              {user.picture ? (
                                <Image
                                  src={user.picture}
                                  width={40}
                                  height={40}
                                  alt={user.name || "profile"}
                                  className="object-cover w-full h-full"
                                />
                              ) : user.name ? (
                                <div className="w-full h-full flex items-center justify-center bg-primary text-white font-semibold">
                                  {user.name.charAt(0).toUpperCase()}
                                </div>
                              ) : (
                                <UserCircle2 className="w-full h-full text-gray-400 p-1" />
                              )}
                            </div>
                            <div>
                              <div className="font-semibold">{user.name}</div>
                              <div className="text-xs text-gray-500">
                                @{user.username}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="p-2">{user.email}</td>
                        <td className="p-2">{user.role}</td>
                        <td className="p-2">{user.about || "_"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* pagination */}
            <div className="flex items-center justify-between mt-4">
              {/* <div>
                {t("Showing")} {pageIndex + 1}
              </div> */}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  disabled={pageIndex === 0}
                  onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  {t("Prev")}
                </button>
                <div>
                  {t("Page")} {pageIndex + 1}
                </div>
                <button
                  disabled={users.length < 12}
                  onClick={() => setPageIndex((p) => p + 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  {t("Next")}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
