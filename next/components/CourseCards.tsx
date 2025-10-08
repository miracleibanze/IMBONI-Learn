"use client";

import { FC } from "react";
import { CourseDocument, DetailedCourseDocument } from "@/lib/models/Course";
import { UserType } from "@/type/User";
import Link from "next/link";
import Image from "next/image";
import { Crown } from "lucide-react";
import { useSession } from "next-auth/react";
import { Progress } from "@/components/UI/CoursesElements";
import { useTranslation } from "@/hooks/useTranslation";
import { usePathname } from "next/navigation";

interface CourseCardProps {
  course: DetailedCourseDocument;
  purchased?: boolean;
  created?: boolean;
  searched?: boolean;
}

export const CourseCard: FC<CourseCardProps> = ({
  course,
  purchased = false,
  created = false,
  searched = false,
}) => {
  const { t } = useTranslation("courseCard");
  const { data: session } = useSession();
  const isDraft = course.status === "Draft";
  const isPublished = course.status === "Published";
  const isCreatedAndPurchased = !created && purchased;

  const renderBadge = () => {
    if (isPublished) {
      if (course.plan === "pro") {
        return (
          <Crown className="absolute top-2 right-2 w-8 h-8 md:w-10 md:h-10 p-1.5 md:p-2 rounded-full bg-yellow-400 text-black" />
        );
      } else if (purchased) {
        return (
          <div className="absolute top-2 left-2 py-1 px-3 rounded-full bg-secondary text-black/90 font-semibold">
            {isCreatedAndPurchased && t("created")}
          </div>
        );
      } else if (course.price === 0) {
        return (
          <div className="absolute top-2 right-2 py-1 px-3 rounded-full bg-opacityPrimary text-white font-semibold border border-secondary">
            {t("free")}
          </div>
        );
      } else {
        return (
          <div className="absolute top-2 left-2 py-1 px-3 rounded-full bg-secondary text-black/90 font-semibold">
            {course.price}$
          </div>
        );
      }
    }

    if (isDraft) {
      return (
        <div className="absolute top-2 left-2 py-1 px-3 rounded-full bg-zinc-300 text-black/90 font-semibold">
          {created ? t("draft") : t("notAvailable")}
        </div>
      );
    }

    if (
      course.instructor?._id === session?.user._id &&
      course.students.length > 0
    ) {
      return (
        <div className="absolute bottom-2 left-2 truncate py-1 px-3 rounded-full bg-zinc-300 text-black/90 font-semibold">
          {`${course.students.length} ${t("students")}`}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="shrink-0 md:w-64 w-full h-full bg-white dark:bg-white/5 shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-white/60 hover:shadow-lg cursor-pointer flex flex-col">
      <div className="relative w-full bg-primary dark:bg-darkPrimary aspect-[3/2]">
        <Image
          src="/logo.png"
          alt={course.title}
          className="p-5 w-full h-full object-contain"
          width={400}
          height={190}
        />
        {renderBadge()}
      </div>

      <div className="md:p-4 p-2 flex-1 h-full">
        <h3 className="text-lg font-semibold leading-tight truncate-two-lines">
          {course.title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-white/70 truncate-two-lines mb-4">
          {course.description}
        </p>

        {!searched && (
          <p className="text-sm flex flex-wrap gap-x-2 gap-y-1">
            {course.tags?.map((tag, i) => (
              <span
                key={i}
                className="md:px-3 px-2 py-0 bg-zinc-400 dark:bg-white/20 rounded-full"
              >
                {tag}
              </span>
            ))}
          </p>
        )}
      </div>

      {searched && (
        <p className="md:text-sm text-xs text-zinc-500 dark:text-white/70 italic -translate-y-3 p-2">
          {course.category}
        </p>
      )}

      <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-row-reverse justify-between items-center relative">
        <button className="button bg-primary text-white px-3 py-1 rounded">
          {purchased ? t("continue") : t("check")}
        </button>
        {!searched && (
          <span className="text-xs text-gray-500 dark:text-white/80 max-md:hidden">
            {course.category}
          </span>
        )}
      </div>
    </div>
  );
};

interface EnrolledCourseCardProps {
  course: DetailedCourseDocument;
  user: UserType | null;
}

export const EnrolledCourseCard: FC<EnrolledCourseCardProps> = ({
  course,
  user,
}) => {
  const { t } = useTranslation("courseCard");
  const pathname = usePathname();
  const courseProgress = user?.progress.find(
    (p) => p.courseId.toString() === course._id.toString()
  );

  const progressPercentage = courseProgress
    ? Math.round(
        (courseProgress.completedModules / courseProgress.totalModules) * 100
      )
    : 0;

  return (
    <>
      <div className="bg-white dark:bg-white/5 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
        <div className="relative w-full bg-primary dark:bg-darkPrimary aspect-[3/2]">
          <Image
            src="/logo.png"
            alt={course.title}
            className="p-5 w-full h-full object-contain"
            width={400}
            height={190}
          />
          <div className="absolute top-3 right-3 bg-primary text-white px-2 py-1 rounded text-xs font-medium">
            {t("enrolled")}
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-lg text-gray-800 dark:text-white mb-2 line-clamp-2">
            {course.title}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
            {course.description}
          </p>
          <div className="mb-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t("progress")}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {Math.round(progressPercentage)}%
              </span>
            </div>
            <Progress
              value={
                courseProgress
                  ? Math.round(
                      (courseProgress.completedModules /
                        courseProgress.totalModules || course.chapters) * 100
                    )
                  : 1
              }
            />
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            {courseProgress ? courseProgress.completedModules : "0"} {t("of")}{" "}
            {courseProgress ? courseProgress.totalModules : ""}
            {t("modulesCompleted")}
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            {t("lastAccessed")}:{" "}
            {courseProgress
              ? new Date(courseProgress.lastAccessed).toLocaleDateString()
              : "..."}
          </div>

          <Link
            href={`${pathname}/${course._id}/study`}
            className="w-full bg-primary hover:bg-lightPrimary text-white py-2 px-4 rounded-lg text-center block transition-colors"
          >
            {t("continueLearning")}
          </Link>
        </div>
      </div>
    </>
  );
};
