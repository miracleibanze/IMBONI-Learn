"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle, Circle, Loader2, Menu } from "lucide-react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import {
  clearCourseStudyData,
  fetchChaptersContent,
  fetchCourseChapters,
  fetchDetailedCourse,
} from "@/redux/slices/coursesSlice";
import { LoadingIcon } from "@/app/loading";
import ChapterQuiz from "@/components/CourseStudyQuiz";
import { updateProgress } from "@/redux/slices/userSlice";
import { setBreadcrumbsEndpoint } from "@/redux/slices/BreadcrumbSlice";

function getSafeMediaSource(value: string) {
  const source = value.trim();
  if (source.startsWith("/") && !source.startsWith("//")) return source;

  try {
    const url = new URL(source);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function getSafeVideoEmbedSource(value: string) {
  const embeddedSource = value.match(
    /<iframe\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/i
  )?.[2];
  const source = (embeddedSource || value).trim();

  try {
    const url = new URL(source);
    if (url.protocol !== "https:") return null;

    if (url.hostname === "youtu.be") {
      const videoId = url.pathname.slice(1);
      return videoId
        ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`
        : null;
    }

    if (
      url.hostname === "youtube.com" ||
      url.hostname === "www.youtube.com" ||
      url.hostname === "youtube-nocookie.com" ||
      url.hostname === "www.youtube-nocookie.com"
    ) {
      const videoId =
        url.searchParams.get("v") ||
        url.pathname.match(/^\/embed\/([^/]+)/)?.[1];
      return videoId
        ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`
        : null;
    }

    if (url.hostname === "vimeo.com") {
      const videoId = url.pathname.match(/^\/(\d+)/)?.[1];
      return videoId
        ? `https://player.vimeo.com/video/${videoId}`
        : null;
    }

    return url.hostname === "player.vimeo.com" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default function CourseStudy({ courseId }: { courseId: string }) {
  const { detailedCourse, courseChapters, chaptersContent } = useSelector(
    (state: RootState) => state.courses
  );
  const { user } = useSelector((state: RootState) => state.user);
  const userProgression = user?.progress.find(
    (item) => item.courseId === courseId
  );
  const [current, setCurrent] = useState<number>(
    userProgression?.lastAccessedModule || 1
  );
  const [contentView, setContentView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const hasAppliedProgress = useRef(false);

  const orderedChapters = useMemo(
    () =>
      [...courseChapters.data].sort(
        (first, second) => (first.order || 0) - (second.order || 0)
      ),
    [courseChapters.data]
  );
  const activeChapter = useMemo(
    () => orderedChapters.find((chapter) => chapter.order === current),
    [orderedChapters, current]
  );
  const activeChapterIndex = useMemo(
    () => orderedChapters.findIndex((chapter) => chapter.order === current),
    [orderedChapters, current]
  );

  useEffect(() => {
    if (
      orderedChapters.length > 0 &&
      !orderedChapters.some((chapter) => chapter.order === current)
    ) {
      setCurrent(orderedChapters[0].order || 1);
    }
  }, [orderedChapters, current]);

  useEffect(() => {
    hasAppliedProgress.current = false;
  }, [courseId]);

  useEffect(() => {
    if (!hasAppliedProgress.current && userProgression?.lastAccessedModule) {
      setCurrent(userProgression.lastAccessedModule);
      hasAppliedProgress.current = true;
    }
  }, [userProgression?.lastAccessedModule]);

  const chapterIsCompleted = Boolean(
    userProgression?.completedModulesIds?.includes(String(current))
  );

  const markAsDone = async () => {
    if (!detailedCourse.data || current == null) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`/api/courses/${courseId}/${current}`);

      hasAppliedProgress.current = true;
      dispatch(
        updateProgress({
          courseId,
          updatedProgress: response.data,
        })
      );

      const nextChapter = orderedChapters[activeChapterIndex + 1];
      if (nextChapter) setCurrent(nextChapter.order || current);
    } catch (error: any) {
      console.error(error);
      setError(error?.message || "Unable to mark as done");
    } finally {
      setLoading(false);
    }
  };

  const unmarkAsDone = async () => {
    if (!detailedCourse.data || current == null) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.delete(
        `/api/courses/${courseId}/${current}`
      );

      dispatch(
        updateProgress({
          courseId,
          updatedProgress: response.data,
        })
      );
    } catch (error: any) {
      console.error(error);
      setError(error?.message || "Unable to unmark as done");
    } finally {
      setLoading(false);
    }
  };

  // fetch course
  useEffect(() => {
    if (courseId) {
      dispatch(clearCourseStudyData());
      dispatch(fetchDetailedCourse(courseId));
      dispatch(fetchCourseChapters(courseId));
    }
  }, [dispatch, courseId]);

  // fetch chapter content
  useEffect(() => {
    if (activeChapter?.order !== undefined && activeChapter.order !== null) {
      dispatch(
        fetchChaptersContent({
          courseId,
          chapterOrder: activeChapter.order.toString(),
        })
      );
    }
    window.scrollTo(0, 0);
  }, [dispatch, activeChapter, current, courseId]);

  useEffect(() => {
    const parentPath = pathname
      .split("/")
      .filter(Boolean) // remove empty strings
      .slice(0, -1) // remove last segment
      .join("/");

    // Add leading slash
    const parentUrl = "/" + parentPath;
    dispatch(
      setBreadcrumbsEndpoint({
        name: detailedCourse.data?.title || "Studying...",
        href: parentUrl,
      })
    );
  }, [detailedCourse.data, dispatch, pathname]);

  const quizCompleted =
    userProgression &&
    userProgression?.completedModuleQuizzes &&
    userProgression.completedModuleQuizzes.some(
      (item) => item.moduleId === current.toString()
    )
      ? true
      : false;

  return (
    <div className="flex flex-1 h-full relative">
      {/* Sidebar */}
      <aside
        className={`${
          contentView ? "lg:block hidden" : ""
        } lg:w-72 w-full lg:border-r border-gray-200 dark:border-gray-800 p-4 overflow-auto shadow-md`}
      >
        <h5 className="font-bold h5 mb-2 text-primary dark:text-lightPrimary">
          {detailedCourse.data?.title || "Course"}
        </h5>
        <p className="text-sm mb-4 text-gray-950 dark:text-white line-clamp-2">
          {detailedCourse.data?.description || ""}
        </p>
        <p className="font-semibold body-2 mb-2 text-gray-950 dark:text-white line-clamp-2">
          Chapters:
        </p>
        <ul className="space-y-2 pl-2">
          {!courseChapters.courseChaptersLoading ? (
            orderedChapters.map((chapter) => {
              const isDone = Boolean(
                userProgression?.completedModulesIds?.includes(
                  String(chapter.order)
                )
              );

              return (
                <li key={chapter.order}>
                  <button
                    type="button"
                    aria-current={chapter.order === current ? "step" : undefined}
                    onClick={() => {
                      if (chapter.order !== undefined) setCurrent(chapter.order);
                      setContentView(true);
                    }}
                    className={`w-full flex items-center gap-3 text-left cursor-pointer px-3 py-2 rounded-lg transition ${
                      chapter.order === current
                        ? "bg-lightPrimary dark:bg-darkPrimary text-blue-700 dark:text-white font-semibold"
                        : "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-300"
                    }`}
                  >
                    {chapter.order}
                    <span className="truncate">{chapter.title}</span>
                    {isDone ? (
                      <CheckCircle className="flex-shrink-0 ml-auto text-secondary w-4 h-4" />
                    ) : (
                      <Circle className="ml-auto w-4 h-4 flex-shrink-0" />
                    )}
                  </button>
                </li>
              );
            })
          ) : (
            <div className="flex-1 w-full aspect-square max-h-screen flex items-center justify-center">
              <LoadingIcon />
            </div>
          )}
        </ul>
      </aside>

      {/* Main content */}
      <main
        className={`${
          !contentView ? "lg:block hidden" : ""
        } flex-1 p-6 overflow-auto h-full bottom-0`}
      >
        <Menu
          className="font-bold mb-6 lg:hidden block"
          onClick={() => setContentView(false)}
        />
        {error && (
          <p role="alert" className="mb-4 text-red-600">
            {error}
          </p>
        )}
        {!chaptersContent.chaptersContentLoading ? (
          <>
            {chaptersContent.data ? (
              <div className="max-w-3xl mx-auto">
                {/* Title + description */}
                <h1 className="text-2xl font-bold text-gray-950 dark:text-white">
                  {`${chaptersContent.data.order}. ${chaptersContent.data.title}`}
                </h1>
                <p className="mb-4 text-gray-600 dark:text-gray-400">
                  {chaptersContent.data.description}
                </p>

                {Array.isArray(chaptersContent.data.content) &&
                chaptersContent.data.content.length > 0 ? (
                  chaptersContent.data.content.map((item: any, index: number) => {
                    const safeSource =
                      typeof item.data === "string"
                        ? getSafeMediaSource(item.data)
                        : null;
                    const isVideoFile =
                      Boolean(safeSource) &&
                      /\.(mp4|webm|ogg)(?:$|[?#])/i.test(item.data);
                    const embedSource =
                      item.type === "video" &&
                      typeof item.data === "string" &&
                      !isVideoFile
                        ? getSafeVideoEmbedSource(item.data)
                        : null;
                    const isPdf =
                      Boolean(safeSource) &&
                      /\.pdf(?:$|[?#])/i.test(item.data);
                    const videoType = /\.webm(?:$|[?#])/i.test(item.data)
                      ? "video/webm"
                      : /\.ogg(?:$|[?#])/i.test(item.data)
                        ? "video/ogg"
                        : "video/mp4";

                    return (
                      <div
                        key={`${courseId}-${current}-${item.type}-${index}`}
                        className="relative w-full flex flex-col"
                      >
                        {item.type === "video" && (
                          <div className="mb-6 rounded-lg overflow-hidden shadow">
                            {isVideoFile ? (
                              <video
                                controls
                                className="w-full h-full rounded-lg aspect-video"
                              >
                                <source src={safeSource || undefined} type={videoType} />
                                Your browser does not support the video tag.
                              </video>
                            ) : embedSource ? (
                              <iframe
                                src={embedSource}
                                title={item.description || "Course video"}
                                className="w-full aspect-video rounded-lg"
                                allow="fullscreen; picture-in-picture"
                                referrerPolicy="strict-origin-when-cross-origin"
                                sandbox="allow-scripts allow-presentation"
                                allowFullScreen
                              />
                            ) : safeSource ? (
                              <a
                                href={safeSource}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block p-4 border rounded-lg text-center text-blue-600"
                              >
                                Open Video
                              </a>
                            ) : (
                              <p role="alert" className="text-red-600">
                                This video link is not supported.
                              </p>
                            )}
                            {item.duration && (
                              <p className="text-sm mt-2">{item.duration}</p>
                            )}
                            {isVideoFile && safeSource && (
                              <div className="mt-3">
                                <a
                                  href={safeSource}
                                  download
                                  className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                                >
                                  Download Video
                                </a>
                              </div>
                            )}
                            {item.description && (
                              <p className="body-2 my-4">{item.description}</p>
                            )}
                          </div>
                        )}

                        {item.type === "document" && (
                          <div className="mb-6 rounded-lg overflow-hidden shadow p-2">
                            {isPdf && safeSource ? (
                              <iframe
                                src={safeSource}
                                title={item.description || "Course document"}
                                className="w-full h-[600px] border rounded-lg"
                                referrerPolicy="strict-origin-when-cross-origin"
                                sandbox=""
                              />
                            ) : safeSource ? (
                              <a
                                href={safeSource}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block p-4 border rounded-lg bg-gray-50 hover:bg-gray-100 text-center text-blue-600"
                              >
                                Open Document
                              </a>
                            ) : (
                              <p role="alert" className="text-red-600">
                                This document link is not supported.
                              </p>
                            )}
                            {isPdf && safeSource && (
                              <div className="mt-3">
                                <a
                                  href={safeSource}
                                  download
                                  className="inline-block px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition"
                                >
                                  Download Document
                                </a>
                              </div>
                            )}
                            <p className="body-2 my-4">{item.description}</p>
                          </div>
                        )}

                        {item.type === "text" && (
                          <div className="prose max-w-none mb-6 dark:prose-invert whitespace-pre-wrap">
                            {item.data}
                          </div>
                        )}

                        {item.type === "quiz" && (
                          <div className="p-6 border rounded-lg bg-gray-50 dark:bg-gray-800">
                            <h2 className="font-semibold mb-2">Quiz</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                              {item.data}
                            </p>
                            <ChapterQuiz
                              courseId={courseId}
                              moduleId={activeChapter?.order ?? current}
                              options={item.options}
                              completed={quizCompleted}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p>No lesson content has been added yet.</p>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-6 mt-8">
                  <button
                    disabled={loading || !activeChapter}
                    onClick={chapterIsCompleted ? unmarkAsDone : markAsDone}
                    className="px-5 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg flex items-center gap-2 ml-auto"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin w-4 h-4" />
                    ) : chapterIsCompleted ? (
                      "Unmark chapter"
                    ) : (
                      "Mark as Done"
                    )}
                  </button>
                  <div className="relative flex justify-between gap-3">
                    <button
                      disabled={activeChapterIndex <= 0}
                      onClick={() => {
                        const previousChapter =
                          orderedChapters[activeChapterIndex - 1];
                        if (previousChapter?.order !== undefined) {
                          setCurrent(previousChapter.order);
                        }
                      }}
                      className="px-5 py-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-950 dark:text-white rounded-lg"
                    >
                      Previous
                    </button>
                    <button
                      disabled={activeChapterIndex < 0 || activeChapterIndex >= orderedChapters.length - 1}
                      onClick={() => {
                        const nextChapter = orderedChapters[activeChapterIndex + 1];
                        if (nextChapter?.order !== undefined) {
                          setCurrent(nextChapter.order);
                        }
                      }}
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p role={chaptersContent.chaptersContentError ? "alert" : undefined} className="text-gray-400 text-center">
                {chaptersContent.chaptersContentError
                  ? String(chaptersContent.chaptersContentError)
                  : courseChapters.courseChaptersError
                    ? String(courseChapters.courseChaptersError)
                    : "Select a chapter to begin studying"}
              </p>
            )}
          </>
        ) : (
          <div className="flex-1 w-full aspect-square max-h-screen flex items-center justify-center">
            <LoadingIcon />
          </div>
        )}
      </main>
    </div>
  );
}
