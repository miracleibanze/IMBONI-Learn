"use client";

import { FC, useEffect, useState } from "react";
import { UserType } from "@/type/User";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { useSession } from "next-auth/react";
import {
  fetchCoursesCreated,
  fetchMyCourses,
} from "@/redux/slices/coursesSlice";
import {
  Shield,
  BookOpen,
  Users,
  BarChart3,
  Settings,
  Edit3,
  User,
} from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const Profile: FC<{ data: UserType }> = ({ data }) => {
  const [activeTab, setActiveTab] = useState("overview");
  const pathname = usePathname();
  const { data: session } = useSession();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation("Profile");

  const { myCourses, coursesCreated } = useSelector(
    (state: RootState) => state.courses
  );

  // Prepare chart data
  const progressData = data.progress.map((course: any) => ({
    name: course.courseName,
    completed: course.completedModules,
    total: course.totalModules,
    progress: (course.completedModules / course.totalModules) * 100,
  }));

  const quizData = data.quizzes.map((quiz: any) => ({
    name: quiz.quizName,
    score: quiz.score,
    total: quiz.totalQuestions,
  }));

  const isStudent = data.role === "student";
  const isInstructor = data.role === "instructor";
  const isAdmin = data.role === "admin";

  useEffect(() => {
    dispatch(fetchMyCourses());
    if (session?.user.role !== "student") {
      dispatch(fetchCoursesCreated());
    }
  }, [session, dispatch, pathname]);

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row bg-white dark:bg-white/5 dark:border border-white/50 items-center justify-between mb-8 p-6 rounded-xl shadow-md">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <div className="relative">
              {data?.picture ? (
                <img
                  src={data.picture}
                  alt={data.name || "profile"}
                  className="w-24 h-24 rounded-full object-cover border-4 border-primary"
                />
              ) : data?.name ? (
                <div className="w-24 h-24 rounded-full border-4 border-primary bg-primary flex items-center justify-center text-white font-bold text-2xl">
                  {data.name.charAt(0).toUpperCase()}
                </div>
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-primary bg-gray-200 flex items-center justify-center">
                  <User className="w-12 h-12 text-gray-500" />
                </div>
              )}

              <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-primary">{data.name}</h1>
              <p className="text-textLight">@{data.username}</p>
              <p className="text-textLight">{data.email}</p>
              <div className="mt-1">
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                    isStudent
                      ? "bg-blue-100 text-blue-800"
                      : isInstructor
                      ? "bg-purple-100 text-purple-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {t(`roles.${data.role}`)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-lightPrimary transition-colors flex items-center">
              <Edit3 size={16} className="mr-2" />
              {t("editProfile")}
            </button>
            <button className="px-4 py-2 bg-secondary text-darkPrimary rounded-lg hover:bg-opacity-80 transition-colors flex items-center">
              <Settings size={16} className="mr-2" />
              {t("settings")}
            </button>
          </div>
        </header>

        {/* Role-specific tabs */}
        <div className="flex border-b border-border mb-6 overflow-x-auto">
          <button
            className={`px-4 py-2 font-medium flex items-center whitespace-nowrap ${
              activeTab === "overview"
                ? "text-primary border-b-2 border-primary"
                : "text-textLight hover:text-text"
            }`}
            onClick={() => setActiveTab("overview")}
          >
            <BarChart3 size={18} className="mr-2" />
            {t("tabs.overview")}
          </button>

          {isStudent && (
            <button
              className={`px-4 py-2 font-medium flex items-center whitespace-nowrap ${
                activeTab === "progress"
                  ? "text-primary border-b-2 border-primary"
                  : "text-textLight hover:text-text"
              }`}
              onClick={() => setActiveTab("progress")}
            >
              <BookOpen size={18} className="mr-2" />
              {t("tabs.progress")}
            </button>
          )}

          {(isInstructor || isAdmin) && (
            <button
              className={`px-4 py-2 font-medium flex items-center whitespace-nowrap ${
                activeTab === "courses"
                  ? "text-primary border-b-2 border-primary"
                  : "text-textLight hover:text-text"
              }`}
              onClick={() => setActiveTab("courses")}
            >
              <BookOpen size={18} className="mr-2" />
              {isInstructor ? t("tabs.myCourses") : t("tabs.allCourses")}
            </button>
          )}

          {(isStudent || isInstructor) && (
            <button
              className={`px-4 py-2 font-medium flex items-center whitespace-nowrap ${
                activeTab === "quizzes"
                  ? "text-primary border-b-2 border-primary"
                  : "text-textLight hover:text-text"
              }`}
              onClick={() => setActiveTab("quizzes")}
            >
              <Shield size={18} className="mr-2" />
              {t("tabs.quizzes")}
            </button>
          )}

          {(isInstructor || isAdmin) && (
            <button
              className={`px-4 py-2 font-medium flex items-center whitespace-nowrap ${
                activeTab === "students"
                  ? "text-primary border-b-2 border-primary"
                  : "text-textLight hover:text-text"
              }`}
              onClick={() => setActiveTab("students")}
            >
              <Users size={18} className="mr-2" />
              {isInstructor ? t("tabs.myStudents") : t("tabs.allUsers")}
            </button>
          )}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <div
            className={`lg:col-span-1 space-y-6 ${
              activeTab !== "overview" ? "lg:block hidden" : ""
            }`}
          >
            {/* About Card */}
            <div className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/50 shadow-md shadow-primary p-6 rounded-xl">
              <h2 className="text-xl font-semibold text-primary mb-4 flex items-center">
                <BookOpen size={20} className="mr-2" />
                {t("about.title")}
              </h2>
              <p className="text-textLight">{data.about || t("about.noBio")}</p>
            </div>

            {/* Account Details */}
            <div className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/50 shadow-md shadow-primary p-6 rounded-xl">
              <h2 className="text-xl font-semibold text-primary mb-4 flex items-center">
                <Settings size={20} className="mr-2" />
                {t("accountDetails.title")}
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-textLight">
                    {t("accountDetails.status")}
                  </span>
                  <span className="font-medium capitalize">
                    {t(`roles.${data.role}`)}
                  </span>
                </div>
                {session?.user.role === "student" && (
                  <div className="flex justify-between">
                    <span className="text-textLight">
                      {t("accountDetails.subscription")}
                    </span>
                    <span className="font-medium capitalize">
                      {data.subscriptionPlan || t("accountDetails.free")}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-textLight">
                    {t("accountDetails.memberSince")}
                  </span>
                  <span className="font-medium">
                    {new Date(data.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-textLight">
                    {t("accountDetails.lastActive")}
                  </span>
                  <span className="font-medium">
                    {(() => {
                      const now = new Date();
                      const lastActive = new Date(data.lastActive);
                      const diffMs = now.getTime() - lastActive.getTime();
                      const diffSec = Math.floor(diffMs / 1000);

                      if (diffSec < 60) return `${diffSec} ${t("time.secAgo")}`;
                      const diffMin = Math.floor(diffSec / 60);
                      if (diffMin < 60) return `${diffMin} ${t("time.minAgo")}`;
                      const diffHr = Math.floor(diffMin / 60);
                      if (diffHr < 24) return `${diffHr} ${t("time.hrAgo")}`;
                      const diffDays = Math.floor(diffHr / 24);
                      return `${diffDays} ${t("time.dayAgo", {
                        s: diffDays > 1 ? "s" : "",
                      })}`;
                    })()}
                  </span>
                </div>
              </div>
            </div>

            {/* Subscription Chart - Only for students */}
            {isStudent && (
              <div className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/50 shadow-md shadow-primary p-6 rounded-xl">
                <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4">
                  {t("subscription.title")}
                </h2>

                <div className="flex items-center justify-between mb-6 p-4 bg-gray-100 dark:bg-white/5 rounded-lg">
                  <div>
                    <h3 className="font-bold text-gray-800 dark:text-white">
                      {data.subscriptionPlan === "pro"
                        ? t("subscription.proPlan")
                        : t("subscription.basicPlan")}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {data.subscriptionPlan === "pro"
                        ? "$29.99/month"
                        : t("subscription.free")}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      data.subscriptionPlan === "pro"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                    }`}
                  >
                    {data.subscriptionPlan === "pro"
                      ? t("subscription.active")
                      : t("subscription.freeTier")}
                  </span>
                </div>

                <div className="space-y-3 mb-6">
                  <h4 className="font-medium text-gray-700 dark:text-gray-300">
                    {t("subscription.keyFeatures")}
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 text-green-500 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>
                        {data.subscriptionPlan === "pro"
                          ? t("subscription.allCourses")
                          : t("subscription.basicCourses")}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <svg
                        className={`w-4 h-4 mr-1 ${
                          data.subscriptionPlan === "pro"
                            ? "text-green-500"
                            : "text-gray-400"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>
                        {data.subscriptionPlan === "pro"
                          ? t("subscription.aiAssistant")
                          : t("subscription.noAI")}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <svg
                        className={`w-4 h-4 mr-1 ${
                          data.subscriptionPlan === "pro"
                            ? "text-green-500"
                            : "text-gray-400"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>
                        {data.subscriptionPlan === "pro"
                          ? t("subscription.certificates")
                          : t("subscription.noCertificates")}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <svg
                        className={`w-4 h-4 mr-1 ${
                          data.subscriptionPlan === "pro"
                            ? "text-green-500"
                            : "text-gray-400"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>
                        {data.subscriptionPlan === "pro"
                          ? t("subscription.prioritySupport")
                          : t("subscription.communitySupport")}
                      </span>
                    </div>
                  </div>
                </div>

                {data.subscriptionPlan === "pro" ? (
                  <button className="w-full bg-primary hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center">
                    {t("subscription.openAI")}
                  </button>
                ) : (
                  <button className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white py-2 px-4 rounded-lg transition-colors">
                    {t("subscription.upgrade")}
                  </button>
                )}
              </div>
            )}

            {/* Instructor/Admin Stats */}
            {(isInstructor || isAdmin) && (
              <div className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/50 shadow-md shadow-primary p-6 rounded-xl">
                <h2 className="text-xl font-semibold text-primary mb-4">
                  {t("stats.educational")}
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-textLight">
                      {t("stats.myCourses")}:
                    </span>
                    <span className="font-medium">{data.myCourses.length}</span>
                  </div>
                  {data.myCourses.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-textLight">
                        {t("stats.avgRating")}:
                      </span>
                      <span className="font-medium">4.8/5</span>
                    </div>
                  )}
                  {isAdmin && (
                    <div className="flex justify-between">
                      <span className="text-textLight">
                        {t("stats.totalUsers")}:
                      </span>
                      <span className="font-medium">1,234</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6 flex flex-col">
            {isStudent && activeTab === "progress" && (
              <div className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/50 shadow-md shadow-primary p-6 rounded-xl">
                <h2 className="text-xl font-semibold text-primary mb-4">
                  {t("student.courseProgress")}
                </h2>
                {progressData.length > 0 ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={progressData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="completed"
                          fill="var(--color-secondary)"
                          name={t("student.completedModules") as string}
                        />
                        <Bar
                          dataKey="total"
                          fill="var(--color-lightPrimary)"
                          name={t("student.totalModules") as string}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-textLight py-12 text-center">
                    {t("student.noProgress")}
                  </p>
                )}
              </div>
            )}

            {(isStudent || isInstructor) && activeTab === "quizzes" && (
              <div className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/50 shadow-md shadow-primary p-6 rounded-xl">
                <h2 className="text-xl font-semibold text-primary mb-4">
                  {t("quiz.title")}
                </h2>
                {quizData.length > 0 ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={quizData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="var(--color-primary)"
                          strokeWidth={2}
                          activeDot={{ r: 8 }}
                          name={t("quiz.score")}
                        />
                        <Line
                          type="monotone"
                          dataKey="total"
                          stroke="var(--color-secondary)"
                          strokeWidth={2}
                          name={t("quiz.total")}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-textLight py-12 text-center">
                    {t("quiz.noData")}
                  </p>
                )}
              </div>
            )}

            {/* Recent Activity */}
            <div className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/50 shadow-md shadow-primary p-6 rounded-xl flex-1 h-full">
              <h2 className="text-xl font-semibold text-primary mb-4">
                {t("recentActivity.title")}
              </h2>
              <div className="space-y-4">
                {data.progress && data.progress.length > 0 ? (
                  data.progress.map((course, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-white/5 rounded-lg"
                    >
                      <div>
                        <h3 className="font-medium">{course.courseName}</h3>
                        <p className="text-sm text-textLight">
                          {t("recentActivity.completedModules", {
                            completed: course.completedModules.toString(),
                            total: course.totalModules.toString(),
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-textLight">
                          {t("recentActivity.lastAccessed", {
                            date: new Date(
                              course.lastAccessed
                            ).toLocaleDateString(),
                          })}
                        </p>
                        <div className="w-32 bg-gray-200 rounded-full h-2.5 mt-1">
                          <div
                            className="bg-primary h-2.5 rounded-full"
                            style={{
                              width: `${
                                (course.completedModules /
                                  course.totalModules) *
                                100
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-textLight py-4 text-center">
                    {t("recentActivity.noData")}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
