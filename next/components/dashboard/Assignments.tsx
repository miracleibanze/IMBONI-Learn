"use client";

import AssignmentDetailModal from "@/components/dashboard/AssignmentDetail";
import { LineSkeleton } from "@/components/designs/Skeletons";
import { CheckCheck, EyeIcon, LoaderIcon, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchpendingAssignments,
  MutableAssignment,
} from "@/redux/slices/assignmentsSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { FC, useEffect, useState } from "react";
import { User } from "next-auth";
import { addGeneralNotification } from "@/redux/slices/NotificationsSlice";
import PopupModal from "@/components/designs/PopupModal";
import { LoadingCircle, LoadingIcon } from "@/app/loading";
import { useTranslation } from "@/hooks/useTranslation";

const Assignments: FC<{ session: User }> = ({ session }) => {
  const { t } = useTranslation("Assignments");
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { pendingAssignments, submittedAssignments } = useSelector(
    (state: RootState) => state.assignment
  );

  const [selectedAssignment, setSelectedAssignment] =
    useState<MutableAssignment | null>(null);

  useEffect(() => {
    if (session) {
      if (!pendingAssignments?.data || pendingAssignments?.data.length === 0)
        dispatch(fetchpendingAssignments());
    }
  }, [session, dispatch, pathname]);

  useEffect(() => {
    pendingAssignments.data.forEach((item) => {
      if (item.marks && item.marks.length > 0) {
        dispatch(
          addGeneralNotification({
            title: item.title,
            message: t("marksReleased"),
            tag: item._id,
            href: `/iLearn/assignments?ref=${item._id}`,
          })
        );
      }
    });
  }, [pendingAssignments, dispatch, t]);

  return (
    <div className="border-2 rounded bg-white dark:bg-white/5 border-zinc-300 dark:border-white/50 overflow-hidden flex flex-col shadow-md w-full">
      <h5 className="h5 text-primary font-semibold px-3 pt-2 group-hover:underline">
        {t("title")} <span className="lg:hidden">{t("hidden")}</span>
      </h5>
      <p className="text-sm text-primary leading-none px-3 pb-2 group-hover:underline">
        {t("subtitle")}
      </p>

      <div className={`min-h-52 h-full flex-1 max-h-72 flex flex-col`}>
        {pendingAssignments?.data.length > 0 ? (
          Array.from({
            length:
              pendingAssignments.data.length > 3
                ? 3
                : pendingAssignments.data.length,
          }).map((_, index) => {
            const item = pendingAssignments.data[index];
            const isSubmitted = submittedAssignments.data.includes(item._id);
            return session._id !== item.createdBy.id ? (
              <div
                className="w-full border-t border-gray-300 dark:border-white/50 py-2 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-200/10 flex relative"
                key={index}
                onClick={() => {
                  if (item.isClosed === true) {
                    router.push(`/iLearn/assignments?ref=${item._id}`);
                  } else {
                    setSelectedAssignment(item);
                  }
                }}
              >
                <div className="flex items-center px-2">
                  {(item.students && item.students.includes(session._id)) ||
                  isSubmitted ? (
                    <CheckCheck className="text-darkPrimary" />
                  ) : (
                    <LoaderIcon className="text-secondary" />
                  )}
                </div>
                <div className="flex-1 w-full dark:text-white/90">
                  <h3 className="text-lg font-semibold truncate leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm truncate text-zinc-600 dark:text-white/70 relative">
                    {item.description}
                  </p>
                </div>
                {item.isClosed === false ? (
                  new Date(item.deadline) < new Date() && (
                    <div className="absolute top-0 right-0 bottom-0 w-16 bg-slate-300 dark:bg-white/5 flex-center rounded border border-red-400 text-secondary">
                      {t("timeUp")}
                    </div>
                  )
                ) : (
                  <div className="absolute top-0 right-0 bottom-0 w-16 bg-slate-300 dark:bg-white/5 flex-center rounded border border-red-400 text-red-500">
                    {t("closed")}
                  </div>
                )}
              </div>
            ) : (
              <Link
                href={`/iLearn/instructor/assignments?ref=${item._id}`}
                className="w-full px-3 border-t border-gray-300 dark:border-white/50 py-2 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-200/10 flex relative"
                key={index}
              >
                <div className="flex-1 w-full dark:text-white/90">
                  <h3 className="text-lg font-semibold truncate-two-lines leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm truncate text-zinc-600 dark:text-white/70">
                    {item.description}
                  </p>
                </div>
                <div className="absolute top-0 right-0 bottom-0 w-16 bg-slate-300 dark:bg-white/5 flex-center">
                  <Settings />
                </div>
              </Link>
            );
          })
        ) : pendingAssignments.loading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <LineSkeleton key={index} />
          ))
        ) : (
          <div className="w-full h-52 flex items-center justify-center">
            <p className="text-gray-500 text-sm text-center py-2">
              {t("noAssignments")}
            </p>
          </div>
        )}
      </div>

      {pendingAssignments.data?.length > 3 && (
        <div
          className={`w-full px-3 border-t border-gray-300 dark:border-white/50 py-2 flex items-center justify-center text-darkPrimary underline`}
        >
          <Link href="/iLearn/assignments" className="flex gap-1">
            <EyeIcon /> {t("seeMore")}
          </Link>
        </div>
      )}

      <PopupModal
        visible={selectedAssignment ? true : false}
        onClose={() => setSelectedAssignment(null)}
      >
        {selectedAssignment ? (
          <AssignmentDetailModal
            assignment={selectedAssignment}
            completed={
              (selectedAssignment.students &&
                selectedAssignment.students.length > 0 &&
                selectedAssignment.students.includes(session._id)) ||
              submittedAssignments.data.includes(selectedAssignment._id)
            }
            close={() => setSelectedAssignment(null)}
          />
        ) : (
          <p className="absolute inset-0 flex items-center justify-center bg-black/70 z-50">
            <LoadingIcon />
          </p>
        )}
      </PopupModal>
    </div>
  );
};

export default Assignments;
