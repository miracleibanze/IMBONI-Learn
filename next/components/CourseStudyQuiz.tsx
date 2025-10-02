"use client";

import { FC, useEffect, useState } from "react";
import { XCircle, CheckCircle2 } from "lucide-react";
import axios from "axios";
import { useSession } from "next-auth/react";

interface QuizProps {
  courseId: string;
  moduleId: number;
  options?: string[];
  answer?: number;
  completed?: boolean;
}

const ChapterQuiz: FC<QuizProps> = ({
  courseId,
  moduleId,
  options,
  answer,
  completed,
}) => {
  const [choice, setChoice] = useState<string | null>(null);
  const [grey, setGrey] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState<boolean>(false);

  useEffect(() => {
    if (completed !== undefined) {
      setSubmitted(completed);
      setGrey(completed);
    }
  }, [completed]);

  const handleSubmit = async () => {
    if (!choice) {
      setError("Please answer all questions before submitting.");
      return;
    }
    setError(null);

    setScore(choice !== null && Number(choice) === answer ? true : false);
    setSubmitted(true);

    try {
      await axios.post("/api/courses/chapters/quiz", {
        courseId,
        moduleId,
        score: choice !== null && Number(choice) === answer ? 1 : 0,
      });
    } catch (err) {
      console.error("Failed to submit quiz:", err);
      setError("Server error while saving results.");
    }
  };

  return (
    <>
      {options &&
        options.map((option, i) => (
          <label
            key={i}
            className={`flex py-1 px-2 rounded items-center space-x-2 ${
              !grey && submitted && i === answer && i.toString() !== choice
                ? "bg-green-600/30 font-semibold"
                : ""
            } ${
              !grey && submitted && i !== answer && i.toString() === choice
                ? "bg-red-600/30 font-semibold"
                : ""
            } ${
              !grey && submitted && i === answer && i.toString() === choice
                ? "bg-blue-600/30 font-semibold"
                : ""
            }`}
          >
            <input
              type="radio"
              name={`option-${i}`}
              value={i}
              checked={choice === i.toString()}
              onChange={(e) => {
                setChoice(i.toString());
              }}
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
          className="mt-4 bg-primary text-white px-4 py-2 rounded"
        >
          Submit Quiz
        </button>
      ) : (
        <div className="mt-4 flex items-center gap-2 text-green-600">
          <CheckCircle2 size={18} />
          <span>
            {grey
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
