"use client";

import { FC, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { usePathname } from "next/navigation";
import { fetchStudents, updateOtherUserField } from "@/redux/slices/userSlice";
import Link from "next/link";
import Image from "next/image";
import { UserCircle2Icon } from "lucide-react";
import formatNumber from "@/features/formatNumber";
import { useTranslation } from "@/hooks/useTranslation";
import { LoadingIcon } from "@/app/loading";

export default function Page() {
  const pricingPlans = [
    { title: "pricing.basic", value: "basic" },
    { title: "pricing.pro", value: "pro" },
    { title: "pricing.course", value: "course" },
  ];

  const { t } = useTranslation("subscriptions");
  const { students, loading } = useSelector(
    (state: RootState) => state.user.allUsers
  );
  const [studentsList, setStudentsList] = useState(students);
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const [pageIndex, setPageIndex] = useState(0);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchStudents({ index: pageIndex }));
  }, [pageIndex, dispatch, pathname]);

  useEffect(() => {
    setStudentsList(students);
  }, [students]);

  const updateSubscription = async (
    userId: string,
    value: string | number,
    field: string
  ) => {
    setUpdateError(null);
    try {
      await dispatch(
        updateOtherUserField({ updates: { [field]: value }, userId })
      ).unwrap();
    } catch (error) {
      setUpdateError(
        typeof error === "string" ? error : "Unable to update subscription."
      );
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto text-white">
      <h1 className="text-2xl font-bold mb-6">{t("title")}</h1>
      {updateError && (
        <p role="alert" className="mb-4 text-red-500">
          {updateError}
        </p>
      )}

      <div className="border rounded shadow p-4 relative">
        {loading && (
          <p className="absolute inset-0 flex items-center justify-center bg-black/70 z-30">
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
                    <th className="p-2">{t("name")}</th>
                    <th className="p-2">{t("email")}</th>
                    <th className="p-2">{t("fees")}</th>
                    <th className="p-2">{t("plan")}</th>
                  </tr>
                </thead>
                <tbody>
                  {studentsList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-6 text-center italic text-gray-600"
                      >
                        {t("No users found.")}
                      </td>
                    </tr>
                  ) : (
                    studentsList.map((student, index) => (
                      <tr
                        key={student._id + index}
                        className="border-b hover:bg-gray-50 dark:hover:bg-opacityPrimary"
                      >
                        <td className="p-2">{pageIndex * 12 + index + 1}.</td>
                        <td className="p-2">
                          <Link
                            href={`${pathname}/${student.username}`}
                            className="flex items-center gap-3"
                          >
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100">
                              {student.picture ? (
                                <Image
                                  src={student.picture}
                                  width={40}
                                  height={40}
                                  alt={student.name || "profile"}
                                  className="object-cover w-full h-full"
                                />
                              ) : student.name ? (
                                <div className="w-full h-full flex items-center justify-center bg-primary text-white font-semibold">
                                  {student.name.charAt(0).toUpperCase()}
                                </div>
                              ) : (
                                <UserCircle2Icon className="w-full h-full text-gray-400 p-1" />
                              )}
                            </div>
                            <div>
                              <div className="font-semibold">
                                {student.name}
                              </div>
                              <div className="text-xs text-gray-500">
                                @{student.username}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="p-2">{student.email}</td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={student.fees}
                            className="w-full p-2 text-right rounded bg-gray-800 text-white"
                            onChange={(e) => {
                              const raw = e.target.value.replace(/,/g, "");
                              setStudentsList((prev) =>
                                prev.map((item: any) =>
                                  item._id === student._id
                                    ? { ...item, fees: raw }
                                    : item
                                )
                              );
                            }}
                            onBlur={(e) => {
                              const num = Number(e.target.value.replace(/,/g, ""));
                              if (!Number.isFinite(num) || num < 0) {
                                setUpdateError("Fees must be a non-negative number.");
                                setStudentsList(students);
                                return;
                              }
                              updateSubscription(student._id, num, "fees");
                              e.target.value = formatNumber(num);
                            }}
                          />
                        </td>
                        <td className="p-2">
                          <select
                            className="border p-2 rounded w-full bg-gray-800 text-white"
                            value={student.subscriptionPlan}
                            onChange={(e) =>
                              updateSubscription(
                                student._id,
                                e.target.value,
                                "subscriptionPlan"
                              )
                            }
                          >
                            {pricingPlans.map((plan) => (
                              <option key={plan.value} value={plan.value}>
                                {t(plan.title)}
                              </option>
                            ))}
                          </select>
                        </td>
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
                  disabled={studentsList.length < 12}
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
