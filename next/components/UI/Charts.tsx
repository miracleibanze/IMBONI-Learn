"use client";

import React, { FC } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  Legend,
  Line,
  LineChart,
} from "recharts";
import { Star } from "lucide-react";
import { useTranslation } from "@hooks/useTranslation";

interface CourseStatusProps {
  published: number;
  draft: number;
}

export const CourseStatusChart: FC<CourseStatusProps> = ({
  published,
  draft,
}) => {
  const { t } = useTranslation("Analytics");
  const total = published + draft;
  const publishedPercent = total > 0 ? (published / total) * 100 : 0;
  const draftPercent = total > 0 ? (draft / total) * 100 : 0;

  return (
    <div className="flex-1 w-full max-md:min-w-[300px] h-80 p-4 bg-white dark:bg-white/5 dark:border dark:border-white/50 rounded-2xl shadow-md shadow-darkPrimary flex flex-col">
      <h2 className="text-primary dark:text-secondary text-lg font-semibold mb-3">
        {t("courseStatus")}
      </h2>

      <div className="flex flex-col items-center justify-between flex-1 h-full">
        <div className="relative w-32 h-32 aspect-square mx-auto my-auto">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(
                var(--color-primary) 0deg ${publishedPercent * 3.6}deg,
                var(--color-secondary) ${publishedPercent * 3.6}deg 360deg
              )`,
              mask: `radial-gradient(transparent 45px, black 45px)`,
              WebkitMask: `radial-gradient(transparent 45px, black 45px)`,
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              {total}
            </span>
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {t("totalCourses")}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 mt-4 text-xs leading-tight">
          <div className="flex items-center">
            <div className="w-4 h-4 rounded-sm bg-primary mr-2" />
            <span className="text-gray-700 dark:text-gray-300">
              {t("publishedCourses")}
            </span>
            <span className="ml-2 font-medium text-gray-800 dark:text-gray-200">
              {published} ({publishedPercent.toFixed(1)}%)
            </span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 rounded-sm bg-secondary mr-2" />
            <span className="text-gray-700 dark:text-gray-300">
              {t("draftCourses")}
            </span>
            <span className="ml-2 font-medium text-gray-800 dark:text-gray-200">
              {draft} ({draftPercent.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface UsersDistributionProps {
  basic: number;
  pro: number;
  newThisMonth: number;
}

export const UsersDistributionChart: FC<UsersDistributionProps> = ({
  basic,
  pro,
  newThisMonth,
}) => {
  const { t } = useTranslation("Analytics");
  const total = basic + pro + newThisMonth;
  const basicPercent = (basic / total) * 100;
  const proPercent = (pro / total) * 100;
  const newPercent = (newThisMonth / total) * 100;

  return (
    <div className="flex-1 w-full max-md:min-w-[300px] h-80 p-4 bg-white dark:bg-white/5 dark:border dark:border-white/50 rounded-2xl shadow-md shadow-darkPrimary flex flex-col">
      <h2 className="text-primary dark:text-secondary text-lg font-semibold mb-3">
        {t("userDistribution")}
      </h2>

      <div className="flex flex-col items-center justify-between flex-1 flex-0">
        <div className="relative w-32 h-32 aspect-square mx-auto flex-0 my-auto">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(
                var(--color-primary) 0deg ${basicPercent * 3.6}deg,
                var(--color-secondary) ${basicPercent * 3.6}deg ${
                (basicPercent + proPercent) * 3.6
              }deg,
                #9ca3af ${(basicPercent + proPercent) * 3.6}deg 360deg
              )`,
              mask: `radial-gradient(transparent 45px, black 45px)`,
              WebkitMask: `radial-gradient(transparent 45px, black 45px)`,
            }}
          />

          <div className="absolute inset-8 flex items-center justify-center flex-col">
            <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              {total}
            </span>
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {t("totalUsers")}
            </span>
          </div>
        </div>

        <div className="text-xs flex flex-col gap-1 ">
          <div className="flex items-center">
            <div className="w-4 h-4 rounded-sm bg-darkPrimary mr-2" />
            <span className="text-gray-700 dark:text-gray-300">
              {t("basicUsers")}
            </span>
            <span className="ml-2 font-medium text-gray-800 dark:text-gray-200">
              {basic} ({basicPercent.toFixed(1)}%)
            </span>
          </div>

          <div className="flex items-center">
            <div className="w-4 h-4 rounded-sm bg-secondary mr-2" />
            <span className="text-gray-700 dark:text-gray-300">
              {t("proUsers")}
            </span>
            <span className="ml-2 font-medium text-gray-800 dark:text-gray-200">
              {pro} ({proPercent.toFixed(1)}%)
            </span>
          </div>

          <div className="flex items-center">
            <div className="w-4 h-4 rounded-sm bg-[#9ca3af] mr-2" />
            <span className="text-gray-700 dark:text-gray-300">
              {t("newUsersMonth")}
            </span>
            <span className="ml-2 font-medium text-gray-800 dark:text-gray-200  flex flex-nowrap">
              {newThisMonth} ({newPercent.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// StarRating stays the same
interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
}
export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  size = 8,
}) => {
  return (
    <div className="flex justify-center items-center">
      {Array.from({ length: maxStars }, (_, index) => {
        const fillPercentage = Math.max(
          0,
          Math.min(100, (rating - index) * 100)
        );

        return (
          <div key={index} className="relative mx-1">
            <Star className={`w-${size} h-${size} text-gray-400`} />
            {fillPercentage > 0 && (
              <div
                className="absolute top-0 left-0 overflow-hidden"
                style={{ width: `${fillPercentage}%` }}
              >
                <Star
                  className={`w-${size} h-${size} text-yellow-500 fill-yellow-500`}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const RevenueChart: FC<{
  revenuePerCourse: number;
  revenuePerUser: number;
}> = ({ revenuePerCourse, revenuePerUser }) => {
  const { t } = useTranslation("Analytics");
  const data = [
    { name: t("perCourse"), revenue: revenuePerCourse },
    { name: t("perUser"), revenue: revenuePerUser },
  ];

  return (
    <div className="w-full h-80 p-4 bg-white dark:bg-white/5 dark:border border-white/50 rounded-2xl shadow-md shadow-darkPrimary">
      <h2 className="text-primary dark:text-secondary text-lg font-semibold mb-3">
        {t("revenueInsights")}
      </h2>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} className="pb-6">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="revenue" fill="#6366f1" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// CoursesLineChart
export const CoursesLineChart: FC<{
  data: { month: string; count: number }[];
}> = ({ data }) => {
  const { t } = useTranslation("Analytics");
  return (
    <div className="w-full max-md:w-full bg-white dark:bg-white/5 rounded-md p-4 shadow-md shadow-darkPrimary dark:border border-white/50">
      <h2 className="text-xl font-semibold mb-4 text-primary dark:text-secondary">
        {t("coursesCreatedPerMonth")}
      </h2>
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} className="p-3 pl-0">
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-zinc-300 dark:stroke-white/10"
            />
            <XAxis dataKey="month" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#4f46e5"
              strokeWidth={3}
              dot={{ r: 5, stroke: "#4f46e5", strokeWidth: 2, fill: "white" }}
              activeDot={{
                r: 7,
                stroke: "#4f46e5",
                strokeWidth: 2,
                fill: "white",
              }}
              name={t("coursesCreated")}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// AdminDashboardChart
interface AdminDashboardChartProps {
  data?: { month: string; count: number }[];
}
export const AdminDashboardChart: React.FC<AdminDashboardChartProps> = ({
  data,
}) => {
  const { t } = useTranslation("Analytics");
  return (
    <div className="w-full h-80 bg-white dark:bg-white/5 border dark:border-white/50 shadow-md shadow-primary rounded-lg p-6">
      <h2 className="text-primary dark:text-secondary text-lg font-semibold mb-3">
        {t("assignmentsInsights")}
      </h2>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} className="pb-6 -translate-x-6">
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-gray-200 dark:stroke-white/10"
          />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
