"use client";

import { FC, useEffect, useState } from "react";
import axios from "axios";
import { IAnswer } from "@lib/models/Answers";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@redux/store";
import { usePathname } from "next/navigation";
import { fetchCoursesCreated } from "@redux/slices/coursesSlice";
import {
  fetchCreatedAssignments,
  MutableAssignment,
} from "@redux/slices/assignmentsSlice";
import { ArrowLeft, ChevronRight, Clock12, PlusIcon } from "lucide-react";
import PopupModal from "@components/designs/PopupModal";
import Link from "next/link";
import Container from "@components/designs/Container";
import { LoadingBar, LoadingCircle } from "@app/loading";
import { useTranslation } from "@/hooks/useTranslation";

interface AssignmentSubmissionsProps {
  assignmentId: string;
}

const AssignmentSubmissions: FC<AssignmentSubmissionsProps> = ({
  assignmentId,
}) => {
  const { t } = useTranslation("assignmentSubmissions");

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [selectedAssignment, setSelectedAssignment] =
    useState<MutableAssignment | null>(null);
  const [answers, setAnswers] = useState<IAnswer[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<IAnswer | null>(null);
  const [showFullCodeModal, setShowFullCodeModal] = useState(false);
  const [announced, setAnnounced] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();

  const { coursesCreated } = useSelector((state: RootState) => state.courses);
  const { createdAssignments } = useSelector(
    (state: RootState) => state.assignment
  );

  useEffect(() => {
    if (selectedAssignment?.students?.length) setAnnounced(true);
  }, [selectedAssignment]);

  useEffect(() => {
    if (!coursesCreated.data?.length) dispatch(fetchCoursesCreated());
    if (!createdAssignments.data?.length) dispatch(fetchCreatedAssignments());
  }, [dispatch, pathname]);

  const fetchAnswer = async (assignmentId: string) => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/assignments/${assignmentId}`);
      setAnswers(res.data || []);
    } catch (err) {
      console.error("Error fetching student answer:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStopAssignment = async () => {
    await axios.patch(`/api/assignments/${assignmentId}`, {
      deadlineReached: true,
    });
  };

  const handleAnnounceMarks = async () => {
    await axios.patch(`/api/assignments/${assignmentId}`, { showMarks: true });
  };

  const saveQuizMarks = async () => {
    if (!selectedAssignment) return;

    setLoading(true);
    const marks = answers.map((item) => ({
      name: item.name,
      id: item.userId,
      marks: item.score,
    }));
    const response = await axios.patch("/api/assignments/submit", {
      assignmentId: selectedAssignment._id,
      marks,
      type: selectedAssignment.type,
    });
    if (response.status === 200) setAnnounced(true);
    setLoading(false);
  };

  return (
    <Container>
      {!selectedAssignment && (
        <>
          <h2 className="text-2xl flex flex-wrap font-bold mb-4">
            <span className="w-full flex-1">{t("assignments")}</span>
            <Link href="/iLearn/create?type=Assignment" className="ml-auto">
              <button className="button bg-primary text-white flex items-center">
                <PlusIcon /> {t("create")}
              </button>
            </Link>
          </h2>

          <div className="w-full p-2">
            {coursesCreated.coursesCreatedLoading ? (
              <LoadingCircle />
            ) : coursesCreated.data.length ? (
              coursesCreated.data.map((course) => {
                const relatedAssignments = createdAssignments.data?.filter(
                  (a) => a.courseId === course._id
                );
                return (
                  <div className="w-full px-3" key={course._id}>
                    <p className="body-2 font-semibold text-secondary">
                      {course.title}
                    </p>
                    <div className="ml-4 py-2 flex flex-col">
                      {!loading ? (
                        relatedAssignments?.length ? (
                          relatedAssignments.map((item) => (
                            <div
                              key={item._id}
                              className="w-full font-light flex gap-2 hover:bg-zinc-300 dark:hover:bg-white/30 py-2 rounded-md px-2"
                              onClick={() => {
                                fetchAnswer(item._id);
                                setSelectedAssignment(item);
                              }}
                            >
                              <ChevronRight /> {item.title}
                            </div>
                          ))
                        ) : (
                          <p className="w-full text-bold text-center italic text-zinc-600 dark:text-white/50 text-xs">
                            {t("noAssignments")}
                          </p>
                        )
                      ) : (
                        <p className="w-full text-bold text-center skeleton-shimmer">
                          ...
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="w-full text-bold text-center">{t("noCourses")}</p>
            )}
          </div>
        </>
      )}

      {selectedAssignment && (
        <>
          <div>
            <button
              className="py-1 pr-2 pl-1 text-white bg-zinc-400 dark:bg-white/20 flex text-sm rounded-md mb-4"
              onClick={() => setSelectedAssignment(null)}
            >
              <ArrowLeft /> {t("back")}
            </button>
          </div>

          <h2 className="text-2xl font-bold mb-4 text-primary dark:text-lightPrimary">
            {`${selectedAssignment.type} : ${selectedAssignment.title}`}
          </h2>
          <p className="body-2">{selectedAssignment.description}</p>
          <p className="text-sm text-zinc-700 dark:text-white/70 mt-2 my-3 flex gap-2 items-center">
            <Clock12 size={16} /> {t("deadline")}:
            <span className="text-secondary">
              {selectedAssignment.deadline
                ? new Date(selectedAssignment.deadline).toLocaleString()
                : t("notYet")}
            </span>
          </p>

          <div className="flex gap-6 sm:flex-row flex-col h-full flex-1 sm:items-start">
            {loading ? (
              <LoadingBar />
            ) : (
              <>
                <div className="sm:w-1/3">
                  <label className="font-semibold mb-2 text-lg flex flex-col">
                    {t("submittedStudents")} {answers.length}
                  </label>
                  {answers.length ? (
                    answers.map((item, index) => (
                      <button
                        key={item.userId}
                        className="w-full font-light gap-2 hover:bg-zinc-300 dark:hover:bg-white/30 py-2 rounded-md px-2 leading-none text-start shadow-sm shadow-zinc-700 dark:shadow-white/50 flex justify-between"
                        onClick={() => setSelectedAnswer(item)}
                      >
                        <span>{`${index + 1}. ${item.name}`}</span>
                        {selectedAssignment.type === "quiz" && (
                          <span>{`${Math.round(
                            (item.score * 100) / item.totalQuestions
                          )}%`}</span>
                        )}
                      </button>
                    ))
                  ) : (
                    <p className="w-full text-center font-semibold italic h-40">
                      {t("noSubmissions")}
                    </p>
                  )}
                </div>

                <div className="sm:w-2/3 flex-1 min-h-20">
                  {selectedAnswer ? (
                    <div className="space-y-4 flex-1">
                      <h4 className="font-semibold text-lg">{`${t(
                        "submissionBy"
                      )} ${selectedAnswer.name}`}</h4>
                      <p>
                        <span className="text-[12px] text-secondary">
                          {selectedAnswer.createdAt &&
                            new Date(selectedAnswer.createdAt).toLocaleString()}
                        </span>
                      </p>

                      {selectedAssignment.type === "quiz" &&
                        selectedAssignment.questions?.map((q, idx) => (
                          <div
                            key={idx}
                            className="border p-3 rounded bg-gray-50 dark:bg-white/5"
                          >
                            <p className="font-medium">{`Q${idx + 1}: ${
                              q.question
                            }`}</p>
                            <ul className="ml-4 mt-1 space-y-1">
                              {q.options.map((opt, i) => {
                                let isCorrectButNotChoosen;
                                let isCorrectAndChoosen;
                                let isIncorrectAndChoosen;

                                if (
                                  selectedAnswer.answers &&
                                  selectedAnswer.answers.length > 0
                                ) {
                                  isCorrectButNotChoosen =
                                    i === q.correctIndex &&
                                    i.toString() !==
                                      selectedAnswer.answers[idx];

                                  isCorrectAndChoosen =
                                    i === q.correctIndex &&
                                    i.toString() ===
                                      selectedAnswer.answers[idx];

                                  isIncorrectAndChoosen =
                                    i !== q.correctIndex &&
                                    i.toString() ===
                                      selectedAnswer.answers[idx];
                                }

                                return (
                                  <li
                                    key={i}
                                    className={`p-1 rounded ${
                                      isCorrectAndChoosen
                                        ? "bg-green-100 dark:bg-green-800"
                                        : ""
                                    } ${
                                      isIncorrectAndChoosen
                                        ? "bg-red-100 dark:bg-red-800"
                                        : ""
                                    } ${
                                      isCorrectButNotChoosen
                                        ? "bg-opacityPrimary"
                                        : ""
                                    }`}
                                  >
                                    {opt} {isCorrectAndChoosen && "✅"}{" "}
                                    {isIncorrectAndChoosen && "❌"}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}

                      {selectedAssignment.type === "coding" && (
                        <div className="flex-1 w-full rounded-md border border-white p-4 space-y-4">
                          <div className="bg-black text-white p-4 rounded-md overflow-auto max-h-[300px] font-mono text-sm whitespace-pre-wrap">
                            <pre>{selectedAnswer.codeAnswer}</pre>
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
                                placeholder={`${t("marks")} ...%`}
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
                            <h3 className="text-xl font-semibold mb-3">{`${t(
                              "fullSubmissionBy"
                            )} ${selectedAnswer.name}`}</h3>
                            <div className="bg-black text-white p-4 rounded-md font-mono text-sm overflow-auto max-h-[70vh] whitespace-pre-wrap">
                              <pre>{selectedAnswer.codeAnswer}</pre>
                            </div>
                          </PopupModal>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="italic text-gray-600">{t("selectStudent")}</p>
                  )}
                </div>
              </>
            )}
          </div>

          {announced && (
            <p className="px-4 text-green-400 italic text-sm">
              {t("marksAnnounced")}
            </p>
          )}

          <div className="mt-6 flex gap-4">
            <button
              onClick={handleStopAssignment}
              className="bg-red-600 text-white px-4 py-2 rounded"
            >
              {t("stopAssignment")}
            </button>
            <button
              onClick={saveQuizMarks}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              {t("announceMarks")}
            </button>
          </div>
        </>
      )}
    </Container>
  );
};

export default AssignmentSubmissions;
