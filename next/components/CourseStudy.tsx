"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle,
  Circle,
  Loader2,
  FileText,
  PlayCircle,
  HelpCircle,
  Menu,
  X,
} from "lucide-react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import {
  fetchChaptersContent,
  fetchCourseChapters,
  fetchDetailedCourse,
} from "@/redux/slices/coursesSlice";
import { LoadingIcon } from "@/app/loading";
import ChapterQuiz from "@/components/CourseStudyQuiz";
import { updateProgress } from "@/redux/slices/userSlice";
import { setBreadcrumbsEndpoint } from "@/redux/slices/BreadcrumbSlice";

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
  const router = useRouter();
  const pathname = usePathname();

  const markAsDone = async () => {
    if (!detailedCourse.data || current == null) return;
    setLoading(true);
    try {
      const response = await axios.post(
        `/api/courses/${courseId}/${current}?total=${detailedCourse.data?.chapters}`
      );

      dispatch(
        updateProgress({
          courseId,
          updatedProgress: response.data,
        })
      );

      setCurrent((c) => (c < courseChapters.data.length ? c + 1 : c));
      router.refresh();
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

      router.refresh();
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
      if (!detailedCourse.data || detailedCourse.data._id !== courseId)
        dispatch(fetchDetailedCourse(courseId));
      if (!courseChapters.data || courseChapters.data.length === 0)
        dispatch(fetchCourseChapters(courseId));
    }
  }, [dispatch, courseId, pathname]);

  // fetch chapter content
  useEffect(() => {
    console.log("current changed to :", current);
    const chapter = courseChapters.data?.[current - 1];
    console.log("chapter content : ", chapter);
    if (
      chapter &&
      chapter.order !== undefined &&
      chapter.order !== null &&
      (!chaptersContent.data || chaptersContent.data.order !== chapter.order)
    ) {
      dispatch(
        fetchChaptersContent({
          courseId,
          chapterOrder: chapter.order.toString(),
        })
      );
    }
    window.scrollTo(0, 0);
  }, [dispatch, current, courseId, courseChapters.data]);

  // check if chapter done
  const isCompleted =
    userProgression &&
    userProgression.completedModulesIds &&
    chaptersContent.data &&
    chaptersContent.data.order
      ? userProgression.completedModulesIds.includes(
          chaptersContent.data.order.toString()
        )
      : false;

  // small icon for type
  const typeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <PlayCircle className="w-4 h-4 text-blue-500" />;
      case "document":
        return <FileText className="w-4 h-4 text-purple-500" />;
      case "quiz":
        return <HelpCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Circle className="w-4 h-4 text-gray-400" />;
    }
  };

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
  }, [detailedCourse]);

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
            courseChapters.data?.map((c: any, i: number) => {
              const userProgression = user?.progress.find(
                (item) => item.courseId === courseId
              );

              const done =
                userProgression && userProgression.completedModulesIds
                  ? userProgression.completedModulesIds.includes(
                      c.order.toString()
                    )
                  : false;

              return (
                <li
                  key={c.order}
                  onClick={() => {
                    setCurrent(c.order);
                    setContentView(true);
                  }}
                  className={`flex items-center gap-3 cursor-pointer px-3 py-2 rounded-lg transition ${
                    i === current - 1
                      ? "bg-lightPrimary dark:bg-darkPrimary text-blue-700 dark:text-white font-semibold"
                      : "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-300"
                  }`}
                >
                  {c.order}
                  <span className="truncate">{c.title}</span>
                  {done ? (
                    <CheckCircle className="flex-shrink-0 ml-auto text-secondary w-4 h-4" />
                  ) : (
                    <Circle className="ml-auto w-4 h-4 flex-shrink-0" />
                  )}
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
        {!chaptersContent.chaptersContentLoading ? (
          <>
            {" "}
            {chaptersContent.data ? (
              <div className="max-w-3xl mx-auto">
                {/* Title + description */}
                <h1 className="text-2xl font-bold text-gray-950 dark:text-white">
                  {`${chaptersContent.data.order}. ${chaptersContent.data.title}`}
                </h1>
                <p className="mb-4 text-gray-600 dark:text-gray-400">
                  {chaptersContent.data.description}
                </p>

                {chaptersContent.data &&
                chaptersContent.data.content.length > 0 ? (
                  chaptersContent.data.content.map((item: any) => (
                    <div className="relative w-full flex flex-col">
                      {/* Content Viewer */}
                      {item.type === "video" && (
                        <div className="mb-6 rounded-lg overflow-hidden shadow">
                          {/\.(mp4|webm|ogg)$/i.test(item.data) ? (
                            // 🎥 Case 1: direct video file
                            <video
                              controls
                              className="w-full h-full rounded-lg aspect-video"
                            >
                              <source src={item.data} type="video/mp4" />
                              Your browser does not support the video tag.
                            </video>
                          ) : item.data.startsWith("<iframe") ? (
                            // 🌐 Case 2: raw iframe HTML stored as string
                            <div
                              className="mx-auto aspect-video rounded-lg bg-black overflow-hidden"
                              dangerouslySetInnerHTML={{
                                __html: item.data.replace(
                                  /<iframe([^>]*)>/,
                                  '<iframe$1 style="width:100%;height:100%;" class="w-full h-full">'
                                ),
                              }}
                            />
                          ) : (
                            // 🔗 Case 3: just a link (like YouTube URL)
                            <iframe
                              src={item.data}
                              className="w-full aspect-video rounded-lg"
                              allowFullScreen
                            />
                          )}
                          {item.duration && (
                            <p className="text-sm mt-2">{item.duration}</p>
                          )}

                          {/* Download button for file-based videos */}
                          {item.data.match(/\.(mp4|webm|ogg)$/i) && (
                            <div className="mt-3">
                              <a
                                href={item.data}
                                download
                                className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                              >
                                Download Video
                              </a>
                            </div>
                          )}
                          <p className="body-2 my-4 ">
                            {item.description} Lorem ipsum dolor sit amet
                            consectetur adipisicing elit. Laboriosam ex, et
                            asperiores totam officiis velit, amet nihil quos
                            sunt voluptates ab dolores id eos hic voluptatum
                            maxime at, fugit provident?
                          </p>
                        </div>
                      )}

                      {item.type === "document" && (
                        <div className="mb-6 rounded-lg overflow-hidden shadow p-2">
                          {item.data.match(/\.(pdf)$/i) ? (
                            <iframe
                              src={item.data}
                              className="w-full h-[600px] border rounded-lg aspect-video"
                            />
                          ) : (
                            <a
                              href={item.data}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block p-4 border rounded-lg bg-gray-50 hover:bg-gray-100 text-center text-blue-600"
                            >
                              Open Document
                            </a>
                          )}

                          {/* Download button for file-based docs */}
                          {item.data.match(/\.(pdf)$/i) && (
                            <div className="mt-3">
                              <a
                                href={`/api/download?file=${encodeURIComponent(
                                  item.data
                                )}`}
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
                        <div className="prose max-w-none mb-6 dark:prose-invert">
                          {item.data}
                        </div>
                      )}

                      {item.type === "quiz" && (
                        <div className="p-6 border rounded-lg bg-gray-50 dark:bg-gray-800">
                          <h2 className="font-semibold mb-2">Quiz</h2>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            {item.data}
                          </p>

                          {/* quiz logic placeholder */}
                          {chaptersContent.data && (
                            <ChapterQuiz
                              courseId={courseId}
                              moduleId={chaptersContent.data.order}
                              options={item.options}
                              answer={item.answer}
                              completed={quizCompleted}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p>Not other contents yet</p>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-6 mt-8">
                  <button
                    disabled={loading}
                    onClick={
                      userProgression &&
                      userProgression.completedModulesIds.includes(
                        chaptersContent.data.order.toString()
                      )
                        ? unmarkAsDone
                        : markAsDone
                    }
                    className="px-5 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg flex items-center gap-2 ml-auto"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin w-4 h-4" />
                    ) : userProgression &&
                      userProgression.completedModulesIds.includes(
                        chaptersContent.data.order.toString()
                      ) ? (
                      "Unmark chapter"
                    ) : (
                      "Mark as Done"
                    )}
                  </button>
                  <div className="relative flex justify-between gap-3">
                    <button
                      disabled={current === 0}
                      onClick={() => setCurrent((c) => c - 1)}
                      className="px-5 py-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-950 dark:text-white rounded-lg"
                    >
                      Previous
                    </button>
                    <button
                      disabled={current === courseChapters.data.length}
                      onClick={() => setCurrent((c) => c + 1)}
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-400 text-center">
                Select a chapter to begin studying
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
