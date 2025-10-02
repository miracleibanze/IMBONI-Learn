"use client";

import { FC, useState } from "react";
import { X, CheckCircle2, Code2, XCircle, CheckCheck } from "lucide-react";
import {
  MutableAssignment,
  setSubmittedAssignments,
} from "@/redux/slices/assignmentsSlice";
import axios from "axios";
import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { useTranslation } from "@/hooks/useTranslation";

interface AssignmentDetailProps {
  assignment: MutableAssignment;
  completed: boolean;
  close: () => void;
}

const AssignmentDetailModal: FC<AssignmentDetailProps> = ({
  assignment,
  completed,
  close,
}) => {
  const { t } = useTranslation("Assignments");
  const [answers, setAnswers] = useState<(number | string)[]>(
    assignment.questions ? assignment.questions.map(() => "") : []
  );
  const [codeAnswer, setCodeAnswer] = useState<string>("");
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const dispatch = useDispatch<AppDispatch>();
  const { submittedAssignments } = useSelector(
    (state: RootState) => state.assignment
  );
  const { data: session } = useSession();

  const overDueDate = new Date(assignment.deadline) < new Date() && !completed;

  const handleQuizSubmit = async () => {
    const unanswered = answers.some((answer) => answer === "");
    if (unanswered) {
      setError(t("errorIncomplete"));
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const submittedAssignment = {
        userId: session?.user._id || "00000",
        type: "quiz",
        name: session?.user.name || "",
        assignmentId: assignment._id,
        assignmentName: assignment.title,
        answers: answers.map((answer) => Number(answer)),
      };

      const response = await axios.post(
        "/api/assignments/submit",
        submittedAssignment
      );

      if (response.status !== 201) {
        setError(t("errorSubmitFail"));
        return;
      }

      setSubmitting(false);
      setSubmitted(true);
      dispatch(
        setSubmittedAssignments([...submittedAssignments.data, assignment._id])
      );
      close();
    } catch (err: any) {
      console.error("Quiz submission error:", err);
      setError(t("errorServer"));
    }
  };

  const handleCodeSubmit = async () => {
    if (!codeAnswer.trim()) {
      setError(t("errorCodeEmpty"));
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const submittedAssignment = {
        userId: session?.user._id || "00000",
        type: "coding",
        name: session?.user.name || "",
        assignmentId: assignment._id,
        assignmentName: assignment.title,
        codeAnswer,
      };

      const response = await axios.post(
        "/api/assignments/submit",
        submittedAssignment
      );

      if (response.status !== 201) {
        setError(t("errorSubmitFail"));
        return;
      }

      setSubmitting(false);
      setSubmitted(true);
      dispatch(
        setSubmittedAssignments([...submittedAssignments.data, assignment._id])
      );
      close();
    } catch (err: any) {
      console.error("Code submission error:", err);
      setError(t("errorServer"));
    }
  };

  return (
    <>
      <h2 className="text-2xl font-bold text-darkPrimary dark:text-primary mb-2">
        {assignment.title}
        {completed && (
          <div className="w-full flex justify-end">
            <div className="text-green-600 flex mx-2 ml-auto body-1">
              <CheckCheck className="mt-0.5" />
              {t("done")}
            </div>
          </div>
        )}
        {assignment.isClosed === false ? (
          overDueDate && (
            <div className="w-full flex justify-end">
              <span className="text-secondary flex mx-2 border border-red-500 body-1">
                <X className="mt-0.5" />
                {t("deadlineReached")}
              </span>
            </div>
          )
        ) : (
          <div className="w-full flex justify-end">
            <span className="text-red-500 flex mx-2 border border-red-500 body-1">
              <X className="mt-0.5" />
              {t("closed")}
            </span>
          </div>
        )}
      </h2>

      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
        {assignment.description}
      </p>
      <p className="text-xs text-gray-400 mb-2">
        {t("deadline")}: {new Date(assignment.deadline).toLocaleString()}
      </p>

      {assignment.type === "quiz" && assignment.questions && (
        <div
          className={`space-y-6 ${
            submitted || completed || overDueDate
              ? "text-gray-500 dark:text-gray-400"
              : ""
          }`}
        >
          {assignment.questions.map((q, qIndex) => (
            <div key={qIndex} className="border-b pb-4">
              <p className="font-semibold mb-2">{q.question}</p>
              <div className="space-y-1">
                {q.options.map((option: any, i: number) => (
                  <label key={i} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name={`question-${qIndex}`}
                      value={i}
                      checked={answers[qIndex] === i.toString()}
                      onChange={(e) => {
                        const updated = [...answers];
                        updated[qIndex] = e.target.value;
                        setAnswers(updated);
                      }}
                      disabled={submitted || completed || overDueDate}
                    />
                    <span className="text-sm">{option}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          {error && (
            <div className="mt-6 text-red-600 dark:text-red-400 flex items-center gap-2">
              <XCircle />
              {error}
            </div>
          )}
          <button
            onClick={handleQuizSubmit}
            disabled={submitted || completed || overDueDate || submitting}
            className="mt-4 bg-primary text-white px-4 py-2 rounded disabled:opacity-50 disabled:bg-gray-500"
          >
            {!submitting ? t("submitQuiz") : t("submitting")}
          </button>
        </div>
      )}

      {assignment.type === "coding" && (
        <div className="mt-4">
          <div className="mb-4">
            <p className="font-semibold text-secondary dark:text-secondary">
              <Code2 className="inline mr-1" /> {t("codingInstructions")}
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {assignment.codeInstructions || t("codePlaceholder")}
            </p>
          </div>
          <textarea
            value={codeAnswer}
            onChange={(e) => setCodeAnswer(e.target.value)}
            className="w-full min-h-[200px] p-3 border rounded bg-zinc-100 dark:bg-white/5 text-sm"
            placeholder={t("codeInput")}
            disabled={submitted || completed || overDueDate}
          />
          {error && (
            <div className="mt-6 text-red-600 dark:text-red-400 flex items-center gap-2">
              <XCircle />
              {error}
            </div>
          )}
          <button
            onClick={handleCodeSubmit}
            disabled={submitted || completed || overDueDate || submitting}
            className="mt-4 bg-primary text-white px-4 py-2 rounded disabled:opacity-50 disabled:bg-gray-500"
          >
            {!submitting ? t("submitCode") : t("submitting")}
          </button>
        </div>
      )}

      {submitted && (
        <div className="mt-6 text-darkPrimary dark:text-primary flex items-center gap-2">
          <CheckCircle2 /> {t("submitted")}
        </div>
      )}
    </>
  );
};

export default AssignmentDetailModal;
