"use client";

import { FC, useEffect, useState } from "react";
import Link from "next/link";
import CourseForm from "@components/instructor/Course";
import AnnouncementForm from "@components/instructor/Announcement";
import AssignmentForm from "@components/instructor/Assignment";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "@hooks/useTranslation";

const CreateContentPage: FC = () => {
  const { t } = useTranslation("createContent"); // ✅ Use namespace
  const searchParams = useSearchParams();
  const create = searchParams.get("type");
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const typesToCreateWith = [
    { name: "Course", key: "course" },
    { name: "Announcement", key: "announcement" },
    { name: "Assignment", key: "assignment" },
  ];

  useEffect(() => {
    if (create) setSelectedType(create);
  }, [create]);

  return (
    <>
      <h4 className="h4 font-semibold mb-4">{t("chooseType")}</h4>

      <ul className="flex flex-wrap gap-4 mb-6">
        {typesToCreateWith.map((type) => (
          <li key={type.name}>
            <button
              onClick={() => setSelectedType(type.name)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                selectedType === type.name
                  ? "bg-secondary text-white"
                  : "bg-gray-200 dark:bg-white/5 dark:text-white hover:bg-gray-300"
              }`}
            >
              {t(type.key)}
            </button>
          </li>
        ))}
      </ul>

      {/* Conditional rendering of forms */}
      {selectedType === "Course" && <CourseForm />}
      {selectedType === "Announcement" && <AnnouncementForm />}
      {selectedType === "Assignment" && <AssignmentForm />}
    </>
  );
};

export default CreateContentPage;
