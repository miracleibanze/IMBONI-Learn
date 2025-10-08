"use client";

import React, { FC, useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { usePathname, useRouter } from "next/navigation";
import { fetchCoursesCreated } from "@/redux/slices/coursesSlice";
import { fetchAnnouncements } from "@/redux/slices/announcementsSlice";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/hooks/useTranslation";

const AnnouncementForm: FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const { t } = useTranslation("createContent"); // i18n namespace

  const { coursesCreated } = useSelector((state: RootState) => state.courses);
  const { user } = useSelector((state: RootState) => state.user);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch courses if not already fetched
  useEffect(() => {
    if (!coursesCreated.data.length) {
      dispatch(fetchCoursesCreated());
    } else {
      setCourseId(coursesCreated.data[0]?._id || "");
    }
  }, [coursesCreated.data, pathname, dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !courseId) {
      setError(t("fillAllFields"));
      return;
    }

    setLoading(true);
    try {
      await axios.post("/api/announcements", {
        title,
        description,
        courseId,
        picture: user?.picture,
      });
      dispatch(fetchAnnouncements());
      alert(t("successMessage"));
      router.push("/iLearn");
    } catch (err: any) {
      setError(err.response?.data?.error || t("createFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
      {/* Error message */}
      {error && (
        <p className="text-red-500 bg-red-100 p-2 rounded-md text-sm">
          {error}
        </p>
      )}

      {/* Title */}
      <div>
        <label className="block mb-1 font-semibold">{t("labelTitle")}</label>
        <input
          type="text"
          placeholder={t("titlePlaceholder")}
          className="w-full border dark:bg-white/5 border-opacityPrimary p-2 rounded-md outline-none"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
        />
      </div>

      {/* Description */}
      <div>
        <label className="block mb-1 font-semibold">
          {t("labelDescription")}
        </label>
        <textarea
          placeholder={t("descriptionPlaceholder")}
          rows={4}
          className="w-full border dark:bg-white/5 border-opacityPrimary p-2 rounded-md outline-none resize-none"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (error) setError("");
          }}
        />
      </div>

      {/* Course Selector */}
      <div>
        <label className="block mb-1 font-semibold">{t("labelCourse")}</label>
        <select
          value={courseId}
          onChange={(e) => {
            setCourseId(e.target.value);
            if (error) setError("");
          }}
          className="w-full border dark:bg-primary border-opacityPrimary p-2 rounded-md outline-none"
        >
          <option value="">{t("chooseCourse")}</option>
          {session?.user.role === "admin" && (
            <>
              <option value="all">{t("allCourses")}</option>
              <option disabled>────────────</option>
            </>
          )}
          {coursesCreated.coursesCreatedLoading ? (
            <option disabled>{t("loadingCourses")}</option>
          ) : coursesCreated.data.length > 0 ? (
            coursesCreated.data.map((course) => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))
          ) : (
            <option disabled>{t("noCoursesCreated")}</option>
          )}
        </select>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="bg-secondary hover:bg-secondary/90 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50"
      >
        {loading ? t("creating") : t("createAnnouncement")}
      </button>
    </form>
  );
};

export default AnnouncementForm;
