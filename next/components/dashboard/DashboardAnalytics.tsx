"use client";

import { LoadingIcon } from "@/app/loading";
import formatNumber from "@/features/formatNumber";
import { useTranslation } from "@/hooks/useTranslation";
import { FC, useEffect } from "react";
import { BookOpen, DollarSign, Users, Workflow } from "lucide-react";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { fetchAnalytics } from "@/redux/slices/AnalyticsSlice";
import { AppDispatch, RootState } from "@/redux/store";
import Link from "@/node_modules/next/link";

export const DashboardAnalytics: FC = () => {
  const { t } = useTranslation();
  const { data } = useSelector((state: RootState) => state.analytics);
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();

  const statCards = [
    {
      label: t("Analytics.totalCourses"),
      value: data?.summary.totals.courses,
      icon: BookOpen,
      iconBg: "bg-sky-500",
      comment: t("Analytics.lastYear"),
      link: "/iLearn/admin/management/courses",
    },
    {
      label: t("Analytics.enrolledStudents"),
      value: data?.summary.totals.students,
      icon: Users,
      bg: "bg-purple-50 dark:bg-purple-800/50",
      iconBg: "bg-purple-500",
      comment: t("Analytics.activelyStudying"),
      link: "/iLearn/admin/management/users",
    },
    {
      label: t("Analytics.revenue"),
      value: data?.summary.users.totalFees,
      icon: DollarSign,
      iconBg: "bg-emerald-500",
      comment: t("Analytics.totalFees"),
      isCurrency: true,
      link: "/iLearn/admin/subscriptions",
    },
    {
      label: t("Analytics.allAssignments"),
      value: data?.summary.totals.assignments,
      icon: Workflow,
      iconBg: "bg-amber-500",
      comment: t("Analytics.thisMonth"),
      link: "/iLearn/admin/management/courses",
    },
  ];

  useEffect(() => {
    if (!data) dispatch(fetchAnalytics());
  }, [dispatch, pathname, data]);

  return (
    <>
      {statCards.map((card, idx) => (
        <Link href={card.link}>
          <div
            key={idx}
            className={`shadow-md shadow-darkPrimary flex-1 w-full max-md:min-w-[230px] rounded-lg p-5 bg-white dark:bg-opacityPrimary col-span-1 hover:-translate-y-1 transition-transform duration-200 dark:border border-white/50 relative ${
              idx === 3 ? "max-xl:lg:col-span-2 max-h-40" : ""
            }`}
          >
            <div className="flex justify-between mb-6">
              <div className="flex-0">
                <p className="body-2 font-semibold text-gray-500 dark:text-zinc-100">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-darkPrimary dark:text-secondary">
                  {card.value ? (
                    card.isCurrency ? (
                      `$${formatNumber(card.value)}`
                    ) : (
                      formatNumber(card.value)
                    )
                  ) : (
                    <LoadingIcon className="flex" />
                  )}
                </p>
              </div>
              <div
                className={`w-14 h-14 ${card.iconBg} rounded-full flex-center`}
              >
                <card.icon className="w-full h-full p-4 flex-0" size={30} />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-zinc-300">
              {card.comment}
            </p>
          </div>
        </Link>
      ))}
    </>
  );
};
