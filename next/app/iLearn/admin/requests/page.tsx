"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@redux/store";
import {
  fetchDraftCourses,
  fetchPublishedCourses,
} from "@redux/slices/coursesSlice";
import Link from "next/link";
import {
  fetchJoinRequests,
  removeConfirmedRequest,
} from "@redux/slices/requestsSlice";
import { usePathname } from "next/navigation";
import { Check, User, X } from "lucide-react";
import Image from "@node_modules/next/image";
import { LineSkeleton } from "@components/designs/Skeletons";
import { IJoinRequest } from "@lib/models/JoinRequest";
import axios from "@node_modules/axios";
import ErrorBox from "@components/ErrorBox";

export default function page() {
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const { data, loading, error } = useSelector(
    (state: RootState) => state.joinRequests
  );

  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    if (!data || data.length === 0) {
      dispatch(fetchJoinRequests({ index: pageIndex }));
    }
  }, [pageIndex, dispatch, pathname]);

  const handleComfirmRequest = async ({
    id,
    courseId,
    userId,
  }: {
    id: string;
    courseId: string;
    userId: string;
  }) => {
    try {
      const res = await axios.delete(
        `/api/courses/join-request?id=${id}&courseId=${courseId}&userId=${userId}`
      );
      if (res.status === 200) dispatch(removeConfirmedRequest(id));
    } catch (error) {
      // console.log("failed to confirm :", error);
    }
  };

  return (
    <div className="p-4 max-w-5xl w-full mx-auto">
      <h3 className="h3 font-bold mb-6">Join Requests</h3>

      <div className="w-full overflow-x-auto flex gap-x-2 flex-wrap gap-y-4 px-4">
        {loading && (
          <p className="absolute top-1/2 -translate-y-1/2 right-1/2 -translate-x-1/2">
            <p className="w-20 h-20 rounded-full aspect-square border-y-secondary border-x-primary border-4 flex-0 animate-spin transition-[1s]"></p>
          </p>
        )}
        {error && (
          <>
            <p className="text-red-600 italic">{error}</p>
            <ErrorBox />
          </>
        )}

        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              className="w-52 h-72 rounded-lg border shadow flex flex-col"
              key={index}
            >
              <div className="w-full bg-zinc-200 dark:bg-white/20 h-20 skeleton-shimmer" />
              <div className="w-20 bg-white dark:bg-zinc-900 h-20 aspect-square -translate-y-1/2 rounded-full ml-2" />
              <div className="w-full h-full flex-1 -translate-y-8">
                <LineSkeleton noBorder index={4} />
              </div>
            </div>
          ))
        ) : data.length === 0 ? (
          <div className="text-center p-4">
            No {pageIndex !== 0 && "more"} requests found.
          </div>
        ) : (
          data.map((request) => (
            <div
              key={request._id}
              className="w-52 h-72 rounded-lg border shadow flex flex-col overflow-hidden"
            >
              <div className="w-full bg-primary dark:bg-darkPrimary h-20">
                <Image
                  src="/logo.png"
                  alt="logo"
                  width={80}
                  height={80}
                  className="w-full h-full p-5 pr-2 object-contain"
                />
              </div>
              {request.userPicture ? (
                <Image
                  src={request.userPicture}
                  alt="profile"
                  width={80}
                  height={80}
                  className="object-cover w-20 h-20 aspect-square -translate-y-1/2 rounded-full ml-2"
                />
              ) : (
                <div className="w-20 h-20 aspect-square -translate-y-1/2 rounded-full bg-zinc-300 dark:bg-white p-3 ml-2">
                  <User className="w-full h-full" color="white" />
                </div>
              )}
              <div className="flex-1 -translate-y-10 p-3">
                <p className="font-semibold">{request.name}</p>
                <p className="truncate text-sm mb-2">{request.courseName}</p>
                <p className="text-sm text-zinc-500 dark:text-white/70 italic">
                  {request.coursePrice}
                </p>
                <p className="truncate text-sm mb-4">
                  by: {request.instructorName}
                </p>
                <div className="flex flex-row-reverse justify-between">
                  <button
                    className="bg-primary text-white rounded-md py-1 text-sm px-3"
                    onClick={() =>
                      handleComfirmRequest({
                        id: request._id,
                        courseId: request.courseId,
                        userId: request.userId,
                      })
                    }
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div
        className={`mt-4 flex justify-between ${
          pageIndex === 0 && data.length < 12 ? "hidden" : ""
        }`}
      >
        <button
          disabled={pageIndex === 0}
          className="px-3 py-1 rounded disabled:opacity-50 disabled:dark:text-black bg-primary"
          onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
        >
          Previous
        </button>
        <span>Page {pageIndex + 1}</span>
        <button
          disabled={data.length < 12}
          className="px-3 py-1 bg-primary rounded disabled:opacity-50 disabled:dark:text-black"
          onClick={() => setPageIndex((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
