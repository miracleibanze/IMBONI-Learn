"use client";

import { FC, useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useSession } from "next-auth/react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Crown, Settings, UserCircle2Icon } from "lucide-react";

import Error from "@/app/error";
import { CourseDetailsSkeleton } from "@/components/designs/Skeletons";
import {
  fetchDetailedCourse,
  setCourseStatus,
} from "@/redux/slices/coursesSlice";
import { updateUserField } from "@/redux/slices/userSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { pcBook1 } from "@/assets";
import { useTranslation } from "@/hooks/useTranslation";
import { Progress } from "@/components/UI/CoursesElements";
import CourseAnalytics from "@/components/CourseAnalytics";
import CourseModerate from "@/components/CourseModerate";
import CourseStudy from "@/components/CourseStudy";
import { UserType } from "@/type/User";
import { setBreadcrumbsEndpoint } from "@/redux/slices/BreadcrumbSlice";

const CourseDetails: FC = () => {
  const { t } = useTranslation("courseDetails");
  const params = useParams();
  // params is an array now
  const courseId = params.params?.[0];
  const redirect = params.params?.[1];
  if (courseId && redirect === "analytics")
    return <CourseAnalytics courseId={courseId} />;
  if (courseId && redirect === "moderate")
    return <CourseModerate courseId={courseId} />;
  if (courseId && redirect === "study")
    return <CourseStudy courseId={courseId} />;

  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { data, detailedCourseLoading, detailedCourseError } = useSelector(
    (state: RootState) => state.courses.detailedCourse
  );
  const { user } = useSelector((state: RootState) => state.user);
  const { data: session } = useSession();

  const [isSendRequest, setIsSendRequest] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPay, setAgreedToPay] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSettingWindowOpen, setIsSettingWindowOpen] = useState(false);
  const [coursePublished, setCoursePublished] = useState(
    data?.status === "Published"
  );
  const [isSubscriptionInsufficient, setIsSubscriptionInsufficient] =
    useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasPrice = data?.price && data.price > 0 ? true : false;
  const createdCourse =
    user?.createdCourses && user?.createdCourses.includes(data?._id || "");
  const enrolled = user?.myCourses && user?.myCourses.includes(data?._id || "");
  const enrolledProgress = user?.progress.find(
    (course: any) => course.courseId === courseId
  );

  useEffect(() => {
    if (courseId && data?._id !== courseId) {
      dispatch(fetchDetailedCourse(courseId));
    }
  }, [courseId, pathname]);

  useEffect(() => {
    if (detailedCourseLoading) setError(detailedCourseError);
  }, [detailedCourseError]);

  useEffect(() => {
    if (data && user?.joinRequests && user?.joinRequests.includes(data._id))
      setSubmitStatus(true);
  }, [user, data]);

  useEffect(() => {
    setCoursePublished(data?.status === "Published");
  }, [data?._id, data?.status]);

  useEffect(() => {
    dispatch(setBreadcrumbsEndpoint({ name: data?.title || "..." }));
  }, [data]);

  if (error)
    return <Error error={{ message: error }} reset={() => setError(null)} />;

  const handleSendRequest = async () => {
    if (!data || !user) return;
    if (!agreedToTerms) return alert(t("agreeTerms"));
    if (
      hasPrice &&
      !agreedToPay &&
      session?.user.role === "student" &&
      session?.user.subscriptionPlan !== "pro"
    )
      return alert(t("agreePay"));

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
            picture: user.picture,
          })
        : await axios.put("/api/courses/join-request", {
            courseId: data._id,
            userId: session?.user._id,
          });

      if (!res.data) {
        setSubmitStatus(false);
        return;
      }

      dispatch(
        hasPrice
          ? updateUserField({
              joinRequests: Array.from(
                new Set([...(user.joinRequests || []), data._id])
              ),
            })
          : updateUserField({
              myCourses: Array.from(
                new Set([...(user.myCourses || []), data._id])
              ),
            })
      );

      setSubmitStatus(true);
      setTimeout(() => setIsSendRequest(false), 500);
    } catch {
      setSubmitStatus(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleCoursePublish = async () => {
    try {
      setIsUpdatingStatus(true);
      setError(null);
      const res = await axios.patch(`/api/courses/${data?._id}`);
      const status = res.data.status;
      if (status === "Draft" || status === "Published") {
        setCoursePublished(status === "Published");
        dispatch(setCourseStatus(status));
      }
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update course publication status."
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const badge = () => {
    if (data?.plan === "pro") {
      return (
        <Crown className="absolute top-2 right-2 w-8 h-8 md:w-10 md:h-10 p-1.5 md:p-2 rounded-full bg-yellow-400 text-black" />
      );
    } else if (
      data?.students &&
      (data.instructor._id === session?.user._id ||
        session?.user.role === "admin")
    ) {
      return (
        <div className="absolute bottom-2 left-2 truncate py-1 px-3 rounded-full bg-zinc-300 text-black/90 font-semibold">{`${
          data.students.length
        } ${t("students")}`}</div>
      );
    }
    return null;
  };

  return (
    <>
      {!detailedCourseLoading ? (
        <>
          <div className="py-4 sm:px-4 px-2 w-full max-w-screen-2xl mx-auto grid lg:grid-cols-3 grid-cols-1 gap-6">
            <div className="lg:col-span-2">
              <div className="mb-4 relative ">
                <Image
                  src={pcBook1 || data?.thumbnail}
                  alt={data?.title || ""}
                  width={900}
                  height={450}
                  className="w-full aspect-[7/3] object-cover object-right-top rounded-lg shadow-md rounded-tr-3xl bg-primary dark:bg-darkPrimary"
                />
                {badge()}
              </div>

              <h1 className="text-3xl font-bold">{data?.title}</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                {data?.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {data?.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-primary text-white rounded-full text-sm cursor-pointer"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="grid sm:grid-cols-2 py-4">
                <div>
                  <p className="mt-4 text-lg font-semibold">
                    {t("price")}:{" "}
                    <span className="text-secondary px-2 bg-black/50 dark:bg-white/20">
                      {enrolled ? t("paid") : `$${data?.price}`}
                    </span>
                  </p>
                  <p>
                    {t("plan")}:{" "}
                    <span className="font-medium">{data?.plan}</span>
                  </p>
                  <p>
                    {t("level")}:{" "}
                    <span className="font-medium">{data?.level}</span>
                  </p>
                  <p>
                    {t("status")}:{" "}
                    <span className="font-medium text-secondary px-2 bg-black/50 dark:bg-white/20">
                      {data?.status}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="pt-4">
                    {t("category")}: {data?.category}
                  </p>
                  <p>
                    {t("language")}: {data?.language}
                  </p>
                  <p>
                    {t("chapters")}: {(data ? data.chapters : 0).toString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative lg:col-span-1 flex flex-col p-1 max-lg:w-full gap-3">
              <div className="relative rounded-lg p-3 border border-white/30 shadow shadow-opacityPrimary mb-6">
                <p className="text-primary">{t("instructor")}</p>
                <Link
                  href={data?.instructor._id || ""}
                  className="flex items-center"
                >
                  {data?.instructor?.picture ? (
                    <Image
                      src={data.instructor.picture}
                      alt={data.instructor.name}
                      width={40}
                      height={40}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : data?.instructor?.name ? (
                    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary text-white font-semibold">
                      {data.instructor.name.charAt(0).toUpperCase()}
                    </div>
                  ) : (
                    <UserCircle2Icon className="w-12 h-12 rounded-full text-gray-400" />
                  )}
                  <div className="ml-3 overflow-hidden">
                    <p className="text-gray-800 dark:text-zinc-200 font-semibold w-full line-clamp-1">
                      {data?.instructor.name}
                      {session &&
                        data?.instructor._id === session.user._id &&
                        ` (${t("you")})`}
                    </p>
                    <p className="text-gray-600 dark:text-zinc-100 w-full text-sm line-clamp-1">
                      {data?.instructor.email}
                    </p>
                  </div>
                </Link>
              </div>
              <div className="relative rounded-lg px-4 py-6 border border-white/30 shadow shadow-opacityPrimary mb-6 w-full flex-shrink-0 flex flex-col gap-6">
                {hasPrice && session?.user.role !== "admin" && (
                  <div>
                    <h2 className="text-xl font-bold text-darkPrimary mb-2">
                      {t("joinCourseTitle", {
                        title: (data ? data?.title : "").toString(),
                      })}
                    </h2>

                    <p className="text-sm mb-4 text-gray-700 dark:text-gray-300">
                      {t("joinCourseInstructions")}
                    </p>
                    <div className="space-y-3 text-sm text-gray-800 dark:text-gray-300">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={() => setAgreedToTerms(!agreedToTerms)}
                          className="mt-1"
                        />
                        <span>{t("agreeTermsText")}</span>
                      </label>
                      {session?.user.role === "student" &&
                        session?.user.subscriptionPlan !== "pro" && (
                          <label className="flex items-start gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={agreedToPay}
                              onChange={() => setAgreedToPay(!agreedToPay)}
                              className="mt-1"
                            />
                            <span>
                              {t("agreePayText", {
                                price: (data ? data.price : 0).toString(),
                              })}
                            </span>
                          </label>
                        )}
                    </div>

                    {agreedToPay && (
                      <div className="mt-4 p-3 rounded-md bg-opacityPrimary dark:bg-darkPrimary/20 border border-lightPrimary dark:border-primary text-sm dark:text-gray-300">
                        <p className="mb-1 font-semibold">
                          {t("paymentInstructions")}
                        </p>
                        <ul className="list-disc list-inside space-y-1">
                          <li>{t("bankInfo")}</li>
                          <li>{t("mobileMoneyInfo")}</li>
                          <li>{t("paymentReference")}</li>
                        </ul>
                      </div>
                    )}

                    {submitStatus === false && !isSubmitting && (
                      <p className="py-2 mt-6 px-4 text-red-500">
                        {t("submitError")}
                      </p>
                    )}
                    {submitStatus === true && !isSubmitting && (
                      <p className="py-2 mt-6 px-4 text-darkPrimary dark:text-green-400">
                        {t("submitSuccess")}
                      </p>
                    )}

                    <button
                      onClick={handleSendRequest}
                      disabled={submitStatus ?? isSubmitting}
                      className="w-full mt-6 bg-primary text-white py-2 px-4 rounded-md hover:bg-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {isSubmitting
                        ? t("sending")
                        : submitStatus === false
                        ? t("tryAgain")
                        : t("sendJoinRequest")}
                    </button>
                  </div>
                )}

                {/* 🎓 Student Dashboard */}
                {enrolled && enrolledProgress && (
                  <div>
                    <p className="h6 -translate-x-1 font-semibold text-primary">
                      {t("studentPanel.myProgress")}
                    </p>
                    <p className="body-2 mb-2">
                      {t("studentPanel.chaptersCompleted")}
                    </p>
                    <Progress
                      value={
                        (enrolledProgress.completedModules * 100) /
                        enrolledProgress.totalModules
                      }
                      track={enrolledProgress?.completedModules}
                    />
                    <p className="body-2 mb-8 flex justify-between items-start">
                      {Math.round(
                        (enrolledProgress.completedModules * 100) /
                          enrolledProgress.totalModules
                      ) > 0 && <span>{enrolledProgress.completedModules}</span>}
                      <span className="ml-auto">
                        {enrolledProgress.totalModules}
                      </span>
                    </p>
                    <p className="body-2 mb-2">
                      <strong>{t("studentPanel.note")}:&nbsp;</strong>
                      {t("studentPanel.noteContent")}
                    </p>
                  </div>
                )}

                {/* 🧑‍🏫 Creator (Instructor) Panel */}
                {createdCourse && session?.user.role !== "admin" && (
                  <div>
                    <h2 className="text-lg font-bold text-primary mb-2">
                      {t("creatorPanel.title")}
                    </h2>
                    <p className="mb-3">{t("creatorPanel.description")}</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>{t("creatorPanel.updateCourse")}</li>
                      <li>{t("creatorPanel.trackProgress")}</li>
                      <li>{t("creatorPanel.engageStudents")}</li>
                      <li>{t("creatorPanel.publishTips")}</li>
                    </ul>
                    <div className="mt-4 flex sm:flex-row flex-col flex-wrap gap-3">
                      <button
                        onClick={() =>
                          router.push(`/iLearn/courses/${data?._id}/edit`)
                        }
                        className="button bg-primary text-white px-4 py-2 rounded-md flex-1 w-full"
                      >
                        {t("creatorPanel.editCourse")}
                      </button>
                      <button
                        onClick={toggleCoursePublish}
                        disabled={isUpdatingStatus}
                        className="button bg-secondary text-white px-4 py-2 rounded-md flex-1 w-full"
                      >
                        {coursePublished
                          ? t("creatorPanel.unpublish")
                          : t("creatorPanel.publish")}
                      </button>
                    </div>

                    {/* Participants */}
                    <div className="mt-6">
                      <h2 className="text-xl font-bold text-gray-800 dark:text-primary mb-4">
                        {t("participants")} ({data?.students.length})
                      </h2>
                      <div className="flex flex-wrap gap-4 border border-zinc-400 dark:border-white/30 p-3 rounded-md">
                        {data?.participants &&
                        data?.participants?.length > 0 ? (
                          data.participants.map((user: Partial<UserType>) => (
                            <div
                              key={user._id}
                              className="flex items-center gap-3 rounded-xl hover:bg-zinc-300 dark:hover:bg-white/20 shadow border border-zinc-300 dark:border-white/20 shadow-black dark:shadow-lightPrimary p-4 w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33%-0.75rem)] flex-shrink-0"
                            >
                              <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
                                {user.picture ? (
                                  <Image
                                    src={user.picture}
                                    alt={user.name || "prof"}
                                    width={48}
                                    height={48}
                                    className="object-cover w-full h-full flex-shrink-0"
                                  />
                                ) : (
                                  <UserCircle2Icon className="w-8 h-8" />
                                )}
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-950 dark:text-white line-clamp-2">
                                  {user.name}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-zinc-300 line-clamp-2">
                                  {user.about || t("noBio")}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-zinc-400 text-bold dark:text-white/30">
                            {t("noParticipants")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 👤 General Visitor (Not enrolled, not creator, not admin) */}
                {!enrolled &&
                  !createdCourse &&
                  session?.user.role !== "admin" &&
                  !hasPrice && (
                    <div className="text-center text-gray-700 dark:text-gray-300">
                      <h2 className="text-xl font-bold">{t("previewTitle")}</h2>
                      <p className="mb-3">{t("previewDescription")}</p>
                      <button
                        onClick={() => setIsSendRequest(true)}
                        className="button bg-primary text-white px-6 py-2 rounded-md"
                      >
                        {t("joinFreeCourse")}
                      </button>
                    </div>
                  )}

                {/* 🛡️ Admin Panel */}
                {session?.user.role === "admin" && (
                  <div className="text-gray-800 dark:text-gray-200">
                    <h2 className="text-lg font-bold text-primary mb-2">
                      {t("adminPanel.title")}
                    </h2>
                    <p className="mb-3">{t("adminPanel.description")}</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>{t("adminPanel.manageCourses")}</li>
                      <li>{t("adminPanel.manageUsers")}</li>
                      <li>{t("adminPanel.viewAnalytics")}</li>
                    </ul>
                    <div className="mt-4 flex sm:flex-row flex-col flex-wrap gap-3">
                      <Link
                        href={`${pathname}/analytics`}
                        className="flex-1 w-full"
                      >
                        <button className="button bg-primary text-white px-4 py-2 rounded-md w-full">
                          {t("adminPanel.analytics")}
                        </button>
                      </Link>
                      <Link
                        href={`${pathname}/moderate`}
                        className="flex-1 w-full"
                      >
                        <button className="button bg-secondary text-white px-4 py-2 rounded-md w-full">
                          {t("adminPanel.moderate")}
                        </button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {data?.status !== "Published" && (
            <p className="text-red-600 dark:text-red-400 text-sm w-full text-end mt-4">
              {t("notPublished")}
            </p>
          )}

          <div
            className={`w-full flex pt-6 px-4 mb-12 gap-2 ${
              data?.instructor._id === session?.user._id || enrolled
                ? "justify-between"
                : "justify-end"
            }`}
          >
            {(data?.instructor._id === session?.user._id || enrolled) && (
              <button
                className="button bg-secondary text-white flex gap-2 items-center"
                onClick={() => setIsSettingWindowOpen(true)}
              >
                <Settings size={16} /> {t("settings")}
              </button>
            )}
            {(!hasPrice || session?.user.role === "admin") && (
              <button
                className="button bg-primary text-white flex gap-2 items-center disabled:bg-zinc-700/50"
                disabled={
                  data?.instructor._id !== session?.user._id &&
                  data?.status !== "Published"
                }
                onClick={() =>
                  session?.user.role !== "student" || enrolled
                    ? router.push(`${pathname}/study`)
                    : session?.user.subscriptionPlan === "basic" &&
                      data?.plan === "pro"
                    ? setIsSubscriptionInsufficient(true)
                    : setIsSendRequest(true)
                }
              >
                {enrolled ? t("continue") : t("joinCourse")} <ChevronRight />
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <CourseDetailsSkeleton />
        </>
      )}
    </>
  );
};

export default CourseDetails;
