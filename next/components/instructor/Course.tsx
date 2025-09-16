"use client";

import React, { FC, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useTranslation } from "@/hooks/useTranslation";

const CourseForm: FC = () => {
  const { t } = useTranslation("courseForm");
  const { data: session } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Web development");
  const [language, setLanguage] = useState("English");
  const [level, setLevel] = useState<"Beginner" | "Intermediate" | "Advanced">(
    "Beginner"
  );
  const [price, setPrice] = useState(0);
  const [thumbnail, setThumbnail] = useState("");
  const [tags, setTags] = useState("");
  const [isSubmiting, setIsSubmiting] = useState(false);

  const [chapters, setChapters] = useState([
    { title: "", description: "", order: 1, content: "" },
  ]);

  const handleChapterChange = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const updated = [...chapters];
    (updated[index] as any)[field] = value;
    setChapters(updated);
  };

  const addChapter = () => {
    setChapters([
      ...chapters,
      { title: "", description: "", order: chapters.length + 1, content: "" },
    ]);
  };

  const removeChapter = (index: number) => {
    setChapters(chapters.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmiting(true);

    const courseData = {
      title,
      description,
      category,
      language,
      level,
      price,
      thumbnail,
      tags: tags.split(",").map((tag) => tag.trim()),
      chapters,
    };

    try {
      const response = await axios.post("/api/courses/create", courseData);
      router.push(`/iLearn/${session?.user.role}/courses/${response.data._id}`);
    } catch (error: any) {
      alert(error.response?.data?.error || t("createFailed"));
    } finally {
      setIsSubmiting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">{t("createNewCourse")}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <InputField
          label={t("title")}
          value={title}
          onChange={setTitle}
          required
          placeholder={t("titlePlaceholder")}
        />
        {/* Description */}
        <TextareaField
          label={t("description")}
          value={description}
          onChange={setDescription}
          required
          placeholder={t("descriptionPlaceholder")}
        />
        {/* Category */}
        <SelectField
          label={t("category")}
          value={category}
          onChange={setCategory}
          options={[
            "Web development",
            "Design",
            "Programming",
            "Data analysis",
            "Marketing",
          ].map((c) => ({ value: c, label: t(c) }))}
        />
        {/* Language */}
        <InputField
          label={t("language")}
          value={language}
          onChange={setLanguage}
        />
        {/* Level */}
        <SelectField
          label={t("level")}
          value={level}
          onChange={setLevel}
          options={["Beginner", "Intermediate", "Advanced"].map((l) => ({
            value: l,
            label: t(l),
          }))}
        />
        {/* Price */}
        <InputField
          label={t("price")}
          value={price}
          type="number"
          onChange={(val: any) => setPrice(Number(val))}
          placeholder={t("pricePlaceholder")}
        />
        {/* Thumbnail */}
        <InputField
          label={t("thumbnail")}
          value={thumbnail}
          onChange={setThumbnail}
          placeholder={t("thumbnailPlaceholder")}
        />
        {/* Tags */}
        <InputField
          label={t("tags")}
          value={tags}
          onChange={setTags}
          placeholder={t("tagsPlaceholder")}
        />

        {/* Chapters */}
        <h2 className="text-2xl font-semibold mt-6">{t("chapters")}</h2>
        {chapters.map((chapter, index) => (
          <div
            key={index}
            className="border border-lightPrimary p-4 rounded space-y-2"
          >
            <InputField
              label={t("chapterTitle")}
              value={chapter.title}
              onChange={(val: any) => handleChapterChange(index, "title", val)}
              required
            />
            <TextareaField
              label={t("chapterDescription")}
              value={chapter.description}
              onChange={(val: any) =>
                handleChapterChange(index, "description", val)
              }
              required
            />
            <InputField
              label={t("order")}
              type="number"
              value={chapter.order}
              onChange={(val: any) =>
                handleChapterChange(index, "order", Number(val))
              }
              required
            />
            <TextareaField
              label={t("chapterContent")}
              value={chapter.content}
              onChange={(val: any) =>
                handleChapterChange(index, "content", val)
              }
              required
            />
            <button
              type="button"
              onClick={() => removeChapter(index)}
              className="text-white hover:underline text-sm bg-red-600/80 py-2 px-3 rounded"
            >
              {t("removeChapter")}
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addChapter}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          {t("addChapter")}
        </button>
        <button
          type="submit"
          className="bg-secondary text-white px-6 py-2 rounded mx-3"
        >
          {isSubmiting ? t("creating") : t("createCourse")}
        </button>
      </form>
    </div>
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
}: any) {
  return (
    <div>
      <label className="block font-medium mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full dark:bg-white/5 border border-opacityPrimary p-2 rounded outline-none"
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
    <div>
      <label className="block font-medium mb-1">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        required={required}
        className="w-full dark:bg-white/5 border border-opacityPrimary p-2 rounded outline-none"
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }: any) {
  return (
    <div>
      <label className="block font-medium mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full dark:bg-primary border border-opacityPrimary p-2 rounded outline-none"
      >
        {options.map((opt: any) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default CourseForm;
