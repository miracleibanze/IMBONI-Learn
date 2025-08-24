"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { Loader } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@redux/store";
import Progress from "@components/Progress";
import { fetchAnalytics } from "@redux/slices/AnalyticsSlice";
import AdminDashboardChart from "@components/dashboard/AdminDashboardChart";
import Announcements from "@components/dashboard/Announcements";
import PopularCourses from "@components/dashboard/PopularCourses";
import Assignments from "@components/dashboard/Assignments";
import Link from "@node_modules/next/link";

export default function DashboardPage() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.user);

  const analytics = useSelector((state: RootState) => state.analytics.data);

  useEffect(() => {
    if (session?.user) {
      if (!analytics) dispatch(fetchAnalytics());
    }
  }, [session?.user, dispatch, pathname]);

  if (!session?.user)
    return (
      <div
        className="absolute inset-0 flex items-center justify-center"
        data-testid="loader"
      >
        <Loader />
      </div>
    );

  return (
    <main className="py-6 max-w-full grid lg:grid-cols-3 grid-cols-1 gap-6 relative overflow-hidden">
      <Announcements session={session.user} />

      {session.user.role !== "admin" ? (
        <Assignments session={session.user} />
      ) : (
        <Link
          href="/iLearn/admin/analytics"
          className="col-span-1 w-full border-2 rounded border-zinc-300 dark:border-white/50 overflow-hidden flex flex-col shadow-md cursor-pointer"
        >
          <div className="p-6 bg-white dark:bg-white/10 rounded shadow-md max-w-3xl mx-auto h-full flex flex-col overflow-x-auto">
            <h1 className="text-2xl font-bold mb-6">
              Admin Dashboard Overview
            </h1>
            <AdminDashboardChart data={analytics?.monthlyCourseCounts || []} />
          </div>
        </Link>
      )}

      <PopularCourses session={session.user} />

      {session.user.role === "student" && (
        <Progress currentUser={currentUser} data-testid="progress-component" />
      )}
    </main>
  );
}
