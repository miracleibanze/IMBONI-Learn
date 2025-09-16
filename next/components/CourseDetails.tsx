"use client";

import { FC, useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useSession } from "next-auth/react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Crown, Settings, UserCircle2Icon } from "lucide-react";

import Error from "@app/error";
import GoBack from "@components/GoBack";
import PopupModal from "@components/designs/PopupModal";
import { CourseDetailsSkeleton } from "@components/designs/Skeletons";
import { LoadingCircle } from "@app/loading";
import {
  fetchDetailedCourse,
  toggleCourseStatus,
} from "@redux/slices/coursesSlice";
import { updateUserField } from "@redux/slices/userSlice";
import { AppDispatch, RootState } from "@redux/store";
import { pcBook2 } from "@assets";
import { useTranslation } from "@/hooks/useTranslation";

const CourseDetails: FC = () => {
  const { t } = useTranslation("courseDetails");
  const { courseId }: { courseId: string } = useParams();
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

  const hasPrice = data?.price && data.price > 0;
  const enrolled = user?.myCourses.includes(data?._id || "");

  useEffect(() => {
    if (courseId && data?._id !== courseId) {
      dispatch(fetchDetailedCourse(courseId));
    }
  }, [courseId, pathname]);

  useEffect(() => {
    if (detailedCourseLoading) setError(detailedCourseError);
  }, [detailedCourseError]);

  useEffect(() => {
    if (data && user?.joinRequests.includes(data._id)) setSubmitStatus(true);
  }, [user, data]);

  if (error)
    return <Error error={{ message: error }} reset={() => setError(null)} />;

  const handleSendRequest = async () => {
    if (!data || !user) return;
    if (!agreedToTerms) return alert(t("agreeTerms"));
    if (hasPrice && !agreedToPay) return alert(t("agreePay"));

    try {
      setIsSubmitting(true);
      setSubmitStatus(null);

      const res = hasPrice
        ? await axios.post("/api/courses/join-request", {
            courseId: data._id,
            courseName: data.title,
            instructorId: data.instructor.id,
            instructorName: data.instructor.name,
            coursePrice: data.price,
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
          ? updateUserField({ joinRequests: [...user.joinRequests, data._id] })
          : updateUserField({ myCourses: [...user.myCourses, data._id] })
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
      const res = await axios.patch(`/api/courses/${data?._id}`);
      if (res.status === 200) setCoursePublished((prev) => !prev);
      dispatch(toggleCourseStatus());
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
      (data.instructor.id === session?.user._id ||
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
      <div className="min-h-screen dark:text-gray-100 md:p-6 p-4">
        <GoBack />
        {!detailedCourseLoading ? (
          <div className="max-w-4xl mx-auto bg-white dark:bg-opacityPrimary md:p-6 p-3 rounded-lg shadow-lg dark:border border-white/40">
            <div className="mb-4 relative">
              <Image
                src={pcBook2 || data?.thumbnail}
                alt={data?.title || ""}
                width={200}
                height={150}
                className="w-full md:h-72 h-52 object-cover rounded-lg shadow-md rounded-tr-3xl"
              />
              {badge()}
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
              {t("price")}:{" "}
              <span className="text-secondary">
                {enrolled ? t("paid") : `$${data?.price}`}
              </span>
            </p>
            <p>
              {t("plan")}: <span className="font-medium">{data?.plan}</span>
            </p>
            <p>
              {t("level")}: <span className="font-medium">{data?.level}</span>
            </p>
            <p>
              {t("status")}:{" "}
              <span className="font-medium text-secondary">{data?.status}</span>
            </p>
            <p>
              {t("category")}: {data?.category}
            </p>
            <p className="text-primary">{t("instructor")}</p>
            <Link
              href={data?.instructor.id || ""}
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
              ) : (
                <UserCircle2Icon className="w-12 h-12 rounded-full" />
              )}
              <div className="ml-3">
                <p className="text-gray-800 dark:text-zinc-200 font-semibold">
                  {data?.instructor.name}
                  {session &&
                    data?.instructor.id === session.user._id &&
                    ` (${t("you")})`}
                </p>
                <p className="text-gray-600 dark:text-zinc-100 text-sm">
                  {data?.instructor.email}
                </p>
              </div>
            </Link>
            <p>
              {t("language")}: {data?.language}
            </p>
            <p>
              {t("chapters")}: {(data ? data.chapters : 0).toString()}
            </p>

            {data?.status !== "Published" && (
              <p className="text-red-600 dark:text-red-400 text-sm w-full text-end mt-4">
                {t("notPublished")}
              </p>
            )}

            <div
              className={`w-full flex pt-6 px-4 gap-2 ${
                data?.instructor.id === session?.user._id || enrolled
                  ? "justify-between"
                  : "justify-end"
              }`}
            >
              {(data?.instructor.id === session?.user._id || enrolled) && (
                <button
                  className="button bg-secondary text-white flex gap-2 items-center"
                  onClick={() => setIsSettingWindowOpen(true)}
                >
                  <Settings size={16} /> {t("settings")}
                </button>
              )}
              <button
                className="button bg-primary text-white flex gap-2 items-center disabled:bg-zinc-700/50"
                disabled={
                  data?.instructor.id !== session?.user._id &&
                  data?.status !== "Published"
                }
                onClick={() =>
                  enrolled
                    ? router.push(`/iLearn/courses/${data?._id}?study=true`)
                    : session?.user.subscriptionPlan === "basic" &&
                      data?.plan === "pro"
                    ? setIsSubscriptionInsufficient(true)
                    : setIsSendRequest(true)
                }
              >
                {enrolled ? t("continue") : t("joinCourse")} <ChevronRight />
              </button>
            </div>
          </div>
        ) : (
          <>
            <CourseDetailsSkeleton />
            <LoadingCircle />
          </>
        )}
      </div>

      {/* Join Course Modal */}
      <PopupModal
        visible={!!data && isSendRequest}
        onClose={() => setIsSendRequest(false)}
      >
        <h2 className="text-xl font-bold text-darkPrimary mb-2">
          {t("joinCourseTitle", {
            title: (data ? data?.title : "").toString(),
          })}
        </h2>

        {hasPrice ? (
          <>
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
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToPay}
                  onChange={() => setAgreedToPay(!agreedToPay)}
                  className="mt-1"
                />
                <span>
                  {t("agreePayText", { price: (data?.price).toString() })}
                </span>
              </label>
            </div>

            {agreedToPay && (
              <div className="mt-4 p-3 rounded-md bg-opacityPrimary dark:bg-darkPrimary/20 border border-lightPrimary dark:border-primary text-sm dark:text-gray-300">
                <p className="mb-1 font-semibold">{t("paymentInstructions")}</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t("bankInfo")}</li>
                  <li>{t("mobileMoneyInfo")}</li>
                  <li>{t("paymentReference")}</li>
                </ul>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm mb-4 text-gray-700 dark:text-gray-300">
            {t("freeCourseText")}
          </p>
        )}

        {submitStatus === false && !isSubmitting && (
          <p className="py-2 mt-6 px-4 text-red-500">{t("submitError")}</p>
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
            : hasPrice
            ? t("sendJoinRequest")
            : t("continue")}
        </button>
      </PopupModal>
    </>
  );
};

export default CourseDetails;
