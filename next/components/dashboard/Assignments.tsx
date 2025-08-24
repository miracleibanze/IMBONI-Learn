import AssignmentDetailModal from "@components/dashboard/AssignmentDetail";
import { LineSkeleton } from "@components/designs/Skeletons";
import {
  CheckCheck,
  EyeIcon,
  LoaderCircleIcon,
  LoaderIcon,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchpendingAssignments,
  MutableAssignment,
} from "@redux/slices/assignmentsSlice";
import { AppDispatch, RootState } from "@redux/store";
import React, { FC, useEffect, useState } from "react";
import { User } from "next-auth";

const Assignments: FC<{ session: User }> = ({ session }) => {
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
  return (
    <div className="col-span-1 w-full border-2 rounded border-zinc-300 dark:border-white/50 overflow-hidden flex flex-col shadow-md">
      <h5 className="h5 text-primary font-semibold px-3 pt-2 group-hover:underline">
        Assignment
      </h5>
      <p className="text-sm text-primary leading-none px-3 pb-2 group-hover:underline">
        You have unfinished assignments in your studies.
      </p>
      <div className={`min-h-52 h-full flex-1 max-h-72 flex flex-col`}>
        {pendingAssignments?.data.length > 0 ? (
          Array.from({
            length:
              pendingAssignments.data.length > 4
                ? 4
                : pendingAssignments.data.length,
          }).map((_, index) => {
            const item = pendingAssignments.data[index];
            const isSubmitted = submittedAssignments.data.includes(item._id);
            return session._id !== item.createdBy.id ? (
              <div
                className="w-full px-3 border-t border-gray-300 dark:border-white/50 py-2 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-200/10 flex"
                key={index}
                onClick={() => setSelectedAssignment(item)}
              >
                <span className="flex items-center -translate-x-1.5">
                  {(item.students && item.students.includes(session._id)) ||
                  isSubmitted ? (
                    <CheckCheck className="text-darkPrimary" />
                  ) : (
                    <LoaderIcon className="text-secondary" />
                  )}
                </span>
                <div className="flex-1 w-full dark:text-white/90">
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm truncate text-zinc-600 dark:text-white/70">
                    {item.description}
                  </p>
                </div>
              </div>
            ) : (
              <Link
                href={`/iLearn/instructor/assignments?ref=${item._id}`}
                className="w-full px-3 border-t border-gray-300 dark:border-white/50 py-2 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-200/10 flex relative"
                key={index}
              >
                <div className="flex-1 w-full dark:text-white/90">
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm truncate text-zinc-600 dark:text-white/70">
                    {item.description}
                  </p>
                </div>
                <div className="absolute top-0 right-0 bottom-0 w-16 bg-slate-300 dark:bg-gray-700 flex-center">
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
              No assignment available.
            </p>
          </div>
        )}
      </div>

      <div
        className={`w-full px-3 border-t border-gray-300 dark:border-white/50 py-2 flex items-center justify-center ${
          pendingAssignments.data?.length <= 3 && "hidden"
        } text-darkPrimary underline`}
      >
        <Link href="/iLearn/assignments" className="flex gap-1">
          <EyeIcon /> See more
        </Link>
      </div>
      {selectedAssignment && (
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
      )}
    </div>
  );
};

export default Assignments;
