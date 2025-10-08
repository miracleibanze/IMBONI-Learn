"use client";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { useEffect, useState } from "react";
import {
  fetchpendingAssignments,
  MutableAssignment,
  setSubmittedAssignments,
} from "@/redux/slices/assignmentsSlice";
import { LineSkeleton } from "@/components/designs/Skeletons";
import Image from "next/image";
import { CheckCheck, UserCircle2Icon } from "lucide-react";
import Link from "next/link";
import AssignmentDetailModal from "@/components/dashboard/AssignmentDetail";
import { usePathname, useRouter } from "next/navigation";
import ErrorBox from "@/components/ErrorBox";
import PopupModal from "@/components/designs/PopupModal";
import axios from "axios";
import { IAnswer } from "@/lib/models/Answers";
import { LoadingBar } from "@/app/loading";
import Container from "@/components/designs/Container";
import { useTranslation } from "@/hooks/useTranslation";

export default function Page() {
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setReferenceId(params.get("ref"));
    }
  }, []);

  const { t } = useTranslation("assignments");
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedAssignment, setSelectedAssignment] =
    useState<MutableAssignment | null>(null);
  const { submittedAssignments } = useSelector(
    (state: RootState) => state.assignment
  );
  const [imgError, setImgError] = useState(false);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [myAnswers, setMyAnswers] = useState<IAnswer | null>(null);
  const [showFullCodeModal, setShowFullCodeModal] = useState(false);
  const { data, loading, error } = useSelector(
    (state: RootState) => state.assignment.pendingAssignments
  );
  const { user } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (!data || data.length === 0) {
      dispatch(fetchpendingAssignments());
    }
  }, [dispatch, pathname]);

  const fetchAnswer = async (assignmentId: string) => {
    setLoadingAnswers(true);
    try {
      const res = await axios.get(`/api/assignments/${assignmentId}?one=true`);
      setMyAnswers(res.data[0]);
    } catch (err) {
      // console.log("Error fetching student answer:", err);
    } finally {
      setLoadingAnswers(false);
    }
  };

  useEffect(() => {
    if (referenceId && !myAnswers) {
      fetchAnswer(referenceId);
    }
    setSelectedAssignment(
      data.find((item) => item._id.toString() === referenceId) || null
    );
  }, [referenceId, data, pathname, myAnswers]);

  return (
    <>
      {!selectedAssignment && (
        <Container>
          <h1 className="text-3xl font-bold mb-6 text-darkPrimary dark:text-primary">
            {t("pendingAssignments")}
          </h1>
          <section className="space-y-5 md:px-6 px-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg bg-zinc-100 dark:bg-opacityPrimary border dark:border-white/30"
                >
                  <LineSkeleton index={3} assignment={true} />
                </div>
              ))
            ) : data && data.length > 0 ? (
              data.map((assignment) => {
                const isSubmitted = submittedAssignments.data.includes(
                  assignment._id
                );
                return (
                  <div
                    key={assignment._id}
                    className="p-4 bg-white dark:bg-white/5 shadow-sm rounded-lg border border-gray-200 dark:border-white/30 transition hover:shadow-md"
                  >
                    {/* Assignment Details */}
                    <div
                      className="block group mb-4"
                      onClick={() => {
                        if (!isSubmitted) {
                          dispatch(
                            setSubmittedAssignments([
                              ...submittedAssignments.data,
                              assignment._id,
                            ])
                          );
                        }
                        if (assignment.isClosed === true) {
                          router.push(
                            `/iLearn/assignments?ref=${assignment?._id}`
                          );
                        } else {
                          setSelectedAssignment(assignment);
                        }
                      }}
                    >
                      <h2 className="h5 font-semibold text-darkPrimary dark:text-primary group-hover:underline flex justify-between">
                        {assignment.title}{" "}
                        {((user && assignment.students.includes(user._id)) ||
                          isSubmitted) && (
                          <span className="text-darkPrimary flex mx-2 items-center">
                            <CheckCheck />
                            {t("done")}
                          </span>
                        )}
                      </h2>
                      <p className="body-2 text-gray-600 dark:text-gray-300 mt-1">
                        {assignment.description}
                      </p>
                      <p className="body-2 mt-2 font-medium text-zinc-700 dark:text-white/70">
                        {t("deadline")}:{" "}
                        <span className="font-semibold">
                          {new Date(assignment.deadline).toLocaleDateString()}
                        </span>
                      </p>
                      <p className="body-2 font-semibold text-darkPrimary dark:text-primary mt-2">
                        {t("role")}: {assignment.createdBy.role}
                      </p>
                    </div>

                    {/* Instructor Info */}
                    <Link
                      href={`/iLearn/profile/${
                        assignment.createdBy.username || assignment.createdBy.id
                      }`}
                      className="flex items-center gap-3 group px-3"
                      aria-label={`Go to instructor profile ${assignment.createdBy.name}`}
                    >
                      {assignment.createdBy.picture && !imgError ? (
                        <Image
                          src={assignment.createdBy.picture}
                          alt={`${assignment.createdBy.name}'s profile`}
                          width={48}
                          height={48}
                          className="w-12 h-12 rounded-full object-cover border"
                          onError={() => setImgError(true)} // fallback if image fails to load
                        />
                      ) : assignment.createdBy.name ? (
                        <div className="w-12 h-12 rounded-full border bg-gray-100 flex items-center justify-center text-gray-700 font-semibold text-lg">
                          {assignment.createdBy.name.charAt(0).toUpperCase()}
                        </div>
                      ) : (
                        <UserCircle2Icon className="w-12 h-12 text-gray-500" />
                      )}
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-white group-hover:underline">
                          {assignment.createdBy.name}
                        </p>
                        <p className="body-2 text-gray-600 dark:text-gray-400 group-hover:underline">
                          {assignment.createdBy.about}
                        </p>
                      </div>
                    </Link>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 body-2">
                  {t("noAssignments")}
                </p>
              </div>
            )}
          </section>

          {error && <ErrorBox />}
        </Container>
      )}

      <PopupModal
        visible={selectedAssignment?.isClosed === false ? true : false}
        onClose={() => setSelectedAssignment(null)}
      >
        {selectedAssignment && (
          <AssignmentDetailModal
            assignment={selectedAssignment}
            completed={
              user ? selectedAssignment.students.includes(user._id) : false
            }
            close={() => setSelectedAssignment(null)}
          />
        )}
      </PopupModal>

      <PopupModal
        visible={
          referenceId || selectedAssignment?.isClosed === true ? true : false
        }
        onClose={() => router.push("/iLearn/assignments")}
      >
        <div className="flex-1 min-h-[50vh]">
          {myAnswers ? (
            <div className="space-y-4 flex-1">
              <h4 className="font-semibold text-lg">
                {t("submissionBy", { name: myAnswers.name })}
              </h4>
              <p>
                <span className="text-[12px] text-primary">
                  {myAnswers.createdAt &&
                    new Date(myAnswers.createdAt).toLocaleString()}
                </span>
              </p>
              <p className="w-full flex justify-end text-2xl font-bold text-secondary whitespace-nowrap">
                <span>{t("marks")}:&nbsp;</span>
                <span>{` ${myAnswers.score}/${myAnswers.totalQuestions}`}</span>
              </p>

              {selectedAssignment?.type === "quiz" &&
                selectedAssignment?.questions &&
                selectedAssignment?.questions.map((q, idx) => (
                  <div
                    key={selectedAssignment?._id + " assignment " + idx}
                    className="border p-3 rounded bg-gray-50 dark:bg-white/5"
                  >
                    <p className="font-medium">
                      {t("question", {
                        index: (idx + 1).toString(),
                        text: q.question,
                      })}
                    </p>
                    <ul className="ml-4 mt-1 space-y-1">
                      {q.options.map((opt, i) => {
                        let isCorrectButNotChoosen;
                        let isCorrectAndChoosen;
                        let isIncorrectAndChoosen;

                        if (myAnswers.answers && myAnswers.answers.length > 0) {
                          isCorrectButNotChoosen =
                            i === q.correctIndex &&
                            i.toString() !== myAnswers.answers[idx];

                          isCorrectAndChoosen =
                            i === q.correctIndex &&
                            i.toString() === myAnswers.answers[idx];

                          isIncorrectAndChoosen =
                            i !== q.correctIndex &&
                            i.toString() === myAnswers.answers[idx];
                        }

                        return (
                          <li
                            key={i}
                            className={`p-1 rounded ${
                              isCorrectAndChoosen &&
                              "bg-green-100 dark:bg-green-800"
                            } ${
                              isIncorrectAndChoosen &&
                              "bg-red-100 dark:bg-red-800 stroke-current"
                            } ${isCorrectButNotChoosen && "bg-opacityPrimary"}`}
                          >
                            {opt}
                            {isCorrectAndChoosen && " ✅"}
                            {isIncorrectAndChoosen && " ❌"}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}

              {selectedAssignment?.type === "coding" && (
                <div className="flex-1 w-full rounded-md border border-white p-4 space-y-4">
                  <div className="bg-black text-white p-4 rounded-md overflow-auto max-h-[300px] font-mono text-sm whitespace-pre-wrap">
                    <pre>{myAnswers.codeAnswer}</pre>
                  </div>

                  <div className="relative flex justify-between">
                    <button
                      onClick={() => setShowFullCodeModal(true)}
                      className="button text-sm text-primary bg-secondary"
                    >
                      {t("viewFullscreen")}
                    </button>

                    <div className="relative flex">
                      <input
                        type="text"
                        placeholder={t("marksPlaceholder")}
                        className="bg-inherit outline-none px-2 border border-zinc-300 dark:border-white/50 rounded-l"
                      />
                      <button className="button text-sm text-secondary bg-primary rounded-l-none">
                        {t("score")}
                      </button>
                    </div>
                  </div>

                  <PopupModal
                    visible={showFullCodeModal}
                    width={35}
                    onClose={() => setShowFullCodeModal(false)}
                  >
                    <h3 className="text-xl font-semibold mb-3">
                      {t("fullSubmissionBy", { name: myAnswers.name })}
                    </h3>
                    <div className="bg-black text-white p-4 rounded-md font-mono text-sm overflow-auto max-h-[70vh] whitespace-pre-wrap">
                      <pre>{myAnswers.codeAnswer}</pre>
                    </div>
                  </PopupModal>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full min-h-[100rem]">
              <LoadingBar />
              {JSON.stringify(myAnswers)}
            </div>
          )}
        </div>
      </PopupModal>
    </>
  );
}
