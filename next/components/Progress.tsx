"use client";

import { FC } from "react";
import { UserState } from "@/redux/slices/userSlice";
import { Loader } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const Progress: FC<{ currentUser: UserState }> = ({ currentUser }) => {
  const { t } = useTranslation("Progress"); // Namespace: "progress"
  const { user, loadingUser } = currentUser;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="w-full flex flex-col">
        <p className="h4 text-primary font-semibold px-3 pt-2">
          {t("title", { default: "Your Progress" })}
        </p>
        <p className="text-sm text-primary leading-tight px-3 pb-2">
          {t("subtitle", {
            default: "Track your progress and learn faster and smarter.",
          })}
        </p>
      </div>

      {/* Content */}
      {loadingUser ? (
        <div className="w-full h-52 flex items-center justify-center">
          <Loader className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : user?.progress && user.progress.length > 0 ? (
        <div className="space-y-4 px-3">
          {user.progress.map((progress) => (
            <div
              key={progress.courseId}
              className="bg-white dark:bg-white/5 border border-zinc-300 dark:border-white/30 rounded-xl p-4 shadow-md"
            >
              <h3 className="font-semibold text-primary mb-1">
                {progress.courseName || progress.courseId}
              </h3>
              <p className="text-sm text-textLight mb-2">
                {t("modulesCompleted", {
                  completed: String(progress.completedModules),
                  total: String(progress.totalModules),
                })}
              </p>
              <progress
                value={progress.completedModules}
                max={progress.totalModules}
                className="w-full h-3 rounded-full overflow-hidden"
              />
              <p className="text-xs text-textLight mt-1">
                {t("lastAccessed", {
                  date: new Date(progress.lastAccessed).toLocaleDateString(),
                })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full h-52 flex items-center justify-center">
          <p className="text-gray-500 text-sm text-center py-2">
            {t("noCourses", { default: "No course available." })}
          </p>
        </div>
      )}
    </div>
  );
};

export default Progress;
