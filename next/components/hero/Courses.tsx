"use client";

import { pcBook2 } from "@/assets";
import { CourseCardSkeleton } from "@/components/designs/Skeletons";
import { fadeIn, staggerContainer, textVariant } from "@/components/UI/Framer";
import { useTranslation } from "@/hooks/useTranslation";
import { FC, useEffect, useRef } from "react";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { motion, useInView } from "framer-motion";
import { usePathname } from "next/navigation";
import {
  fetchCourses,
  fetchPublishedCourses,
} from "@/redux/slices/coursesSlice";

const HeroCourses: FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const { t } = useTranslation("home");
  const { data, coursesLoading, coursesError } = useSelector(
    (state: RootState) => state.courses.courses
  );

  const coursesRef = useRef<HTMLDivElement | null>(null);

  const isCoursesInView = useInView(coursesRef, {
    once: true,
    margin: "-100px",
  });

  useEffect(() => {
    dispatch(fetchCourses());
  }, [dispatch, pathname]);
  return (
    <section
      id="courses"
      ref={coursesRef}
      className="py-20 px-6 bg-zinc-900 flex-1 h-full"
    >
      <motion.div
        variants={staggerContainer(0.1, 0.3)}
        initial="hidden"
        animate={isCoursesInView ? "show" : "hidden"}
        className="max-w-screen-xl mx-auto"
      >
        <div className="text-center">
          <motion.h2
            variants={textVariant(1.1)}
            className="h2 font-bold text-zinc-100"
          >
            {t("courses.title")}
          </motion.h2>
          <motion.p
            variants={fadeIn("up", "spring", 0.5, 1)}
            className="mt-4 text-xl text-zinc-400 max-w-3xl mx-auto"
          >
            {t("courses.subtitle")}
          </motion.p>
        </div>

        <motion.div
          variants={fadeIn("up", "spring", 0.7, 1)}
          className="relative max-w-full overflow-x-auto mt-16"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {!coursesLoading
              ? data.map((item, index) => (
                  <motion.div
                    key={item._id + index}
                    whileHover={{ y: -10 }}
                    className="w-[18rem] h-[28rem] rounded-2xl bg-zinc-800/70 shadow-md shadow-blue-600 flex-0 overflow-hidden transform transition-all duration-300"
                  >
                    <div className="w-full aspect-video bg-zinc-300 relative overflow-hidden">
                      <Image
                        src={pcBook2}
                        alt={t("courses.courseImageAlt")}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute top-4 right-4 bg-sky-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {t("courses.popular")}
                      </div>
                    </div>
                    <div className="p-6">
                      <h5 className="body-1 leading-tight font-semibold text-gray-100 line-clamp-2">
                        {item.title}
                      </h5>
                      {/* <div className="flex items-center mt-3">
                          <div className="flex text-amber-400">
                            {"★".repeat(5)}
                            <span className="text-zinc-400 text-sm ml-2">
                              (128)
                            </span>
                          </div>
                        </div> */}
                      <p className="mt-4 body-2 line-clamp-3 text-zinc-300">
                        {item.description}
                      </p>
                      <p className="mt-4 body-2 flex gap-x-2 flex-wrap gap-y-2">
                        {item.tags &&
                          item.tags.slice(0, 3).map((tag, tagIndex) => (
                            <span
                              key={tagIndex + ": " + tag}
                              className="py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs px-3 body-2 leading-none"
                            >
                              {tag}
                            </span>
                          ))}
                      </p>
                      <div className="flex items-center justify-end mt-6">
                        <span className="font-bold text-lg text-white">
                          {item.price ? "$" + item.price : "free"}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))
              : Array.from({ length: 4 }).map((_, i) => (
                  <CourseCardSkeleton key={i} />
                ))}
          </div>
        </motion.div>

        {/* <motion.div
          variants={fadeIn("up", "spring", 0.9, 1)}
          className="w-full flex justify-center mt-12"
        >
          <Link href={`/?ref=courses`}>
            <button className="button-primary px-8 py-3 text-lg">
              {t("courses.seeMore")}
              <span className="ml-2">→</span>
            </button>
          </Link>
        </motion.div> */}
      </motion.div>
    </section>
  );
};

export default HeroCourses;
