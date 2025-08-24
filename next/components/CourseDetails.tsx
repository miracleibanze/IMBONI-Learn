"use client";

import { useParams, usePathname } from "next/navigation";
import Error from "@app/error";
import { fetchDetailedCourse } from "@redux/slices/coursesSlice";
import Image from "next/image";
import { ChevronRight, Crown, Settings, UserCircle2Icon } from "lucide-react";
import Link from "next/link";
import { pcBook2 } from "@assets";
import React, { FC, useEffect, useState } from "react";
import { CourseDocument, DetailedCourseDocument } from "@lib/models/Course";
import { useRouter } from "next/navigation";
import { CourseDetailsSkeleton } from "@components/designs/Skeletons";
import GoBack from "@components/GoBack";
import PopupModal from "@components/designs/PopupModal";
import { useSession } from "next-auth/react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { toggleCourseStatus } from "@redux/slices/coursesSlice";
import { AppDispatch, RootState } from "@redux/store";
import { updateUserField } from "@redux/slices/userSlice";
import { IJoinRequest } from "@lib/models/JoinRequest";
import { LoadingCircle } from "@app/loading";

interface Props {
  course: DetailedCourseDocument;
  close: () => void;
}

interface CourseDetailsProps {
  course: DetailedCourseDocument | null;
  loading: boolean;
  enrolled: boolean;
}

const CourseDetails = () => {
  const { courseId }: { courseId: string } = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const { data, detailedCourseLoading, detailedCourseError } = useSelector(
    (state: RootState) => state.courses.detailedCourse
  );
  const [isSendRequest, setIsSendRequest] = useState<boolean>(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPay, setAgreedToPay] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [issettingWindowOpen, SetIsSettingWindowOpen] = useState(false);
  const { data: session } = useSession();
  const [coursePublished, setCoursePublished] = useState(
    data?.status === "Published"
  );
  const [isSubscriptionInsufficient, setIsSubscriptionInsufficient] =
    useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const hasPrice = data?.price && data.price > 0;

  const [error, setError] = useState(null);

  const enrolled = user?.myCourses.includes((data && data._id) || "");

  useEffect(() => {
    if (courseId && data?._id !== courseId) {
      dispatch(fetchDetailedCourse(courseId));
    }
  }, [courseId, pathname]);
  useEffect(() => {
    if (detailedCourseLoading) {
      setError(detailedCourseError);
    }
  }, [detailedCourseError]);

  if (error) {
    return <Error error={{ message: error }} reset={() => setError(null)} />;
  }

  const handleSendRequest = async () => {
    if (!data || !user) return;
    if (!agreedToTerms) {
      alert("Please agree to the terms and conditions first.");
      return;
    }
    if (hasPrice && !agreedToPay) {
      alert("Please agree to pay the course fee.");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitStatus(null);

      const res = hasPrice
        ? await axios.post("/api/courses/join-request", {
            courseId: data._id,
            courseName: data.title,
            instructorId: data.instructor._id,
            instructorName: data.instructor.name,
            coursePrice: data.price,
          })
        : await axios.put("/api/courses/join-request", {
            courseId: data._id,
            userId: session?.user._id,
          });
      // const result = await res.json();

      if (!res.data) {
        setSubmitStatus(false);
        return;
      }
      const currentJoinRequestArray: string[] = user.joinRequests;
      const currentMyCoursesArray: string[] = user.myCourses;
      dispatch(
        hasPrice
          ? updateUserField({
              joinRequests: [...currentJoinRequestArray, data._id],
            })
          : updateUserField({
              myCourses: [...currentMyCoursesArray, data._id],
            })
      );

      setSubmitStatus(true);
      setTimeout(() => {
        close();
      }, 500);
    } catch (err) {
      setSubmitStatus(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleCoursePublish = async () => {
    try {
      setIsUpdatingStatus(true);

      const res = await axios.patch(`/api/courses/${data?._id}`);

      if (res.status === 200) {
        setCoursePublished((prev) => !prev);
      }
      dispatch(toggleCourseStatus());
    } catch (error) {
      // console.log("Error toggling course status:", error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  useEffect(() => {
    if (data && user?.joinRequests.includes(data?._id)) {
      setSubmitStatus(true);
    } else {
    }
  }, [user, data]);

  return (
    <>
      <div className="min-h-screen dark:text-gray-100 md:p-6 p-4">
        <GoBack />
        {!detailedCourseLoading ? (
          <>
            <div className="max-w-4xl mx-auto bg-white dark:bg-opacityPrimary md:p-6 p-3 rounded-lg shadow-lg dark:border border-white/40">
              <div className="mb-4 relative">
                <Image
                  src={pcBook2 || data?.thumbnail}
                  alt={data?.title || ""}
                  width={200}
                  height={150}
                  className="w-full md:h-72 h-52 object-cover rounded-lg shadow-md rounded-tr-3xl"
                />
                {data?.plan === "pro" && (
                  <Crown className="absolute top-2 right-2 md:w-10 md:h-10 w-8 h-8 md:p-2 p-1.5 rounded-full bg-yellow-400 text-black" />
                )}{" "}
                {data?.students &&
                  (data?.instructor._id === session?.user._id ||
                    session?.user.role === "admin") &&
                  data.students.length > 0 && (
                    <div className="absolute bottom-2 left-2 truncate py-1 px-3 rounded-full bg-zinc-300 text-black/90 font-semibold">
                      {`${data.students.length} students`}
                    </div>
                  )}
              </div>

              <h1 className="text-3xl font-bold">{data?.title}</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                {data?.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {data?.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-primary text-white rounded-full text-sm cursor-pointer"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-lg font-semibold">
                Price:{" "}
                <span className="text-secondary">
                  {enrolled ? (
                    session?.user.role !== "instructor" ? (
                      "paid"
                    ) : (
                      <>${data?.price}</>
                    )
                  ) : (
                    <>${data?.price}</>
                  )}
                </span>
              </p>
              <p className="mt-2">
                Plan: <span className="font-medium">{data?.plan}</span>
              </p>
              <p>
                Level: <span className="font-medium">{data?.level}</span>
              </p>
              <p>
                Status:{" "}
                <span className={`font-medium text-secondary`}>
                  {data?.status}
                </span>
              </p>
              <p>Category: {data?.category}</p>
              <p className="text-primary">Instructor</p>
              <Link
                href={data?.instructor._id ? data?.instructor._id : ""}
                className="flex items-center"
              >
                {data?.instructor?.picture ? (
                  <Image
                    src={data?.instructor?.picture}
                    alt={data?.instructor?.name}
                    width={40}
                    height={40}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <UserCircle2Icon className="w-12 h-12 rounded-full" />
                )}
                <div className="ml-3">
                  <p className="text-gray-800 dark:text-zinc-200 font-semibold">
                    {data?.instructor.name}
                    {session &&
                      data?.instructor._id === session?.user._id &&
                      " (You)"}
                  </p>
                  <p className="text-gray-600 dark:text-zinc-100 text-sm">
                    {data?.instructor.email}
                  </p>
                </div>
              </Link>
              <p>Language: {data?.language}</p>
              <p>Chapters: {data?.chapters}</p>
              {data?.status !== "Published" && (
                <p className="text-red-600 dark:text-red-400 text-sm w-full text-end mt-4">
                  Not Yet Published
                </p>
              )}
              <div
                className={`w-full flex pt-6 px-4 gap-2 ${
                  data?.instructor._id === session?.user._id || enrolled
                    ? "justify-between"
                    : "justify-end"
                }`}
              >
                {(data?.instructor._id === session?.user._id || enrolled) && (
                  <button
                    className="button bg-secondary text-white flex gap-2 items-center"
                    onClick={() => SetIsSettingWindowOpen(true)}
                  >
                    <Settings size={16} />
                    Setting
                  </button>
                )}
                <button
                  className="button bg-primary text-white flex gap-2 items-center disabled:bg-zinc-700/50"
                  disabled={
                    data?.instructor._id !== session?.user._id &&
                    data?.status !== "Published"
                  }
                  onClick={() =>
                    enrolled
                      ? router.push(
                          data
                            ? `/iLearn/my-courses/study/${encodeURIComponent(
                                data.title
                              )}/${data?._id}`
                            : ""
                        )
                      : session?.user.subscriptionPlan === "Basic" &&
                        data?.plan === "pro"
                      ? setIsSubscriptionInsufficient(true)
                      : setIsSendRequest(true)
                  }
                >
                  {enrolled ? "Continue" : "Join Course"} <ChevronRight />
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <CourseDetailsSkeleton />
            <LoadingCircle />
          </>
        )}
      </div>

      {/* <SendJoinRequest
        course={course}
        close={() => }
      /> */}
      {data && isSendRequest && (
        <PopupModal onClose={() => setIsSendRequest(false)}>
          <h2 className="text-xl font-bold text-darkPrimary mb-2">
            Join Course: {data.title}
          </h2>
          {hasPrice ? (
            <>
              <p className="text-sm mb-4 text-gray-700 dark:text-gray-300">
                To join this course, you must agree to the terms and possibly
                pay the course fee.
              </p>

              <div className="space-y-3 text-sm text-gray-800 dark:text-gray-300">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={() => setAgreedToTerms(!agreedToTerms)}
                    className="mt-1"
                  />
                  <span>
                    I agree that my enrollment is subject to instructor approval
                    and verification of payment.
                  </span>
                </label>

                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToPay}
                    onChange={() => setAgreedToPay(!agreedToPay)}
                    className="mt-1"
                  />
                  <span>
                    I accept to pay the course fee of{" "}
                    <strong className="text-secondary">{data.price} RWF</strong>
                    .
                  </span>
                </label>
              </div>

              {agreedToPay && (
                <div className="mt-4 p-3 rounded-md bg-opacityPrimary dark:bg-darkPrimary/20 border border-lightPrimary dark:border-primary text-sm dark:text-gray-300">
                  <p className="mb-1 font-semibold">Payment Instructions:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      <strong>Bank:</strong> Bank of Kigali, Account Number:{" "}
                      <code>
                        <u>123456789</u>
                      </code>
                    </li>
                    <li>
                      <strong>Mobile Money:</strong> MTN MoMo:{" "}
                      <code>
                        <u>0788 123 456</u>
                      </code>
                    </li>
                    <li>Use your full name as the payment reference.</li>
                  </ul>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-sm mb-4 text-gray-700 dark:text-gray-300">
                You are enrolling to this course which is free that means You
                can now go directly to course
              </p>
              <div className="space-y-3 text-sm text-gray-800 dark:text-gray-300">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={() => setAgreedToTerms(!agreedToTerms)}
                    className="mt-1"
                  />
                  <span>
                    I agree that by continuing to course i accept the{" "}
                    <Link
                      href="/iLearn/terms&conditions"
                      className="text-primary dark:text-lightPrimary underline font-bold"
                    >
                      Teams & conditions
                    </Link>{" "}
                    regarding the course.
                  </span>
                </label>
              </div>
            </>
          )}

          {!isSubmitting && submitStatus === false && (
            <p className="body-2 leadin-tight py-2 mt-6 px-4 text-red-500">
              Something went wrong, please try again later.
            </p>
          )}
          {!isSubmitting && submitStatus === true && (
            <p className="body-2 leadin-tight py-2 mt-6 px-4 text-darkPrimary dark:text-green-400">
              Join request sent successfully.
            </p>
          )}

          <button
            onClick={() => {
              handleSendRequest();
              if (!hasPrice)
                router.push(`/iLearn/my-courses/study/${data._id}`);
            }}
            disabled={submitStatus ? submitStatus : isSubmitting}
            className="w-full mt-6 bg-primary text-white py-2 px-4 rounded-md hover:bg-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {hasPrice
              ? isSubmitting
                ? "Sending..."
                : submitStatus === false
                ? "try again"
                : "Send Join Request"
              : "Continue"}
          </button>
        </PopupModal>
      )}

      {issettingWindowOpen && (
        <PopupModal onClose={() => SetIsSettingWindowOpen(false)}>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-darkPrimary">
              Course Settings
            </h2>

            {data && session?.user.role === "instructor" ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-700 dark:text-gray-200">
                  As the instructor, you can manage this course rollout and
                  content.
                </p>

                <div className="flex items-center justify-between">
                  <span>Course Status:</span>
                  <button
                    onClick={toggleCoursePublish}
                    disabled={isUpdatingStatus || data.chapters < 3}
                    className={`px-4 py-1 rounded ${
                      coursePublished
                        ? "bg-red-500 hover:bg-red-600"
                        : "bg-green-500 hover:bg-green-600"
                    } text-white text-sm`}
                  >
                    {isUpdatingStatus
                      ? "Updating..."
                      : coursePublished
                      ? "Unpublish"
                      : "Publish"}
                  </button>
                </div>
                <p className="w-full flex justify-end mb-4">
                  You must at least have 3 chapters
                </p>
                <button
                  onClick={() =>
                    router.push(`/iLearn/instructor/course/${data?._id}/manage`)
                  }
                  className="button bg-primary text-white"
                >
                  Manage Course Content
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-700 dark:text-gray-200">
                  You are enrolled in this data. Here are your available
                  actions.
                </p>

                <button
                  onClick={() =>
                    alert("Feature not implemented: Track Progress")
                  }
                  className="button w-full bg-primary text-white"
                >
                  View Your Progress
                </button>

                <button
                  onClick={() => alert("Feature not implemented: Leave course")}
                  className="button w-full bg-red-500 text-white"
                >
                  Leave Course
                </button>
              </div>
            )}
          </div>
        </PopupModal>
      )}
      {isSubscriptionInsufficient && (
        <PopupModal onClose={() => setIsSubscriptionInsufficient(false)}>
          <h4 className="h4 font-bold">Insufficient fund</h4>
          <p className="body-2">
            You subscription is not enough to continue to this course, please
            upgrade to Pro plan or buy only this data.
          </p>
          <div className="flex justify-between space-x-4 pt-6">
            <button
              onClick={() => alert("Feature not implemented: Track Progress")}
              className="button w-full bg-primary text-white"
            >
              Later
            </button>

            <button
              onClick={() => alert("Feature not implemented: Leave course")}
              className="button w-full bg-red-500 text-white"
            >
              Upgrade
            </button>
          </div>
        </PopupModal>
      )}
    </>
  );
};

export default CourseDetails;
