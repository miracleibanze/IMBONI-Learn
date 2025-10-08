"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDebouncedCallback } from "use-debounce";
import { useTranslation } from "@/hooks/useTranslation";
import Image from "next/image";
import PopupModal from "@/components/designs/PopupModal";
import { Progress } from "@/components/UI/CoursesElements";
import { UserCircle2 } from "lucide-react";

type RankedUser = {
  _id: string;
  name: string;
  username: string;
  picture?: string;
  finalScore: number;
  modulesPercent: number;
  avgQuiz: number;
  completedCoursesCount: number;
  totalCoursesCount: number;
  rankOffset: number;
  role: string;
  email?: string;
  createdAt: string;
  progress?: any[];
  quizzes?: any[];
  _computed?: {
    avgQuiz: number;
    totalQuizzes: number;
  };
};

export default function RankingPage() {
  const { t } = useTranslation?.("rankings") ?? { t: (k: string) => k };
  const [users, setUsers] = useState<RankedUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit] = useState(12);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<
    "score" | "modules" | "quizzes" | "completed"
  >("score");
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userDetail, setUserDetail] = useState<RankedUser | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounced search
  const debounced = useDebouncedCallback((val: string) => {
    setPage(0);
    fetchUsers(0, val, sort);
  }, 350);

  useEffect(() => {
    fetchUsers(page, search, sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sort]);

  function fetchUsers(p: number, q = search, s = sort) {
    setLoading(true);
    setError(null);
    axios
      .get("/api/rankings", { params: { page: p, limit, search: q, sort: s } })
      .then((res) => {
        setUsers(res.data.users || []);
        setTotal(res.data.total || 0);
      })
      .catch((err) => {
        console.error("fetchUsers error", err);
        setError("Failed to load rankings.");
      })
      .finally(() => setLoading(false));
  }

  function onSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    debounced(e.target.value);
  }

  async function openUserDetail(id: string) {
    setSelectedUserId(id);
    setDetailLoading(true);
    try {
      const res = await axios.get(`/api/rankings/${id}`);
      setUserDetail(res.data.user);
    } catch (err) {
      console.error(err);
      setUserDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() {
    setSelectedUserId(null);
    setUserDetail(null);
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex items-center justify-between my-6 flex-wrap gap-6">
        <h1 className="text-2xl font-bold">{t("Rankings")}</h1>
        <div className="flex gap-3 flex-wrap">
          <input
            placeholder={t("Search name or username...")}
            value={search}
            onChange={onSearchChange}
            className="w-md py-2 px-4 text-right rounded dark:bg-opacityPrimary"
          />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as any);
              setPage(0);
            }}
            className="border p-2 rounded dark:bg-primary dark:text-black"
          >
            <option value="score">{t("Overall Score")}</option>
            <option value="modules">{t("Module Progress")}</option>
            <option value="quizzes">{t("Quiz Performance")}</option>
            <option value="completed">{t("Completed Courses")}</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-white/5 border rounded shadow p-4">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            {t("Loading...")}
          </div>
        ) : error ? (
          <div className="py-8 text-center text-red-600">{error}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">#</th>
                    <th className="p-2">{t("User")}</th>
                    <th className="p-2">{t("Score")}</th>
                    <th className="p-2">{t("Modules %")}</th>
                    <th className="p-2">{t("Avg Quiz %")}</th>
                    <th className="p-2">{t("Completed Courses")}</th>
                    <th className="p-2">{t("Actions")}</th>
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
                    users.map((u) => (
                      <tr
                        key={u._id}
                        onClick={() => openUserDetail(u._id)}
                        className="border-b hover:bg-gray-50 dark:hover:bg-opacityPrimary"
                      >
                        <td className="p-2">{u.rankOffset}</td>
                        <td className="p-2 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100">
                            {u.picture ? (
                              <Image
                                src={u.picture}
                                width={40}
                                height={40}
                                alt={u.name}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-sm text-gray-600">
                                {u.name?.charAt(0) || "U"}
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold">{u.name}</div>
                            <div className="text-xs text-gray-500">
                              @{u.username}
                            </div>
                          </div>
                        </td>
                        <td className="p-2 font-semibold">
                          {u.finalScore?.toFixed(2) ?? "0.00"}
                        </td>
                        <td className="p-2">
                          {u.modulesPercent?.toFixed(2) ?? "0.00"}%
                        </td>
                        <td className="p-2">
                          {u.avgQuiz?.toFixed(2) ?? "0.00"}%
                        </td>
                        <td className="p-2">
                          {u.completedCoursesCount}/{u.totalCoursesCount}
                        </td>
                        <td className="p-2">
                          <button
                            onClick={() => openUserDetail(u._id)}
                            className="px-3 py-1 bg-primary text-white rounded"
                          >
                            {t("View")}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* pagination */}
            <div className="flex items-center justify-between mt-4">
              <div>
                {t("Showing")} {Math.min((page + 1) * limit, total)} {t("of")}{" "}
                {total}
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  {t("Prev")}
                </button>
                <div>
                  {t("Page")} {page + 1}
                </div>
                <button
                  disabled={(page + 1) * limit >= total}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  {t("Next")}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Detail modal */}
      <PopupModal visible={!!selectedUserId} onClose={closeDetail}>
        <div className="bg-white dark:bg-black rounded-md w-full max-w-3xl p-4 relative">
          {detailLoading ? (
            <div className="py-12 text-center">{t("Loading...")}</div>
          ) : userDetail ? (
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100">
                  {userDetail?.picture ? (
                    <Image
                      src={userDetail.picture}
                      width={64}
                      height={64}
                      alt={userDetail.name}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                  ) : userDetail?.name ? (
                    <div className="w-16 h-16 flex items-center justify-center rounded-md bg-primary text-white font-semibold text-lg">
                      {userDetail.name.charAt(0).toUpperCase()}
                    </div>
                  ) : (
                    <UserCircle2 className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-semibold">{userDetail.name}</h3>
                  <div className="text-sm text-gray-500">
                    @{userDetail.username}
                  </div>
                  <div className="text-xs text-gray-400">
                    Joined:{" "}
                    {new Date(userDetail.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 border rounded">
                  <h4 className="font-semibold mb-2">{t("Course Progress")}</h4>
                  {userDetail.progress?.length ? (
                    <ul className="space-y-2 max-h-64 overflow-auto">
                      {userDetail.progress.map((p: any) => (
                        <li key={p.courseId} className="text-sm">
                          <div className="flex justify-between">
                            <div className="font-medium">
                              {p.courseName || p.courseId}
                            </div>
                            <div className="text-xs text-gray-500">
                              {p.completionPercent ??
                                (p.completedModules && p.totalModules
                                  ? Math.round(
                                      (p.completedModules / p.totalModules) *
                                        100
                                    )
                                  : 0)}
                              %
                            </div>
                          </div>
                          <Progress
                            value={
                              p.completionPercent ??
                              (p.completedModules && p.totalModules
                                ? Math.round(
                                    (p.completedModules / p.totalModules) * 100
                                  )
                                : 0)
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-sm italic text-gray-500">
                      {t("No progress yet.")}
                    </div>
                  )}
                </div>

                <div className="p-3 border rounded">
                  <h4 className="font-semibold mb-2">{t("Quizzes")}</h4>
                  <div className="text-sm">
                    {t("Avg Quiz")}: {userDetail._computed?.avgQuiz ?? "0.00"}%
                    ({userDetail._computed?.totalQuizzes ?? 0} {t("quizzes")})
                  </div>
                  <div className="mt-3 max-h-64 overflow-auto">
                    {userDetail.quizzes?.length ? (
                      <ul className="space-y-2 text-sm">
                        {userDetail.quizzes.map((q: any, i: number) => (
                          <li key={i} className="flex justify-between">
                            <div>{q.quizName || `Quiz ${i + 1}`}</div>
                            <div>
                              {q.totalQuestions
                                ? Math.round(
                                    (q.score / q.totalQuestions) * 10000
                                  ) / 100
                                : q.score}
                              %
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-sm italic text-gray-500">
                        {t("No quizzes.")}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* extra info */}
              <div className="mt-4 text-xs text-gray-500">
                <div>
                  {t("Role")}: {userDetail.role}
                </div>
                {userDetail.email && <div>Email: {userDetail.email}</div>}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-gray-600">
              {t("Could not load user detail.")}
            </div>
          )}
        </div>
      </PopupModal>
    </div>
  );
}
