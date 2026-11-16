"use client";

import { FC, useEffect, useState } from "react";
import { XCircle, CheckCircle2 } from "lucide-react";
import axios from "axios";

interface QuizProps {
  courseId: string;
  moduleId: number;
  options?: string[];
  completed?: boolean;
}

const ChapterQuiz: FC<QuizProps> = ({
  courseId,
  moduleId,
  options,
  completed,
}) => {
  const [choice, setChoice] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState<boolean | null>(null);

  useEffect(() => {
    setChoice(null);
    setSubmitted(Boolean(completed));
    setSubmitting(false);
    setError(null);
    setScore(null);
  }, [courseId, moduleId, completed]);

  const handleSubmit = async () => {
    if (choice === null) {
      setError("Please answer all questions before submitting.");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const response = await axios.post("/api/courses/chapters/quiz", {
        courseId,
        moduleId,
        selectedOption: Number(choice),
      });
      setScore(response.data.score === 1);
      setSubmitted(true);
    } catch (err) {
      console.error("Failed to submit quiz:", err);
      setError("Server error while saving results.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {options &&
        options.map((option, i) => (
          <label
            key={i}
            className={`flex py-1 px-2 rounded items-center space-x-2 ${
              submitted && choice === i.toString()
                ? score
                  ? "bg-green-600/30 font-semibold"
                  : "bg-red-600/30 font-semibold"
                : ""
            }`}
          >
            <input
              type="radio"
              name={`quiz-${courseId}-${moduleId}`}
              value={i}
              checked={choice === i.toString()}
              onChange={() => setChoice(i.toString())}
              disabled={submitted}
            />
            <span className={`text-sm `}>{option}</span>
          </label>
        ))}

      {error && (
        <div className="mt-4 text-red-600 flex items-center gap-2">
          <XCircle size={18} /> {error}
        </div>
      )}

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="mt-4 bg-primary text-white px-4 py-2 rounded"
        >
          {submitting ? "Saving..." : "Submit Quiz"}
        </button>
      ) : (
        <div className="mt-4 flex items-center gap-2 text-green-600">
          <CheckCircle2 size={18} />
          <span>
            {completed
              ? "Done"
              : `Submitted! ${
                  score === true ? "Correct answer" : "Wrong answer"
                }`}
          </span>
        </div>
      )}
    </>
  );
};

export default ChapterQuiz;
