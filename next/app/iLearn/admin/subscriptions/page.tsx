"use client";

import { FC, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { usePathname } from "next/navigation";
import { fetchStudents, updateOtherUserField } from "@/redux/slices/userSlice";
import Link from "next/link";
import formatNumber from "@/features/formatNumber";
import { LoadingCircle, LoadingIcon } from "@/app/loading";
import Container from "@/components/designs/Container";
import { useTranslation } from "@/hooks/useTranslation";

export default function Page() {
  const pricingPlans = [
    {
      title: "pricing.basic", // ✅ i18n key
      value: "basic",
      price: 40000,
      description: "pricing.basicDescription",
    },
    {
      title: "pricing.pro",
      value: "pro",
      price: 120000,
      description: "pricing.proDescription",
    },
    {
      title: "pricing.course",
      value: "course",
      price: 20000,
      description: "pricing.courseDescription",
    },
  ];
  const { t } = useTranslation("subscriptions"); // ✅ namespace
  const { students, loading } = useSelector(
    (state: RootState) => state.user.allUsers
  );
  const [studentsList, setStudentsList] = useState(students);
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchStudents({ index: pageIndex }));
  }, [pageIndex, dispatch, pathname]);

  useEffect(() => {
    setStudentsList(students);
  }, [students]);

  const updateSubscription = (
    userId: string,
    value: string | number,
    field: string
  ) => {
    dispatch(
      updateOtherUserField({
        updates: { [field]: value },
        userId,
      })
    );
  };

  return (
    <div className="p-4 max-w-5xl w-full mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        {t("title")} {/* ✅ Manage Student Subscriptions */}
      </h1>
      {loading && (
        <p className="absolute inset-0 flex items-center justify-center bg-black/70 z-50">
          <LoadingIcon />
        </p>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300 text-sm">
          <thead>
            <tr className="bg-gray-100 dark:bg-opacityPrimary">
              <th className="border p-2 w-10">#</th>
              <th className="border p-2">{t("name")}</th>
              <th className="border p-2">{t("email")}</th>
              <th className="border p-2">{t("fees")}</th>
              <th className="border p-2">{t("plan")}</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="border p-2 text-gray-400">...</td>
                    <td className="border p-2 bg-gray-200/50">&nbsp;</td>
                    <td className="border p-2 bg-gray-200/50">&nbsp;</td>
                    <td className="border p-2 bg-gray-200/50">&nbsp;</td>
                    <td className="border p-2 bg-gray-200/50">&nbsp;</td>
                  </tr>
                ))
              : studentsList.map((student: any, index) => (
                  <tr key={student._id}>
                    <td className="border p-2">
                      {pageIndex * 12 + index + 1}.
                    </td>
                    <td className="border p-2 text-sky-600 dark:text-sky-400 hover:underline">
                      <Link href={`${pathname}/${student.username}`}>
                        {student.name}
                      </Link>
                    </td>
                    <td className="border p-2">{student.email}</td>
                    <td className="border p-0">
                      <input
                        type="string"
                        value={student.fees}
                        className="w-full p-2 text-right rounded dark:bg-opacityPrimary"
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
                          const num = parseInt(
                            e.target.value.replace(/,/g, "")
                          );
                          updateSubscription(student._id, num, "fees");
                          e.target.value = formatNumber(num);
                        }}
                      />
                    </td>
                    <td className="border p-0">
                      <select
                        className="border p-2 rounded w-full dark:bg-opacityPrimary dark:text-black"
                        value={student.value}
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
                ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-between items-center">
        <button
          disabled={pageIndex === 0}
          className="px-3 py-1 bg-primary rounded disabled:opacity-50 disabled:dark:text-black"
          onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
        >
          {t("previous")}
        </button>
        <span>
          {t("page")} {pageIndex + 1}
        </span>
        <button
          disabled={students.length < 12}
          className="px-3 py-1 bg-primary rounded disabled:opacity-50 disabled:dark:text-black"
          onClick={() => setPageIndex((p) => p + 1)}
        >
          {t("next")}
        </button>
      </div>
    </div>
  );
}
