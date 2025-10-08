"use client";

import React, { FC, useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { fetchCoursesCreated } from "@/redux/slices/coursesSlice";
import { Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { IAnswerQuestion } from "@/lib/models/Answers";
import { useTranslation } from "@/hooks/useTranslation";

const AssignmentForm: FC = () => {
  const { t } = useTranslation("assignmentForm");
  const searchParams = useSearchParams();
  const create = searchParams.get("course");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [type, setType] = useState<"quiz" | "coding">("quiz");
  const [courseId, setCourseId] = useState("");
  const [codeInstructions, setCodeInstructions] = useState("");
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState<IAnswerQuestion[]>([
    { question: "", options: [], correctIndex: 0 },
  ]);

  const [maxScore, setMaxScore] = useState(100);
  const [gradingCriteria, setGradingCriteria] = useState("");
  const [autoGraded, setAutoGraded] = useState(true);
  const [requiresManualGrading, setRequiresManualGrading] = useState(false);

  const { coursesCreated } = useSelector((state: RootState) => state.courses);
  const { user } = useSelector((state: RootState) => state.user);
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const dispatch = useDispatch<AppDispatch>();

  // Fetch courses
  useEffect(() => {
    if (coursesCreated.data.length === 0) dispatch(fetchCoursesCreated());
  }, [pathname, dispatch]);

  useEffect(() => {
    if (create) {
      setCourseId(
        coursesCreated.data.find((item: any) => item.title === create)?._id ||
          ""
      );
    }
  }, [pathname, create, coursesCreated.data]);

  // Auto-set grading options based on type
  useEffect(() => {
    if (type === "quiz") {
      setAutoGraded(true);
      setRequiresManualGrading(false);
    } else if (type === "coding") {
      setAutoGraded(false);
      setRequiresManualGrading(true);
    }
  }, [type]);

  const handleQuestionChange = (index: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, question: value } : q))
    );
  };

  const handleAddOption = (
    qIndex: number,
    optionText: string,
    markCorrect: boolean
  ) => {
    if (!optionText.trim()) return;
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const newOptions = [...q.options, optionText];
        return {
          ...q,
          options: newOptions,
          correctIndex: markCorrect ? newOptions.length - 1 : q.correctIndex,
        };
      })
    );
  };

  const handleRemoveOption = (qIndex: number, optIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const newOptions = q.options.filter((_, j) => j !== optIndex);
        let newCorrectIndex = q.correctIndex;
        if (optIndex === q.correctIndex) newCorrectIndex = 0;
        else if (optIndex < q.correctIndex)
          newCorrectIndex = q.correctIndex - 1;
        return { ...q, options: newOptions, correctIndex: newCorrectIndex };
      })
    );
  };

  const handleSetCorrect = (qIndex: number, optIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIndex ? { ...q, correctIndex: optIndex } : q))
    );
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { question: "", options: [], correctIndex: 0 },
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !deadline || !courseId.trim()) {
      setError(t("fillAllFields"));
      return;
    }

    if (type === "quiz") {
      if (
        questions.length === 0 ||
        questions.some(
          (q) =>
            !q.question.trim() || q.options.length < 2 || q.correctIndex == null
        )
      ) {
        alert(t("quizValidation"));
        return;
      }
    }

    if (type === "coding" && !codeInstructions.trim()) {
      setError(t("codingInstructionsRequired"));
      return;
    }

    try {
      await axios.post("/api/assignments", {
        title,
        description,
        courseTitle: coursesCreated.data.find((item) => item._id === courseId)
          ?.title,
        type,
        deadline,
        courseId,
        picture: user?.picture,
        questions: type === "quiz" ? questions : [],
        codeInstructions: type === "coding" ? codeInstructions : "",
        maxScore,
        gradingCriteria,
        autoGraded,
        requiresManualGrading,
      });

      alert(t("successMessage"));
      router.push(`/iLearn/${session?.user.role}/assignments`);
    } catch (err: any) {
      alert(err.response?.data?.error || t("createFailed"));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      {!coursesCreated.coursesCreatedLoading &&
        coursesCreated.data.length === 0 && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded">
            <p className="font-medium">{t("noCourses")}</p>
            <p>{t("createCourseFirst")}</p>
          </div>
        )}

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
          <p>{error}</p>
        </div>
      )}

      {/* Basic Info */}
      <div className="dark:bg-white/5 dark:border border-white/50 p-6 rounded-lg dark:shadow-md">
        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
          {t("basicInfo")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label={t("title")}
            placeholder={t("titlePlaceholder")}
            value={title}
            onChange={setTitle}
            required
          />
          <TextareaField
            label={t("description")}
            placeholder={t("descriptionPlaceholder")}
            value={description}
            onChange={setDescription}
            required
          />
          <InputField
            label={t("deadline")}
            type="datetime-local"
            value={deadline}
            onChange={setDeadline}
            required
          />
          <InputField
            label={t("maxScore")}
            type="number"
            min={0}
            max={1000}
            value={maxScore}
            onChange={(val: any) => setMaxScore(Number(val))}
          />
          <SelectField
            label={t("course")}
            value={courseId}
            onChange={setCourseId}
            options={coursesCreated.data.map((c) => ({
              value: c._id,
              label: c.title,
            }))}
            placeholder={t("selectCourse")}
            loading={coursesCreated.coursesCreatedLoading}
          />
          <SelectField
            label={t("assignmentType")}
            value={type}
            onChange={(val: any) => setType(val as "quiz" | "coding")}
            options={[
              { value: "quiz", label: t("quiz") },
              { value: "coding", label: t("coding") },
            ]}
          />
        </div>
      </div>

      {/* Grading Options */}
      <div className="dark:bg-white/5 dark:border border-white/50 p-6 rounded-lg dark:shadow-md">
        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
          {t("gradingOptions")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CheckboxField
            label={t("autoGraded")}
            checked={autoGraded}
            onChange={setAutoGraded}
            disabled={type === "coding"}
            tooltip={type === "coding" ? t("autoGradedDisabled") : ""}
          />
          <CheckboxField
            label={t("requiresManualGrading")}
            checked={requiresManualGrading}
            onChange={setRequiresManualGrading}
            disabled={type === "quiz"}
            tooltip={type === "quiz" ? t("manualGradingDisabled") : ""}
          />
        </div>
        <TextareaField
          label={t("gradingCriteria")}
          placeholder={t("gradingCriteriaPlaceholder")}
          value={gradingCriteria}
          onChange={setGradingCriteria}
          rows={3}
        />
      </div>

      {/* Quiz Questions */}
      {type === "quiz" && (
        <div className="dark:bg-white/5 dark:border border-white/50 p-6 rounded-lg dark:shadow-md">
          <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
            {t("quizQuestions")}
          </h2>
          {questions.map((q, qIndex) => (
            <div
              key={qIndex}
              className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-700 dark:text-gray-300">
                  {t("question", { number: (qIndex + 1).toString() })}
                </h3>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(qIndex)}
                    className="text-red-600 hover:text-red-800 flex items-center text-sm"
                  >
                    <Trash2 size={16} className="mr-1" />
                    {t("remove")}
                  </button>
                )}
              </div>
              <InputField
                value={q.question}
                onChange={(val: any) => handleQuestionChange(qIndex, val)}
                placeholder={t("questionPlaceholder")}
              />
              <h4 className="font-medium text-gray-700 dark:text-gray-300">
                {t("options")}
              </h4>
              {q.options.map((opt, optIndex) => (
                <div
                  key={optIndex}
                  className="flex items-center justify-between p-2 bg-gray-50 dark:bg-white/5 rounded"
                >
                  <label className="flex items-center gap-3 flex-1">
                    <input
                      type="radio"
                      name={`correct-${qIndex}`}
                      checked={q.correctIndex === optIndex}
                      onChange={() => handleSetCorrect(qIndex, optIndex)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                      {opt}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(qIndex, optIndex)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <OptionInput
                onAdd={(opt: string, mark: boolean) =>
                  handleAddOption(qIndex, opt, mark)
                }
                t={t}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddQuestion}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
          >
            {t("addQuestion")}
          </button>
        </div>
      )}

      {/* Coding Instructions */}
      {type === "coding" && (
        <div className="dark:bg-white/5 dark:border border-white/50 p-6 rounded-lg dark:shadow-md">
          <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
            {t("codingDetails")}
          </h2>
          <TextareaField
            label={t("codeInstructions")}
            placeholder={t("codeInstructionsPlaceholder")}
            value={codeInstructions}
            onChange={setCodeInstructions}
            rows={5}
            required
          />
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          className="mr-4 px-6 py-2 border rounded-lg"
        >
          {t("cancel")}
        </button>
        <button
          type="submit"
          disabled={coursesCreated.data.length === 0}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
        >
          {t("createAssignment")}
        </button>
      </div>
    </form>
  );
};

/** --- Helper Components --- */
function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  min,
  max,
}: any) {
  return (
    <div className="md:col-span-2">
      {label && <label className="block mb-2 font-medium">{label}</label>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-3 border rounded-lg dark:bg-white/5 dark:text-white"
        required={required}
        min={min}
        max={max}
      />
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  required,
}: any) {
  return (
    <div className="md:col-span-2">
      {label && <label className="block mb-2 font-medium">{label}</label>}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full p-3 border rounded-lg dark:bg-white/5 dark:text-white"
        required={required}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  loading,
}: any) {
  return (
    <div>
      {label && <label className="block mb-2 font-medium">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 border rounded-lg dark:bg-white/5 dark:text-white"
      >
        <option value="">{placeholder}</option>
        {loading ? (
          <option disabled>Loading...</option>
        ) : (
          options.map((opt: any) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))
        )}
      </select>
    </div>
  );
}

function CheckboxField({ label, checked, onChange, disabled, tooltip }: any) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="h-4 w-4 text-blue-600"
      />
      <span className="text-gray-700 dark:text-gray-300" title={tooltip}>
        {label}
      </span>
    </div>
  );
}

function OptionInput({ onAdd, t }: any) {
  const [text, setText] = useState("");
  const [correct, setCorrect] = useState(false);

  return (
    <div className="flex gap-2 mt-2">
      <input
        type="text"
        placeholder={t("optionPlaceholder")}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 p-2 border rounded"
      />
      <label className="flex items-center gap-1">
        <input
          type="checkbox"
          checked={correct}
          onChange={(e) => setCorrect(e.target.checked)}
        />
        {t("correct")}
      </label>
      <button
        type="button"
        className="bg-blue-600 hover:bg-blue-700 text-white px-2 rounded"
        onClick={() => {
          onAdd(text, correct);
          setText("");
          setCorrect(false);
        }}
      >
        {t("add")}
      </button>
    </div>
  );
}

export default AssignmentForm;
