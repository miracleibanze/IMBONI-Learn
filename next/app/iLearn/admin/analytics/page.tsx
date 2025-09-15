"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@redux/store";
import { fetchAnalytics } from "@redux/slices/AnalyticsSlice";
import { notFound, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  BookOpen,
  FileText,
  Users,
  Star,
  DollarSign,
  Workflow,
  Newspaper,
  LogIn,
  TrendingUp,
  BarChart3,
  Target,
  Clock,
  Bookmark,
} from "lucide-react";
import formatNumber from "@features/formatNumber";
import {
  CourseStatusChart,
  UsersDistributionChart,
  RevenueChart,
  CoursesLineChart,
  AdminDashboardChart,
  StarRating,
} from "@components/UI/Charts";
import { LoadingCircle, LoadingIcon } from "@app/loading";
import Error from "@app/error";
import ErrorBox from "@components/ErrorBox";
import { useTranslation } from "@hooks/useTranslation";

export default function CourseAnalyticsPage() {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const {
    data: analytics,
    loading,
    error,
  } = useSelector((state: RootState) => state.analytics);
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user.role !== "admin") {
      notFound();
      return;
    }
    if (!analytics) dispatch(fetchAnalytics());
  }, [dispatch, pathname, session, analytics]);

  const statCards = [
    {
      label: t("Analytics.totalCourses"),
      value: analytics?.summary.totals.courses,
      icon: BookOpen,
      bg: "bg-sky-50 dark:bg-sky-800/50",
      iconBg: "bg-sky-500",
      comment: t("Analytics.allTimeCourses"),
    },
    {
      label: t("Analytics.publishedCourses"),
      value: analytics?.courses.status.published,
      icon: FileText,
      bg: "bg-emerald-50 dark:bg-emerald-800/50",
      iconBg: "bg-emerald-500",
      comment: `${
        analytics?.courses.status.publishedPercentage?.toFixed(1) || 0
      }% ${t("Analytics.ofTotal")}`,
    },
    {
      label: t("Analytics.draftCourses"),
      value: analytics?.courses.status.draft,
      icon: FileText,
      bg: "bg-amber-50 dark:bg-amber-800/50",
      iconBg: "bg-amber-500",
      comment: `${(
        100 - (analytics?.courses.status.publishedPercentage || 0)
      ).toFixed(1)}% ${t("Analytics.ofTotal")}`,
    },
    {
      label: t("Analytics.totalStudents"),
      value: analytics?.summary.totals.students,
      icon: Users,
      bg: "bg-purple-50 dark:bg-purple-800/50",
      iconBg: "bg-purple-500",
      comment: t("Analytics.enrolledAcrossAllCourses"),
    },
    {
      label: t("Analytics.totalUsers"),
      value: analytics?.summary.totals.users,
      icon: Users,
      bg: "bg-indigo-50 dark:bg-indigo-800/50",
      iconBg: "bg-indigo-500",
      comment: t("Analytics.platformUsers"),
    },
    {
      label: t("Analytics.totalAssignments"),
      value: analytics?.summary.totals.assignments,
      icon: Workflow,
      bg: "bg-blue-50 dark:bg-blue-800/50",
      iconBg: "bg-blue-500",
      comment: t("Analytics.allAssignments"),
    },
    {
      label: t("Analytics.emailSubscribers"),
      value: analytics?.summary.users.emailUpdatesEnabled,
      icon: Newspaper,
      bg: "bg-pink-50 dark:bg-pink-800/50",
      iconBg: "bg-pink-500",
      comment: t("Analytics.newsletterSubscribers"),
    },
    {
      label: t("Analytics.totalSessions"),
      value: analytics?.summary.users.totalSessions,
      icon: LogIn,
      bg: "bg-teal-50 dark:bg-teal-800/50",
      iconBg: "bg-teal-500",
      comment: t("Analytics.allUserLogins"),
    },
    {
      label: t("Analytics.basicUsers"),
      value: analytics?.summary.users.basic,
      icon: Users,
      bg: "bg-green-50 dark:bg-green-800/50",
      iconBg: "bg-green-500",
      comment: t("Analytics.freeTierUsers"),
    },
    {
      label: t("Analytics.proUsers"),
      value: analytics?.summary.users.pro,
      icon: Target,
      bg: "bg-orange-50 dark:bg-orange-800/50",
      iconBg: "bg-orange-500",
      comment: t("Analytics.premiumSubscribers"),
    },
    {
      label: t("Analytics.newUsersMonth"),
      value: analytics?.summary.users.newThisMonth,
      icon: TrendingUp,
      bg: "bg-red-50 dark:bg-red-800/50",
      iconBg: "bg-red-500",
      comment: t("Analytics.recentSignups"),
    },
    {
      label: t("Analytics.totalRevenue"),
      value: analytics?.summary.users.totalFees,
      icon: DollarSign,
      bg: "bg-lime-50 dark:bg-lime-800/50",
      iconBg: "bg-lime-500",
      comment: `$${formatNumber(analytics?.summary.users.totalFees || 0)}`,
      isCurrency: true,
    },
  ];

  if (loading) return <LoadingCircle />;
  if (error) return <Error />;

  return (
    <div className="py-6 lg:px-6 px-2 max-w-7xl w-full mx-auto relative">
      <h3 className="h3 font-bold mb-8 text-primary dark:text-lightPrimary flex items-center">
        <BarChart3 className="mr-3" />
        {t("Analytics.platformAnalyticsDashboard")}
      </h3>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className={`shadow-md rounded-lg p-5 ${card.bg} hover:-translate-y-1 transition-transform duration-200 dark:border border-white/50 shadow-primary`}
          >
            <div className="flex justify-between mb-4">
              <div className="">
                <p className="body-2 font-semibold text-gray-500 dark:text-primary">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white">
                  {card.isCurrency && "$"}
                  {card.value ? formatNumber(card.value) : 0}
                </p>
              </div>
              <div
                className={`w-12 h-12 ${card.iconBg} rounded-full flex-center flex-0`}
              >
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-zinc-300">
              {card.comment}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <CourseStatusChart
          published={analytics?.courses.status.published || 0}
          draft={analytics?.courses.status.draft || 0}
        />
        <UsersDistributionChart
          basic={analytics?.summary.users.basic || 0}
          pro={analytics?.summary.users.pro || 0}
          newThisMonth={analytics?.summary.users.newThisMonth || 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <RevenueChart
          revenuePerCourse={analytics?.insights.revenuePerCourse || 0}
          revenuePerUser={analytics?.summary.users.avgFeePerUser || 0}
        />

        <div className="bg-white dark:bg-white/5 border dark:border-white/50 shadow-md shadow-primary rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold mb-4 flex items-center justify-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />{" "}
            {t("Analytics.averageCourseRating")}
          </h2>

          <StarRating
            rating={analytics?.courses.engagement.averageRating || 0}
            size={8}
          />

          <p className="text-4xl font-bold text-yellow-500 mt-4 mb-2">
            {analytics?.courses.engagement.averageRating?.toFixed(2) || "0.00"}
            <span className="text-2xl text-gray-500 dark:text-gray-400">
              /5.0
            </span>
          </p>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("Analytics.basedOnAllCourseRatings")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 mb-8">
        <CoursesLineChart data={analytics?.courses.monthlyCreation || []} />
      </div>

      <div className="grid grid-cols-1 gap-6 mb-8">
        <AdminDashboardChart
          data={analytics?.assignments.monthlyCreation || []}
        />
      </div>

      {/* Engagement Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Example card using t() */}
        <div className="bg-white dark:bg-white/5 border dark:border-white/50 shadow-md shadow-primary rounded-lg p-5 text-center">
          <div className="w-12 h-12 bg-blue-500 rounded-full flex-center mx-auto mb-3">
            <Users className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-semibold text-gray-800 dark:text-white">
            {t("Analytics.avgStudentsPerCourse")}
          </h3>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {analytics?.courses.engagement.avgStudentsPerCourse?.toFixed(1) ||
              "0"}
          </p>
        </div>
        {/* Repeat for other engagement metrics... */}
      </div>

      {error && <ErrorBox message={t("Analytics.failedToLoadAnalytics")} />}
    </div>
  );
}

export const DashboardAnalytics = () => {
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
    },
    {
      label: t("Analytics.enrolledStudents"),
      value: data?.summary.totals.students,
      icon: Users,
      bg: "bg-purple-50 dark:bg-purple-800/50",
      iconBg: "bg-purple-500",
      comment: t("Analytics.activelyStudying"),
    },
    {
      label: t("Analytics.revenue"),
      value: data?.summary.users.totalFees,
      icon: DollarSign,
      iconBg: "bg-emerald-500",
      comment: t("Analytics.totalFees"),
      isCurrency: true,
    },
    {
      label: t("Analytics.allAssignments"),
      value: data?.summary.totals.assignments,
      icon: Workflow,
      iconBg: "bg-amber-500",
      comment: t("Analytics.thisMonth"),
    },
  ];

  useEffect(() => {
    if (!data) dispatch(fetchAnalytics());
  }, [dispatch, pathname, data]);

  return (
    <>
      {statCards.map((card, idx) => (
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
      ))}
    </>
  );
};
