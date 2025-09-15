// "use client";

// import { useDispatch, useSelector } from "react-redux";
// import { AppDispatch, RootState } from "@redux/store";
// import { useParams, usePathname, useRouter } from "next/navigation";
// import { FC, useEffect, useState } from "react";
// import {
//   fetchDetailedCourse,
//   fetchDetailedCourseChapters,
// } from "@redux/slices/coursesSlice";
// import { LineSkeleton } from "@components/designs/Skeletons";
// import axios from "axios";
// import { ContentType } from "@lib/models/Content";
// import { ChapterDocument } from "@lib/models/Course";
// import GoBack from "@components/GoBack";
// import { CheckCheck, LucideX, Menu } from "lucide-react";
// import PopupModal from "@components/designs/PopupModal";
// import { LoadingBar, LoadingCircle } from "@app/loading";
// import { useTranslation } from "@hooks/useTranslation";

// const CourseStudy: FC = () => {
//   const { t } = useTranslation("courseStudy");
//   const { courseId }: { courseId: string } = useParams();
//   const dispatch = useDispatch<AppDispatch>();
//   const pathname = usePathname();
//   const router = useRouter();

//   const { detailedCourse, detailedCourseChapters } = useSelector(
//     (state: RootState) => state.courses
//   );

//   const [selectedChapter, setSelectedChapter] =
//     useState<ChapterDocument | null>(null);
//   const [selectedChapterContent, setSelectedChapterContent] = useState<{
//     _id: string;
//     content: ContentType[];
//   } | null>(null);
//   const [checkResult, setCheckResult] = useState<boolean>(false);
//   const [selectedResult, setSelectedResult] = useState<{
//     answerIndex: number;
//     answerContent: string;
//     correctIndex?: number;
//     question: string;
//   } | null>(null);

//   useEffect(() => {
//     const fetchContent = async () => {
//       setSelectedChapterContent(null);
//       const content = await axios.get(
//         `/api/courses/chapters/content/${selectedChapter?.content}`
//       );
//       setSelectedChapterContent(content.data.content);
//     };
//     if (
//       selectedChapter &&
//       selectedChapter?.content !== selectedChapterContent?._id
//     ) {
//       fetchContent();
//     }
//   }, [selectedChapter]);
//   useEffect(() => {
//     if (courseId && detailedCourse?.data?._id !== courseId) {
//       dispatch(fetchDetailedCourse(courseId));
//     }
//     if (courseId) {
//       dispatch(fetchDetailedCourseChapters(courseId));
//     }
//   }, [dispatch, pathname]);

//   useEffect(() => {
//     if (checkResult && !selectedResult) {
//       alert(t("pleaseChooseAnswer"));
//       setCheckResult(false);
//       setTimeout(() => {
//         window.scrollTo(0, 0);
//       }, 500);
//     }
//   }, [checkResult]);

//   return (
//     <main className="min-h-full flex-1 py-6 px-4 flex flex-col">
//       {detailedCourse.detailedCourseLoading ? (
//         <>
//           <LineSkeleton index={2} noBorder={true} />
//           <LoadingCircle />
//         </>
//       ) : (
//         <>
//           <GoBack />
//           <h4 className="h4 font-semibold text-darkPrimary dark:text-primary">
//             {detailedCourse.data?.title}
//           </h4>
//           <p className="body-2 text-primary">
//             {detailedCourse.data?.description}
//           </p>
//         </>
//       )}
//       <div className="flex md:flex-row flex-col justify-between flex-1 h-full border border-zinc-400 dark:border-white/50 mt-4 ">
//         <div
//           className={`max-w-[20rem] relative w-full max-md:min-w-full dark:bg-opacityPrimary min-h-full md:border-r border-zinc-400 dark:border-white/50 flex-1 ${
//             selectedChapter && "max-md:hidden"
//           }`}
//         >
//           <h4 className="h4 font-bold px-3 py-2 border-b border-zinc-400">
//             {t("chapters")}
//           </h4>
//           <div
//             className={`w-full h-full ${
//               !selectedChapter && "max-h-[70svh]"
//             } flex-1 overflow-y-auto`}
//           >
//             <ol>
//               {!detailedCourseChapters.detailedCourseChaptersLoading ? (
//                 detailedCourseChapters.data.chapters.length > 0 ? (
//                   detailedCourseChapters.data.chapters.map((item) => (
//                     <li
//                       key={item._id + " " + item.title}
//                       className="w-full flex-1 py-2 px-4 border-b border-zinc-400 cursor-pointer hover:bg-zinc-300/50 dark:hover:bg-white/10"
//                       onClick={() => {
//                         setSelectedChapter(item);
//                       }}
//                     >
//                       <span>{item.title}</span>
//                     </li>
//                   ))
//                 ) : (
//                   <div className="min-w-full flex-1 px-4 py-8 font-bold text-zinc-500 dark:text-white/80 text-center">
//                     {t("noChapters")}
//                   </div>
//                 )
//               ) : (
//                 <LoadingBar />
//               )}
//             </ol>
//           </div>
//         </div>
//         <div
//           className={`${
//             !selectedChapter ? "max-md:hidden md:overflow-scroll" : ""
//           } w-full min-h-full flex-1 bg-zinc-200 dark:bg-inherit py-4 px-3`}
//         >
//           <div className="w-full py-2 px-4 mb-4 bg-zinc-100 dark:bg-darkPrimary md:hidden">
//             <Menu onClick={() => setSelectedChapter(null)} />
//           </div>
//           {selectedChapter ? (
//             <>
//               {selectedChapterContent ? (
//                 <div className="w-full h-full">
//                   <h3 className="h3 font-bold">
//                     <span className=" dark:bg-darkPrimary">
//                       {selectedChapter.title}
//                     </span>
//                   </h3>
//                   <p className="body-2 leading-none">
//                     {selectedChapter.description}
//                   </p>
//                   {selectedChapterContent.content &&
//                     selectedChapterContent.content.map((item) => (
//                       <>
//                         {item.type === "video" && (
//                           <div
//                             className="w-full h-auto md:px-6 px-3 py-6"
//                             key={item._id + selectedChapter.title}
//                           >
//                             <p className="body-2 leading-tight mb-4">
//                               {item.description}
//                             </p>
//                             <video
//                               src={item.data}
//                               controls
//                               className="w-full h-auto mb-3"
//                             ></video>
//                             <p className="body-1 font-bold">
//                               {t("videoAbout", {
//                                 title: selectedChapter.title,
//                               })}
//                               {item.duration
//                                 ? t("videoDuration", {
//                                     duration: item.duration,
//                                   })
//                                 : "🔥"}
//                             </p>
//                           </div>
//                         )}
//                         {item.type === "quiz" && (
//                           <div
//                             className="w-full h-auto px-6 py-12"
//                             key={item._id}
//                           >
//                             <h3 className="h3 capitalized font-semibold">
//                               {t("shortQuiz")}
//                             </h3>
//                             <p className="body-2 leading-tight">
//                               {item.description}
//                             </p>
//                             <p className="body-1 font-bold">{item.data}</p>
//                             <div className="w-full px-3 mb-4">
//                               {item.options &&
//                                 item.options?.map((option, index) => (
//                                   <p key={index}>
//                                     <label htmlFor={option}>
//                                       <input
//                                         type="radio"
//                                         name="question"
//                                         id={option}
//                                         onChange={() =>
//                                           setSelectedResult({
//                                             answerIndex: index,
//                                             answerContent: option,
//                                             correctIndex: item.answer,
//                                             question: item.data,
//                                           })
//                                         }
//                                       />{" "}
//                                       {option}
//                                     </label>
//                                   </p>
//                                 ))}
//                             </div>
//                             <button
//                               className="px-2 py-1 bg-primary text-white rounded-md"
//                               onClick={() => setCheckResult(true)}
//                             >
//                               {t("check")}
//                             </button>
//                           </div>
//                         )}
//                         {item.type === "document" && (
//                           <div
//                             className="w-full h-auto px-6 py-12"
//                             key={item._id}
//                           ></div>
//                         )}
//                         <hr className="px-4 w-full bg-zinc-400 dark:bg-white/50 h-0.5" />
//                       </>
//                     ))}

//                   <div className="flex justify-end mt-8">
//                     <button
//                       className="bg-primary text-white rounded-md py-1 px-3"
//                       onClick={() => {
//                         if (
//                           detailedCourse.data &&
//                           detailedCourse.data.chapters > selectedChapter.order
//                         ) {
//                           setSelectedChapter(
//                             detailedCourseChapters.data.chapters[
//                               selectedChapter.order
//                             ]
//                           );
//                         } else {
//                           alert(t("lessonCompleted"));
//                           router.back();
//                         }
//                       }}
//                     >
//                       {detailedCourse.data &&
//                       detailedCourse.data.chapters > selectedChapter.order
//                         ? t("continue")
//                         : t("done")}
//                     </button>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="w-full h-[30rem] flex-center font-bold text-zinc-400">
//                   {t("loadingContent")}
//                 </div>
//               )}
//             </>
//           ) : (
//             <div className="w-full h-full flex-vertical-center leading-none font-semibold text-zinc-400">
//               <div className="flex text-center leading-none">
//                 {t("selectChapter")}{" "}
//                 <span className="max-md:hidden">{t("theRight")}</span>
//                 <span className="md:hidden">{t("theTop")}</span>
//               </div>
//               <br />
//               {t("toViewContent")}
//             </div>
//           )}
//         </div>
//       </div>
//       <PopupModal
//         visible={checkResult && selectedResult !== null}
//         onClose={() => setCheckResult(false)}
//       >
//         <p
//           className={`h4 font-bold ${
//             selectedResult?.answerIndex === selectedResult?.correctIndex
//               ? "text-secondary"
//               : "text-red-500"
//           }`}
//         >
//           {selectedResult?.answerIndex === selectedResult?.correctIndex
//             ? t("great")
//             : t("oops")}
//         </p>

//         <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
//           {selectedResult?.answerIndex === selectedResult?.correctIndex
//             ? t("correctAnswer")
//             : t("wrongAnswer")}
//         </p>

//         <div
//           className={`w-full py-3 px-4 rounded-md border ${
//             selectedResult?.answerIndex === selectedResult?.correctIndex
//               ? "bg-opacityPrimary border-primary"
//               : "bg-red-100/70 border-red-500"
//           } dark:border-white/40`}
//         >
//           <p className="body-2 font-semibold mb-2">
//             {selectedResult?.question}
//           </p>
//           <p
//             className={`ml-1 flex items-center gap-2 font-medium ${
//               selectedResult?.answerIndex === selectedResult?.correctIndex
//                 ? "text-secondary"
//                 : "text-red-600"
//             }`}
//           >
//             {selectedResult?.answerContent}
//             {selectedResult?.answerIndex === selectedResult?.correctIndex ? (
//               <CheckCheck />
//             ) : (
//               <LucideX />
//             )}
//           </p>
//         </div>

//         <div className="flex justify-end mt-8">
//           <button
//             className="bg-primary hover:bg-darkPrimary text-white rounded-md py-2 px-4 transition"
//             onClick={() => setCheckResult(false)}
//           >
//             {selectedResult?.answerIndex === selectedResult?.correctIndex
//               ? t("continue")
//               : t("tryAgain")}
//           </button>
//         </div>
//       </PopupModal>
//     </main>
//   );
// };

// export default CourseStudy;

"use client";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@redux/store";
import { useParams, usePathname, useRouter } from "next/navigation";
import { FC, useEffect, useState } from "react";
import axios from "axios";
import {
  fetchDetailedCourse,
  fetchDetailedCourseChapters,
} from "@redux/slices/coursesSlice";
import { ChapterDocument } from "@lib/models/Course";
import { useSession } from "next-auth/react";
import { useTranslation } from "@hooks/useTranslation";

const CourseStudy: FC = () => {
  const { courseId }: { courseId: string } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { t } = useTranslation("courseStudy");
  const { data: session } = useSession();
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.user);
  const [checkResult, setCheckResult] = useState<boolean>(false);
  const [selectedChapter, setSelectedChapter] =
    useState<ChapterDocument | null>(null);
  const [selectedResult, setSelectedResult] = useState<{
    answerIndex: number;
    answerContent: string;
    correctIndex?: number;
    question: string;
  } | null>(null);

  const { detailedCourse, detailedCourseChapters } = useSelector(
    (state: RootState) => state.courses
  );

  const [selectedChapterIndex, setSelectedChapterIndex] = useState<number>(0);
  const [selectedChapterContent, setSelectedChapterContent] =
    useState<any>(null);
  const [loadingContent, setLoadingContent] = useState<boolean>(false);

  const chapters = detailedCourseChapters.data?.chapters || [];
  const userProgress = user?.progress?.find((p) => p.courseId === courseId);
  const lastCompleted = userProgress?.completedModules ?? 0;

  useEffect(() => {
    if (chapters.length > 0) {
      setSelectedChapterIndex(Math.min(lastCompleted, chapters.length - 1));
    }
  }, [chapters, lastCompleted]);

  useEffect(() => {
    const fetchChapterContent = async () => {
      if (!chapters[selectedChapterIndex]) return;
      setLoadingContent(true);
      try {
        const res = await axios.get(
          `/api/courses/chapters/content/${chapters[selectedChapterIndex].content}`
        );
        setSelectedChapterContent(res.data.content);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingContent(false);
      }
    };
    fetchChapterContent();
  }, [selectedChapterIndex, chapters]);

  const handleChapterDone = async () => {
    const chapterOrder = selectedChapterIndex;

    try {
      await axios.post("/api/users/progress", { courseId, chapterOrder });
      if (chapterOrder + 1 < chapters.length) {
        setSelectedChapterIndex(chapterOrder + 1);
      } else {
        alert("You completed the course!");
        router.back(); // or redirect to course overview
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update progress. Try again.");
    }
  };

  useEffect(() => {
    if (courseId && detailedCourse?.data?._id !== courseId) {
      dispatch(fetchDetailedCourse(courseId));
    }
    if (courseId) {
      dispatch(fetchDetailedCourseChapters(courseId));
    }
  }, [dispatch, pathname]);

  return (
    <main className="flex-1 p-4 flex flex-col">
      {JSON.stringify(detailedCourse)}
      <h1 className="font-bold text-xl">{detailedCourse.data?.title}</h1>
      <div className="flex flex-col md:flex-row mt-4">
        <div className="md:w-1/4 border-r border-zinc-400 p-2">
          <h2 className="font-semibold">Chapters {chapters.length}</h2>
          <ol>
            {chapters.length > 0 ? (
              chapters.map((chapter, idx) => (
                <li
                  key={idx}
                  className={`py-1 px-2 cursor-pointer ${
                    idx === selectedChapterIndex
                      ? "bg-primary text-white"
                      : idx < lastCompleted
                      ? "opacity-70"
                      : ""
                  }`}
                  onClick={() => setSelectedChapterIndex(idx)}
                >
                  {chapter.title}
                </li>
              ))
            ) : (
              <div className="min-w-full flex-1 px-4 py-8 font-bold text-zinc-500 dark:text-white/80 text-center">
                {t("noChapters")}
              </div>
            )}
          </ol>
        </div>
        <div className="md:w-3/4 p-4">
          {loadingContent ? (
            <div className="w-full h-[30rem] flex-center font-bold text-zinc-400">
              {t("loadingContent")}
            </div>
          ) : selectedChapterContent ? (
            <>
              <h3 className="font-bold">
                {chapters[selectedChapterIndex].title}
              </h3>
              <div className="my-2">
                {chapters[selectedChapterIndex].description}
              </div>
              {/* Render content items */}
              {selectedChapterContent.content?.map((item: any) => (
                <div key={item._id} className="my-4">
                  {item.type === "video" && (
                    <div
                      className="w-full h-auto md:px-6 px-3 py-6"
                      key={item._id + selectedChapter?.title}
                    >
                      <p className="body-2 leading-tight mb-4">
                        {item.description}
                      </p>
                      <video
                        src={item.data}
                        controls
                        className="w-full h-auto mb-3"
                      ></video>
                      <p className="body-1 font-bold">
                        {t("videoAbout", {
                          title: selectedChapter?.title || "",
                        })}
                        {item.duration
                          ? t("videoDuration", {
                              duration: item.duration,
                            })
                          : "🔥"}
                      </p>
                    </div>
                  )}
                  {item.type === "quiz" && (
                    <div className="w-full h-auto px-6 py-12" key={item._id}>
                      <h3 className="h3 capitalized font-semibold">
                        {t("shortQuiz")}
                      </h3>
                      <p className="body-2 leading-tight">{item.description}</p>
                      <p className="body-1 font-bold">{item.data}</p>
                      <div className="w-full px-3 mb-4">
                        {item.options &&
                          item.options?.map((option: string, index: number) => (
                            <p key={index}>
                              <label htmlFor={option}>
                                <input
                                  type="radio"
                                  name="question"
                                  id={option}
                                  onChange={() =>
                                    setSelectedResult({
                                      answerIndex: index,
                                      answerContent: option,
                                      correctIndex: item.answer,
                                      question: item.data,
                                    })
                                  }
                                />{" "}
                                {option}
                              </label>
                            </p>
                          ))}
                      </div>
                      <button
                        className="px-2 py-1 bg-primary text-white rounded-md"
                        onClick={() => setCheckResult(true)}
                      >
                        {t("check")}
                      </button>
                    </div>
                  )}
                  {item.type === "document" && (
                    <div
                      className="w-full h-auto px-6 py-12"
                      key={item._id}
                    ></div>
                  )}
                  <hr className="px-4 w-full bg-zinc-400 dark:bg-white/50 h-0.5" />
                </div>
              ))}
              <button
                className="mt-4 bg-primary text-white px-3 py-1 rounded"
                onClick={handleChapterDone}
              >
                {t("done")}
              </button>
            </>
          ) : (
            <div className="w-full h-full flex-vertical-center leading-none font-semibold text-zinc-400">
              {" "}
              <div className="flex text-center leading-none">
                {t("selectChapter")}{" "}
                <span className="max-md:hidden">{t("theRight")}</span>
                <span className="md:hidden">{t("theTop")}</span>{" "}
              </div>
              <br />
              {t("toViewContent")}{" "}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default CourseStudy;
