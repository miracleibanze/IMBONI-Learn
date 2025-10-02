"use client";

import { FC, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Crown,
  Loader,
  Star,
  TrendingUp,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { fetchAnalytics } from "@/redux/slices/AnalyticsSlice";

import Announcements from "@/components/dashboard/Announcements";
import PopularCourses from "@/components/dashboard/PopularCourses";
import Assignments from "@/components/dashboard/Assignments";
import {
  UsersDistributionChart,
  CoursesLineChart,
  CourseStatusChart,
} from "@/components/UI/Charts";
import Link from "next/link";
import Image from "next/image";
import { logoEyeImage } from "@/assets";
import { useTranslation } from "@/hooks/useTranslation";
import { DashboardAnalytics } from "@/components/dashboard/DashboardAnalytics";

export default function Page() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.user);
  const analytics = useSelector((state: RootState) => state.analytics.data);
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation("Dashboard");

  useEffect(() => {
    if (!session?.user) return; // No user yet
    if (session.user.role !== "admin") return;
    if (analytics) return; // Already fetched

    dispatch(fetchAnalytics());
  }, [session?.user?.id, session?.user?.role, analytics, dispatch]);

  if (!session?.user) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <Loader className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  // 🔹 Personalized data
  const daysSinceJoining = useMemo(
    () =>
      session.user.lastActive
        ? Math.floor(
            (Date.now() - new Date(session.user.lastActive).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        : 0,
    [session.user.lastActive]
  );

  const getWelcomeMessage = () => {
    const { role } = session.user;
    if (daysSinceJoining === 0)
      return t("welcomeMessageNew", {
        role,
        action: getAction(role) as string,
      });
    if (daysSinceJoining < 7) return t("welcomeMessageWeek", { role });
    if (daysSinceJoining < 30)
      return t("welcomeMessageMonth", {
        roleMessage: getRoleMessage(role) as string,
      });
    return t("welcomeMessageLong", { role });
  };

  const getAction = (role: string) => {
    if (role === "admin") return t("managePlatform");
    if (role === "instructor") return t("inspireMinds");
    return t("continueJourney");
  };

  const getRoleMessage = (role: string) => {
    if (role === "admin") return t("steeringSuccess");
    if (role === "instructor") return t("shapingFutures");
    return t("continueJourney");
  };

  const highestProgress = useMemo(() => {
    if (!user?.progress?.length) return 0;

    // Filter out courses with 100% completion
    const filtered = user.progress.filter(
      (course) =>
        course.totalModules > 0 &&
        (course.completedModules / course.totalModules) * 100 < 100
    );

    if (!filtered.length) return 0; // if all are 100% or invalid

    return Math.max(
      ...filtered.map(
        (course) => (course.completedModules / course.totalModules) * 100
      )
    );
  }, [user?.progress]);

  const StatCard = ({ label, value }: { label: string; value: string }) => (
    <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 dark:bg-black/20">
      <p className="text-sm text-white/80">{label}</p>
      <p className="font-semibold capitalize">{value}</p>
    </div>
  );

  const AdminAnalytics = ({ analytics }: { analytics: any }) => {
    const { t } = useTranslation("Dashboard");
    return (
      <div className="py-6 max-w-full md:grid xl:grid-cols-4 lg:grid-cols-3 grid-cols-2 gap-6 relative overflow-hidden h-min flex flex-wrap px-1">
        <DashboardAnalytics />

        {/* Users & Status */}
        <div className="xl:col-span-2 lg:col-span-1 max-xl:lg:row-span-3 col-span-2 flex-1 min-w-full">
          <div className="xl:grid grid-cols-2 flex lg:flex-col gap-6 mb-6 flex-wrap">
            <UsersDistributionChart
              basic={analytics?.summary.users.basic || 0}
              pro={analytics?.summary.users.pro || 0}
              newThisMonth={analytics?.summary.users.newThisMonth || 0}
            />
            <CourseStatusChart
              published={analytics?.courses.status.published || 0}
              draft={analytics?.courses.status.draft || 0}
            />
          </div>
          <Link href={`/iLearn/admin/analytics`} className="max-xl:hidden">
            <button className="button bg-primary text-white">
              {t("moreAnalytics")}
            </button>
          </Link>
        </div>

        {/* Courses line chart */}
        <div className="flex flex-col gap-6 col-span-2 max-sm:w-full flex-1 row-span-2">
          <CoursesLineChart data={analytics?.courses.monthlyCreation || []} />
          <Link href={`/iLearn/admin/analytics`} className="xl:hidden">
            <button className="button bg-primary text-white">
              {t("moreAnalytics")}
            </button>
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* 🔹 Enhanced Header */}
      <header
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary to-darkPrimary dark:from-gray-800 dark:via-gray-700 dark:to-gray-950 py-6 px-4 sm:p-8 mb-8 shadow-2xl mt-6"
        style={{
          background: `linear-gradient(135deg, var(--color-primary) 0%, color-mix(in srgb, var(--color-primary) 80%, transparent 20%) 50%, var(--color-darkPrimary) 100%)`,
        }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent dark:from-black/10" />

        {/* Content */}
        <div className="relative z-10 text-white">
          <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center">
            {t("welcome", { name: session.user.name })}
            {session?.user.subscriptionPlan === "pro" && (
              <Crown className="ml-3 fill-yellow-500 stroke-yellow-500 w-6 h-6" />
            )}
          </h1>

          <p className="text-white/90 dark:text-blue-200 text-lg mb-4 flex items-center">
            <Star className="w-5 h-5 mr-2" />
            {getWelcomeMessage()}
          </p>

          {/* Stats */}
          <div className="flex flex-wrap gap-3 mb-6">
            <StatCard label={t("role") as string} value={session.user.role} />
            {session.user.role === "student" && (
              <StatCard
                label={t("plan") as string}
                value={session.user.subscriptionPlan || (t("free") as string)}
              />
            )}
            {daysSinceJoining > 0 && (
              <StatCard
                label={t("daysActive") as string}
                value={`${daysSinceJoining}+`}
              />
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col md:flex-row lg:justify-between gap-4 flex-wrap lg:right-0 lg:top-20">
            <Link
              href={
                session.user.role === "student"
                  ? "/iLearn/courses"
                  : `/iLearn/${session.user.role}/courses`
              }
            >
              <button className="bg-white text-primary hover:bg-primary hover:text-secondary px-4 sm:py-2 py-1 rounded-lg font-semibold flex items-center transition-all duration-200 transform hover:-translate-y-1 shadow-lg dark:bg-white dark:text-darkPrimary">
                <BookOpen className="mr-2 w-5 h-5" />
                {t("browseCourses")}
                <ArrowRight className="ml-2 w-4 h-4" />
              </button>
            </Link>

            {session.user.role === "student" && (
              <Link href="/iLearn/upgrade">
                <button className="border-2 border-white/30 text-white hover:bg-white/10 px-4 sm:py-2 py-1 rounded-lg font-semibold flex items-center transition-all duration-200 backdrop-blur-sm dark:border-white/50 dark:hover:bg-gray-700">
                  <TrendingUp className="mr-2 w-5 h-5" />
                  {session.user.subscriptionPlan === "pro"
                    ? t("learnAboutPlan")
                    : t("upgradePlan")}
                </button>
              </Link>
            )}
          </div>

          {/* Progress for students */}
          {session.user.role === "student" && (
            <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-xl p-4 dark:bg-black/20">
              <div className="flex justify-between items-center mb-2">
                <span className="text-white/90">{t("learningProgress")}</span>
                <span className="font-semibold">{highestProgress}%</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2.5 dark:bg-black/30">
                <div
                  className="bg-secondary h-2.5 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${highestProgress}%` }}
                />
              </div>
              <p className="text-white/80 text-sm mt-2">
                {t("continueJourney")}
              </p>
            </div>
          )}
        </div>

        {/* Decorative logo */}
        <Image
          src={logoEyeImage}
          alt="IMBONI Learn Platform"
          width={280}
          height={280}
          className="absolute bottom-0 right-0 opacity-20 md:opacity-30 lg:opacity-40 xl:opacity-50 transform translate-x-12 translate-y-8 w-40 h-40 md:w-56 md:h-56 lg:w-64 lg:h-64"
        />
      </header>

      {/* 🔹 Main Content */}
      {session.user.role === "admin" ? (
        <AdminAnalytics analytics={analytics} />
      ) : (
        <div className="py-6 max-w-full h-min lg:grid grid-cols-3 flex flex-col gap-6 px-1">
          <Announcements session={session.user} />
          <Assignments session={session.user} />
        </div>
      )}

      <div className="xl:col-span-4 lg:col-span-3 sm:col-span-2 col-span-1 flex flex-col gap-6 mt-12 px-1">
        <PopularCourses session={session.user} />
      </div>
    </div>
  );
}
