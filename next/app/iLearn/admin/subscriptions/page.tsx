"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@redux/store";
import { usePathname } from "next/navigation";
import { fetchStudents, updateOtherUserField } from "@redux/slices/userSlice";
import Link from "next/link";

export const pricingPlans = [
  {
    title: "Basic",
    price: 40000,
    description: "Access all courses with limited features.",
  },
  {
    title: "Pro",
    price: 120000,
    description: "Access all courses and premium features.",
  },
  {
    title: "Single Course",
    price: 20000,
    description: "Purchase a single course.",
  },
];

const AdminSubscriptions = () => {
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

  const formatNumber = (value: string | number) => {
    const num = String(value).replace(/,/g, "");
    return !isNaN(Number(num)) && num.trim() !== ""
      ? Number(num).toLocaleString("en-US")
      : value;
  };

  return (
    <div className="sm:p-3 px-0 py-4 max-w-5xl w-full mx-auto">
      <h1 className="text-2xl font-bold mb-6">Manage Student Subscriptions</h1>

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300 text-sm">
          <thead>
            <tr className="bg-gray-100 dark:bg-opacityPrimary">
              <th className="border p-2 w-10">#</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Fees</th>
              <th className="border p-2">Plan</th>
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
                      <Link href={`/iLearn/profile/${student.username}`}>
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
                          e.target.value = formatNumber(num).toString();
                        }}
                      />
                    </td>
                    <td className="border p-0">
                      <select
                        className="border p-2 rounded w-full dark:bg-opacityPrimary"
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
                          <option key={plan.title} value={plan.title}>
                            {plan.title} Plan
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
          Previous
        </button>
        <span>Page {pageIndex + 1}</span>
        <button
          disabled={students.length < 12}
          className="px-3 py-1 bg-primary rounded disabled:opacity-50 disabled:dark:text-black"
          onClick={() => setPageIndex((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminSubscriptions;
