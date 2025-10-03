"use client";

import { FC, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import {
  fetchCourses,
  fetchPeople,
  setSearchingContext,
} from "@/redux/slices/searchSlice";
import { fetchTop4Courses } from "@/redux/slices/coursesSlice";
import { fetchRandomUsers } from "@/redux/slices/userSlice";
import {
  CourseCardSkeleton,
  LineSkeleton,
} from "@/components/designs/Skeletons";
import PersonCard, { PersonCardSkeleton } from "@/components/PersonCard";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/hooks/useTranslation";
import { CourseCard } from "@/components/CourseCards";

export default function Page() {
  const { t } = useTranslation("SearchPage");
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchText = searchParams.get("q") || "";
  const category = searchParams.get("category") || "all";
  const [selectedCategory, setSelectedCategory] = useState(category);

  const { data: session } = useSession();
  const { user, randomUsers } = useSelector((state: RootState) => state.user);
  const { people, courses, context } = useSelector(
    (state: RootState) => state.search
  );
  const { top4Courses } = useSelector((state: RootState) => state.courses);

  const [peopleList, setPeopleList] = useState(people.data);
  const [courseList, setCourseList] = useState(courses.data);
  const [peoplePageIndex, setPeoplePageIndex] = useState(0);
  const [coursesPageIndex, setCoursesPageIndex] = useState(0);

  const filterOptions = ["all", "people", "courses"];

  useEffect(() => setSelectedCategory(category), [category]);

  useEffect(() => {
    setPeoplePageIndex(0);
    setCoursesPageIndex(0);
    setPeopleList([]);
    setCourseList([]);

    if (searchText !== context) dispatch(setSearchingContext(searchText));

    if (category !== "courses") {
      dispatch(fetchPeople({ query: searchText, index: 0 })).then(
        (res: any) => {
          if (res.meta.requestStatus === "fulfilled")
            setPeopleList(res.payload);
        }
      );
    }

    if (category !== "people") {
      dispatch(fetchCourses({ query: searchText, index: 0 })).then(
        (res: any) => {
          if (res.meta.requestStatus === "fulfilled")
            setCourseList(res.payload);
        }
      );
    }

    if (top4Courses.data && top4Courses.data.length === 0)
      dispatch(fetchTop4Courses());
    if (randomUsers.data && randomUsers.data.length === 0)
      dispatch(fetchRandomUsers());
  }, [searchText, category, pathname, dispatch]);

  const loadMorePeople = () => {
    const nextIndex = peoplePageIndex + 1;
    setPeoplePageIndex(nextIndex);
    dispatch(fetchPeople({ query: searchText, index: nextIndex })).then(
      (res: any) => {
        if (res.meta.requestStatus === "fulfilled" && res.payload.length > 0) {
          setPeopleList((prev) => [...prev, ...res.payload]);
        }
      }
    );
  };

  const loadMoreCourses = () => {
    const nextIndex = coursesPageIndex + 1;
    setCoursesPageIndex(nextIndex);
    dispatch(fetchCourses({ query: searchText, index: nextIndex })).then(
      (res: any) => {
        if (res.meta.requestStatus === "fulfilled" && res.payload.length > 0) {
          setCourseList((prev) => [...prev, ...res.payload]);
        }
      }
    );
  };

  const courseLink = (courseId: string) => {
    if (session?.user.role === "student")
      return `/iLearn/instructor/courses/${courseId}`;
    return user?.myCourses?.includes(courseId)
      ? `/iLearn/enroll/${courseId}`
      : `/iLearn/courses/${courseId}`;
  };

  return (
    <div className="pt-12">
      {/* Search Header */}
      {searchText && (
        <>
          <h4 className="h4">"{decodeURIComponent(searchText)}"</h4>
          <ul className="flex flex-wrap gap-2 mt-2 mb-6">
            {filterOptions.map((type) => (
              <li key={type}>
                <Link
                  href={`/iLearn/search?q=${encodeURIComponent(
                    searchText
                  )}&category=${type}`}
                >
                  <button
                    className={`px-4 py-1 rounded-lg text-sm font-medium capitalize ${
                      selectedCategory === type
                        ? "bg-secondary text-white"
                        : "bg-gray-200 dark:bg-white/5 dark:text-white hover:bg-gray-300"
                    }`}
                  >
                    {t(type)}
                  </button>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* People Results */}
      {searchText && selectedCategory !== "courses" && (
        <>
          <h4 className="h4 text-primary font-semibold border-b pb-2 mb-4 w-full flex flex-wrap justify-between gap-x-7">
            <span>{t("people")}</span>
            <Link href={"/iLearn/search/people"} className="ml-auto">
              <button className="px-3 py-1 rounded-md bg-primary hover:scale-[1.02] transition-all text-white body-2">
                {t("viewAll")}
              </button>
            </Link>
          </h4>
          <div className="w-full flex gap-x-2 flex-wrap gap-y-4 px-4">
            {people.loading && peoplePageIndex === 0 ? (
              Array.from({ length: 4 }).map((_, index) => (
                <PersonCardSkeleton key={index} />
              ))
            ) : peopleList.length > 0 ? (
              peopleList.map((person) => (
                <PersonCard person={person} key={person._id} />
              ))
            ) : (
              <p className="min-w-full px-4 py-8 font-bold text-zinc-500 dark:text-white/80 text-center">
                {t("noPeople")}
              </p>
            )}
          </div>
          {peopleList.length % 12 === 0 &&
            !people.loading &&
            peopleList.length > 0 && (
              <div className="flex justify-center mt-4">
                <button
                  onClick={loadMorePeople}
                  className="px-4 py-2 bg-primary text-white rounded-md"
                >
                  {t("loadMorePeople")}
                </button>
              </div>
            )}
        </>
      )}

      {/* Courses Results */}
      {searchText && selectedCategory !== "people" && (
        <>
          <h4 className="h4 text-primary font-semibold border-b pb-2 mb-4 w-full flex flex-wrap justify-between gap-x-7">
            <span>{t("courses")}</span>
            <Link href={"/iLearn/search/courses"} className="ml-auto">
              <button className="px-3 py-1 rounded-md bg-primary hover:scale-[1.02] transition-all text-white body-2">
                {t("viewAll")}
              </button>
            </Link>
          </h4>
          <div className="w-full flex gap-x-2 flex-wrap gap-y-4 px-4">
            {courses.loading && coursesPageIndex === 0 ? (
              Array.from({ length: 4 }).map((_, index) => (
                <CourseCardSkeleton key={index} />
              ))
            ) : courseList.length > 0 ? (
              courseList.map((course) => (
                <Link
                  key={course._id}
                  href={courseLink(course._id)}
                  className="shrink-0 w-64 bg-white dark:bg-white/5 shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-white/60 hover:shadow-lg cursor-pointer dark:hover:border-white flex flex-col"
                >
                  <CourseCard
                    course={course}
                    purchased={user?.myCourses?.includes(course._id)}
                    created={course?.instructor?._id === session?.user._id}
                  />
                </Link>
              ))
            ) : (
              <p className="min-w-full px-4 py-8 font-bold text-zinc-500 dark:text-white/80 text-center">
                {t("noCourses")}
              </p>
            )}
          </div>
          {courseList.length % 12 === 0 &&
            !courses.loading &&
            courseList.length > 0 && (
              <div className="flex justify-center mt-4">
                <button
                  onClick={loadMoreCourses}
                  className="px-4 py-2 bg-primary text-white rounded-md"
                >
                  {t("loadMoreCourses")}
                </button>
              </div>
            )}
        </>
      )}

      {/* Default Suggestions */}
      {searchText === "" && (
        <>
          <h4 className="h4 text-primary font-semibold border-b pb-2 mb-4 w-full flex flex-wrap justify-between gap-x-7">
            <span>{t("peopleYouMayKnow")}</span>
            <Link href={"/iLearn/search/people"} className="ml-auto">
              <button className="px-3 py-1 rounded-md bg-primary hover:scale-[1.02] transition-all text-white body-2">
                {t("viewAll")}
              </button>
            </Link>
          </h4>
          <div className="w-full flex gap-x-2 flex-wrap gap-y-4 px-4">
            {randomUsers.loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <PersonCardSkeleton key={index} />
              ))
            ) : randomUsers.data.length > 0 ? (
              randomUsers.data.map((person) => (
                <PersonCard person={person} key={person._id} />
              ))
            ) : (
              <p className="min-w-full px-4 py-8 font-bold text-zinc-500 dark:text-white/80 text-center">
                {t("noPeople")}
              </p>
            )}
          </div>

          <h4 className="h4 text-primary font-semibold border-b pb-2 mb-4 w-full flex flex-wrap justify-between gap-x-7">
            <span>{t("suggestedCourses")}</span>
            <Link href={"/iLearn/search/courses"} className="ml-auto">
              <button className="px-3 py-1 rounded-md bg-primary hover:scale-[1.02] transition-all text-white body-2">
                {t("viewAll")}
              </button>
            </Link>
          </h4>
          <div className="w-full flex gap-x-2 flex-wrap gap-y-4 px-4 mb-8">
            {top4Courses.top4CoursesLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <CourseCardSkeleton key={index} />
              ))
            ) : top4Courses.data.length > 0 ? (
              top4Courses.data.map((course) => (
                <Link
                  key={course._id}
                  href={courseLink(course._id)}
                  className="shrink-0 w-64 bg-white dark:bg-white/5 shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-white/60 hover:shadow-lg cursor-pointer dark:hover:border-white flex flex-col"
                >
                  <CourseCard
                    course={course}
                    purchased={user?.myCourses?.includes(course._id)}
                    created={course?.instructor?._id === session?.user._id}
                  />
                </Link>
              ))
            ) : (
              <p className="min-w-full px-4 py-8 font-bold text-zinc-500 dark:text-white/80 text-center">
                {t("noCourses")}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
