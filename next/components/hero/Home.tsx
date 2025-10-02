"use client";

import { FC, memo, useEffect, useRef, useState } from "react";
import {
  features,
  instructors,
  pricingPlans,
  quickLinks,
  socials,
  testimonies,
} from "@/features/constants";
import { motion, useInView } from "framer-motion";
// import {
//   fadeIn,
//   staggerContainer,
//   slideIn,
//   zoomIn,
//   textVariant
// } from "@/utils";
import ClipPath from "@/assets/svgs/ClipPath";
import Arrow from "@/assets/svgs/Arrow";
import Image from "next/image";
import {
  featuresCard,
  headerImage,
  logoEyeImage,
  pcBook2,
  pcBook3,
  pcBulb,
  student,
  student3,
} from "@/assets";
import { useDispatch, useSelector } from "react-redux";
import {
  setAboutRef,
  setCoursesRef,
  setPricingRef,
  setFeaturesRef,
  scrollToSection,
} from "@/redux/slices/refsSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { usePathname, useRouter } from "next/navigation";
import { fetchTop4Courses } from "@/redux/slices/coursesSlice";
import { CourseCardSkeleton } from "@/components/designs/Skeletons";
import { useTranslation } from "@/hooks/useTranslation";
import {
  fadeIn,
  staggerContainer,
  textVariant,
  zoomIn,
} from "@/components/UI/Framer";
import Link from "next/link";
import PopupModal from "@/components/designs/PopupModal";

const Home: FC = () => {
  const { t } = useTranslation("home");
  const pathname = usePathname();
  const router = useRouter();
  const [watchVideo, setWatchVideo] = useState<boolean>(false);
  const dispatch = useDispatch<AppDispatch>();
  const { top4Courses } = useSelector((state: RootState) => state.courses);

  const homeRef = useRef<HTMLDivElement | null>(null);
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const featuresRef = useRef<HTMLDivElement | null>(null);
  const coursesRef = useRef<HTMLDivElement | null>(null);
  const pricingRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (aboutRef.current) dispatch(setAboutRef("about"));
    if (featuresRef.current) dispatch(setFeaturesRef("features"));
    if (coursesRef.current) dispatch(setCoursesRef("courses"));
    if (pricingRef.current) dispatch(setPricingRef("pricing"));
  }, [dispatch]);

  useEffect(() => {
    if (top4Courses.data.length === 0) dispatch(fetchTop4Courses());
  }, [pathname, top4Courses.data.length]);

  // const scrollToSection = (section: React.RefObject<HTMLDivElement>) => {
  //   if (section.current) section.current.scrollIntoView({ behavior: "smooth" });
  // };

  // Check if sections are in view for animations
  const isAboutInView = useInView(aboutRef, { once: true, margin: "-100px" });
  const isFeaturesInView = useInView(featuresRef, {
    once: true,
    margin: "-100px",
  });
  const isCoursesInView = useInView(coursesRef, {
    once: true,
    margin: "-100px",
  });
  const isPricingInView = useInView(pricingRef, {
    once: true,
    margin: "-100px",
  });

  const handleScroll = (
    section: "about" | "features" | "courses" | "pricing"
  ) => {
    dispatch(scrollToSection(section));
  };

  return (
    <>
      <header className="md:px-4 px-2">
        <div className="relative overflow-hidden rounded-3xl shadow-2xl mt-6 mb-12 bg-gradient-to-br from-sky-700 via-indigo-700 to-sky-900">
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-sky-900/40 via-indigo-800/30 to-transparent z-10" />

          {/* Decorative radial glow */}
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-500/30 blur-3xl" />

          {/* Hero Content */}
          <div className="relative z-20 px-6 sm:px-12 lg:px-20 py-16 flex flex-col lg:flex-row items-center max-w-screen-xl mx-auto">
            {/* Text Section */}
            <div className="w-full lg:w-1/2 text-center lg:text-left text-white">
              <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
                {t("header.title")}
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-white/90 max-w-2xl">
                {t("header.subtitle")}
              </p>

              {/* Features */}
              <div className="mt-8 flex flex-col space-y-3">
                {t("header.features")
                  .split(",")
                  .map((f) => f.trim())
                  .map((feature: string, i: number) => (
                    <div key={i} className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                      <span className="text-white/90">{feature}</span>
                    </div>
                  ))}
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 sm:justify-start justify-center">
                <button className="bg-white text-sky-800 hover:bg-sky-50 hover:shadow-lg px-6 py-3 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center gap-2 justify-center">
                  {t("header.buttons.register")}
                </button>
                <button
                  className="bg-sky-800 hover:bg-sky-900 text-white px-6 py-3 rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg flex items-center gap-2 justify-center"
                  onClick={() => setWatchVideo(true)}
                >
                  <i className="fas fa-play-circle mr-2"></i>
                  {t("header.buttons.playVideo")}
                </button>
              </div>
            </div>

            {/* Avatar Section */}
            <div className="mt-12 lg:mt-0 lg:w-1/2 flex justify-center relative translate-y-10">
              <div className="w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full bg-white/10 backdrop-blur-md absolute -z-10 blur-2xl" />
              <div className="relative w-52 h-52 sm:w-72 sm:h-72 lg:w-80 lg:h-80 bg-white rounded-full flex items-center justify-center p-8 shadow-2xl">
                <hr className="absolute bottom-0 left-0 translate-y-10 w-0.5 h-52 rounded-full bg-yellow-500 rotate-45" />
                <hr className="absolute bottom-0 left-1/2 -translate-x-10 translate-y-20 w-0.5 h-52 rounded-full bg-yellow-500 rotate-45" />
                <div className="w-full h-full bg-gradient-to-br from-sky-400 to-indigo-600 rounded-full flex items-center justify-center">
                  <Image
                    src={headerImage}
                    alt="Header Image"
                    width={400}
                    height={600}
                    className="object-fill h-auto absolute w-[25rem] bottom-0 rounded-b-full"
                  />
                </div>
                <div className="absolute top-0 right-0 w-20 aspect-square rounded-full border-8 border-yellow-500"></div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <PopupModal visible={watchVideo} onClose={() => setWatchVideo(false)}>
        <h3 className="h3 font-bold text-lightPrimary mb-2">
          Discover IMBONI Learn in Action
        </h3>
        <p className="text-gray-300 mb-6">
          Watch how IMBONI Learn helps learners track studies, engage with
          content, and grow with confidence.
        </p>

        {/* Video */}
        <div className="aspect-video rounded-lg overflow-hidden shadow-lg bg-black">
          <iframe
            width="100%"
            height="100%"
            src="https://www.youtube.com/embed/TJzBpJgSCp4?si=6JauxinUtDizZtLu"
            title="YouTube video player"
            // frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen={true}
          ></iframe>
        </div>

        {/* CTA */}
        <div className="mt-6 flex justify-center gap-4">
          <Link href={"/login"}>
            <button className="bg-sky-700 hover:bg-sky-800 text-white px-6 py-2 rounded-xl font-semibold">
              Get Started
            </button>
          </Link>
          <Link href={"/?ref=courses"}>
            <button className="bg-gray-100 hover:bg-gray-200 text-sky-800 px-6 py-2 rounded-xl font-semibold">
              Explore Courses
            </button>
          </Link>
        </div>
      </PopupModal>
      <section className="relative h-max py-40 md:-mb-72 -mb-52 flex items-center justify-center overflow-hidden px-6">
        <motion.div
          variants={staggerContainer(0.1, 0.2)}
          initial="hidden"
          animate="show"
          className="container text-center z-10"
        >
          <motion.h1
            variants={textVariant(1.1)}
            className="h1 font-bold text-zinc-100 mb-6"
          >
            {t("hero.title")}
          </motion.h1>
          <motion.p
            variants={textVariant(1.2)}
            className="text-xl md:text-2xl text-zinc-300 mb-8 max-w-3xl mx-auto"
          >
            {t("hero.subtitle")}
          </motion.p>
          <motion.div
            variants={textVariant(1.3)}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <button
              className="button-primary text-lg px-8 py-3"
              onClick={() => handleScroll("courses")}
            >
              {t("hero.ctaPrimary")}
            </button>
            <Link href={"/?ref="}>
              <button className="button-secondary text-lg px-8 py-3">
                {t("hero.ctaSecondary")}
              </button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Animated background elements */}
        <motion.div
          variants={zoomIn(0.5, 0.8)}
          initial="hidden"
          animate="show"
          className="absolute inset-0 z-0 opacity-20"
        >
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-sky-500 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600 rounded-full filter blur-3xl"></div>
        </motion.div>
      </section>
      {/* About Section */}
      <section
        id="about"
        ref={aboutRef}
        className="w-full px-6 py-20 max-gl:pb-20 text-zinc-200"
      >
        <motion.div
          variants={staggerContainer(0.1, 0.3)}
          initial="hidden"
          animate={isAboutInView ? "show" : "hidden"}
          className="text-center container"
        >
          <div className="flex flex-col lg:flex-row gap-10 items-center">
            {/* Image Container with Professional Styling */}
            <motion.div
              variants={zoomIn(0.5, 0.9)}
              className="relative h-full flex-shrink-0"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl group pl-8">
                {/* Main Image */}
                <Image
                  src={student3}
                  alt={t("about.imageAlt")}
                  className="w-auto h-full object-cover object-right ml-auto transform group-hover:scale-105 transition-transform duration-700"
                  priority
                />

                {/* Subtle Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-sky-900/10 opacity-60 group-hover:opacity-30 transition-opacity duration-500"></div>

                {/* Decorative Elements */}
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-sky-500/20 rounded-full blur-xl z-0"></div>
                <div className="absolute -top-4 -left-4 w-20 h-20 bg-indigo-500/20 rounded-full blur-xl z-0"></div>
              </div>

              {/* Floating Badge Element */}
              <div className="absolute -bottom-4 -left-4 bg-gradient-to-r from-sky-600 to-indigo-600 text-white px-4 py-2 rounded-lg shadow-lg z-10">
                <span className="text-sm font-medium">Learning Journey</span>
              </div>
            </motion.div>

            {/* Text Content */}
            <div className="lg:w-3/5 flex flex-col justify-center space-y-6">
              <motion.h2
                variants={textVariant(1.1)}
                className="h2 font-bold text-zinc-100 mb-12"
              >
                {t("about.title")}
              </motion.h2>

              <motion.p
                variants={fadeIn("up", "spring", 0.5, 1)}
                className="text-lg leading-relaxed text-zinc-300"
              >
                {t("about.desc1")}
              </motion.p>
              <motion.p
                variants={fadeIn("up", "spring", 0.7, 1)}
                className="text-lg leading-relaxed text-zinc-300"
              >
                {t("about.desc2")}
              </motion.p>
              <motion.p
                variants={fadeIn("up", "spring", 1.1, 1)}
                className="text-lg leading-relaxed text-zinc-300 mt-6 font-medium bg-white/5 p-4 rounded-lg border-l-4 border-sky-500"
              >
                {t("about.desc3")}
              </motion.p>
            </div>
          </div>

          {/* Stats Section */}
          <motion.div
            variants={fadeIn("up", "spring", 1.3, 1)}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {[
              { value: "10K+", label: t("about.stats.students") },
              { value: "200+", label: t("about.stats.courses") },
              { value: "50+", label: t("about.stats.instructors") },
              { value: "98%", label: t("about.stats.satisfaction") },
            ].map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 group"
              >
                <div className="h3 text-sky-400 font-bold group-hover:text-sky-300 transition-colors duration-300">
                  {stat.value}
                </div>
                <div className="text-sm text-zinc-400 mt-2 group-hover:text-zinc-300 transition-colors duration-300">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>{" "}
      {/* Features Section */}
      <section
        id="features"
        ref={featuresRef}
        className="w-full py-20 mx-auto px-6 bg-zinc-900/50"
      >
        <motion.div
          variants={staggerContainer(0.1, 0.3)}
          initial="hidden"
          animate={isFeaturesInView ? "show" : "hidden"}
          className="container"
        >
          <div className="text-center">
            <motion.h2
              variants={textVariant(1.1)}
              className="h2 font-bold text-zinc-100"
            >
              {t("features.title")}
            </motion.h2>
            <motion.p
              variants={fadeIn("up", "spring", 0.5, 1)}
              className="mt-4 text-xl text-zinc-400 max-w-3xl mx-auto"
            >
              {t("features.subtitle")}
            </motion.p>
          </div>

          <motion.div
            variants={fadeIn("up", "spring", 0.7, 1)}
            className="flex flex-wrap justify-center gap-8 mt-16"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -10 }}
                className="block relative p-0.5 bg-no-repeat bg-[length:100%_100%] md:max-w-[24rem] group"
                style={{ backgroundImage: `url("${featuresCard}")` }}
              >
                <div className="relative z-2 flex flex-col min-h-[22rem] p-[2.4rem] pointer-events-none z-[100]">
                  <h5 className="h5 mb-5 font-semibold leading-tight text-zinc-100">
                    {feature.title}
                  </h5>
                  <p className="body-2 leading-tight text-zinc-300">
                    {feature.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <div
                      className="flex items-center justify-center w-12 h-12 rounded-full group-hover:bg-gray-300 transition-colors"
                      style={{ backgroundColor: feature.color }}
                    >
                      <feature.icon
                        className="text-2xl"
                        color={feature.black ? "black" : `white`}
                      />
                    </div>
                    <span className="flex items-center space-x-2 body-1 group-hover:bg-sky-600 max-lg:bg-sky-600 group-hover:text-white max-lg:text-white rounded-full pl-4 py-2 group-hover:pr-2 max-lg:pr-2 transition-all">
                      <span className="text-sm leading-tight">
                        {t("features.explore")}
                      </span>
                      <Arrow />
                    </span>
                  </div>
                </div>
                <div
                  className="absolute inset-0.5 bg-n-8"
                  style={{ clipPath: "url(#benefits)" }}
                >
                  <div className="absolute inset-0 opacity-30 transition-opacity group-hover:opacity-20">
                    <Image
                      src={pcBook3}
                      height={380}
                      width={362}
                      alt={t("features.imageAlt")}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <ClipPath />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>
      {/* Courses Section */}
      <section id="courses" ref={coursesRef} className="py-20 px-6">
        <motion.div
          variants={staggerContainer(0.1, 0.3)}
          initial="hidden"
          animate={isCoursesInView ? "show" : "hidden"}
          className="container"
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
            <div className="flex relative justify-center mb-4 gap-8 w-max mx-auto">
              {!top4Courses.top4CoursesLoading
                ? top4Courses.data.map((item, index) => (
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
                          {item.tags.slice(0, 3).map((tag, tagIndex) => (
                            <span
                              key={tagIndex + ": " + tag}
                              className="py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs px-3 body-2 leading-none"
                            >
                              {tag}
                            </span>
                          ))}
                        </p>
                        <div className="flex items-center justify-between mt-6">
                          <p className="text-sm text-zinc-400">
                            {t("courses.by")}:{" "}
                            <span className="text-zinc-200">
                              {item.instructor.name ||
                                t("courses.privateInstructor")}
                            </span>
                          </p>
                          <span className="font-bold text-lg text-white">
                            {item.price || "$49.99"}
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

          <motion.div
            variants={fadeIn("up", "spring", 0.9, 1)}
            className="w-full flex justify-center mt-12"
          >
            <Link href={`?ref=courses`}>
              <button className="button-primary px-8 py-3 text-lg">
                {t("courses.seeMore")}
                <span className="ml-2">→</span>
              </button>
            </Link>
          </motion.div>
        </motion.div>
      </section>
      {/* Instructors Section */}
      <section className="py-20 px-6 bg-overlayPrimary">
        <motion.div
          variants={staggerContainer(0.1, 0.3)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="container"
        >
          <div className="text-center">
            <motion.h2
              variants={textVariant(1.1)}
              className="h2 font-bold text-zinc-100"
            >
              {t("instructors.title")}
            </motion.h2>
            <motion.p
              variants={fadeIn("up", "spring", 0.5, 1)}
              className="mt-4 text-xl text-zinc-400 max-w-3xl mx-auto"
            >
              {t("instructors.subtitle")}
            </motion.p>
          </div>

          <motion.div
            variants={fadeIn("up", "spring", 0.7, 1)}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16"
          >
            {instructors.map((inst, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="md:p-3 p-2 rounded-2xl knob relative shadow-xl bg-zinc-800/70 backdrop-blur-sm shadow-black/30 overflow-hidden"
              >
                <div className="flex-1 w-full h-full bg-gray-950 md:p-4 p-2 rounded-lg flex flex-col justify-between">
                  <div className="relative overflow-hidden rounded-2xl">
                    <Image
                      src={inst.image}
                      alt={t("instructors.imageAlt")}
                      className="w-full h-48 object-cover object-top transition-transform duration-500 hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/70 to-transparent"></div>
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-zinc-100">
                    {inst.name}
                  </h3>
                  <p className="mt-2 text-sky-400 font-medium">{inst.role}</p>
                  <p className="mt-4 body-2 leading-tight text-zinc-300 line-clamp-3">
                    {inst.description}
                  </p>
                  <div className="flex mt-6 space-x-2">
                    {["Python", "Data Science", "Machine Learning"]
                      .slice(0, 2)
                      .map((skill, i) => (
                        <span
                          key={i}
                          className="text-xs bg-zinc-700 text-zinc-300 px-2 py-1 rounded"
                        >
                          {skill}
                        </span>
                      ))}
                    <span className="text-xs bg-zinc-700 text-zinc-300 px-2 py-1 rounded">
                      +
                      {Math.max(
                        0,
                        ["Python", "Data Science", "Machine Learning"].length -
                          2
                      )}
                    </span>
                  </div>
                  <button className="button-primary w-full mt-6 group">
                    {t("instructors.connect")}
                    <span className="ml-2 group-hover:translate-x-1 transition-transform">
                      →
                    </span>
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>
      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 mx-auto px-6">
        <motion.div
          variants={staggerContainer(0.1, 0.3)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="container"
        >
          <div className="text-center">
            <motion.h2
              variants={textVariant(1.1)}
              className="h2 font-bold text-zinc-100"
            >
              {t("testimonials.title")}
            </motion.h2>
            <motion.p
              variants={fadeIn("up", "spring", 0.5, 1)}
              className="mt-4 text-xl text-zinc-400 max-w-3xl mx-auto"
            >
              {t("testimonials.subtitle")}
            </motion.p>
          </div>

          <motion.div
            variants={fadeIn("up", "spring", 0.7, 1)}
            className="flex flex-wrap justify-center gap-8 mt-16"
          >
            {testimonies.map((item, index) => (
              <motion.div
                key={item.name + ": " + item.title}
                whileHover={{ y: -5 }}
                className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl shadow-xl shadow-black/30 max-w-sm flex flex-col justify-between border border-white/10"
              >
                <div className="flex text-amber-400 mb-4">{"★".repeat(5)}</div>
                <p className="text-lg text-zinc-300 italic">"{item.content}"</p>
                <div className="mt-6 flex items-center pt-4 border-t border-white/10">
                  <div className="relative">
                    <Image
                      src={item.image}
                      alt={t("testimonials.imageAlt")}
                      className="w-12 h-12 rounded-full bg-zinc-200 object-cover object-center"
                    />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-sky-500 rounded-full border-2 border-zinc-900"></div>
                  </div>
                  <div className="ml-4">
                    <p className="font-semibold text-zinc-100">{item.name}</p>
                    <p className="text-zinc-400 text-sm">{item.title}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Trusted by section */}
          <motion.div
            variants={fadeIn("up", "spring", 0.9, 1)}
            className="mt-20 text-center"
          >
            <p className="text-zinc-400 mb-8">{t("testimonials.trustedBy")}</p>
            <div className="flex flex-wrap justify-center gap-8 items-center opacity-70">
              {["Company1", "Company2", "Company3", "Company4", "Company5"].map(
                (company, index) => (
                  <div
                    key={index}
                    className="h-8 w-32 bg-zinc-700 rounded flex items-center justify-center"
                  >
                    <span className="text-zinc-300 text-sm">{company}</span>
                  </div>
                )
              )}
            </div>
          </motion.div>
        </motion.div>
      </section>
      {/* Pricing Section */}
      <section
        id="pricing"
        ref={pricingRef}
        className="py-20 bg-gradient-to-br from-sky-600 to-violet-700 text-white w-full px-6"
      >
        <motion.div
          variants={staggerContainer(0.1, 0.3)}
          initial="hidden"
          animate={isPricingInView ? "show" : "hidden"}
          className="text-center"
        >
          <motion.h2 variants={textVariant(1.1)} className="h2 font-extrabold">
            {t("pricing.title")}
          </motion.h2>
          <motion.p
            variants={fadeIn("up", "spring", 0.5, 1)}
            className="mt-4 text-xl max-w-2xl mx-auto"
          >
            {t("pricing.subtitle")}
          </motion.p>

          <motion.div
            variants={fadeIn("up", "spring", 0.7, 1)}
            className="mt-16 flex flex-wrap justify-center gap-8"
          >
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -10 }}
                className={`relative bg-white/10 backdrop-blur-sm text-white p-8 rounded-2xl shadow-xl max-w-sm transform transition duration-300 flex flex-col justify-between border border-white/20 ${
                  plan.isPopular
                    ? "ring-4 ring-yellow-400 ring-opacity-80 scale-105"
                    : ""
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute top-0 right-0 bg-yellow-500 text-zinc-900 px-4 py-1 text-sm font-semibold rounded-bl-lg rounded-tr-2xl">
                    {t("pricing.popular")}
                  </div>
                )}
                <div>
                  <div className="flex justify-center text-4xl text-white mb-4">
                    <i className={plan.iconStyles}></i>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold">{plan.title}</h3>
                  <p className="mt-4 text-3xl font-semibold">
                    {plan.price}
                    <span className="text-lg font-normal text-white/80">
                      /{t("pricing.month")}
                    </span>
                  </p>
                  <p className="mt-4 text-white/80">{plan.description}</p>
                  <ul className="mt-6 text-left space-y-3">
                    {plan.benefits.map((b, i) => (
                      <li key={i} className="flex items-start">
                        <i className="fas fa-check text-sky-300 mr-2 mt-1"></i>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  className={`mt-8 w-full py-3 rounded-full font-semibold transition duration-200 ${
                    plan.isPopular
                      ? "button-primary"
                      : "bg-white/20 hover:bg-white/30 text-white"
                  }`}
                >
                  {plan.buttonText}
                </button>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>
      {/* CTA Section */}
      <section className="py-20 px-6">
        <motion.div
          variants={staggerContainer(0.1, 0.3)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="container text-center rounded-3xl bg-gradient-to-r from-sky-600 to-violet-700 p-12 shadow-2xl"
        >
          <motion.h2
            variants={textVariant(1.1)}
            className="h2 font-bold text-white mb-6"
          >
            {t("cta.title")}
          </motion.h2>
          <motion.p
            variants={fadeIn("up", "spring", 0.5, 1)}
            className="text-xl text-white/90 mb-8"
          >
            {t("cta.subtitle")}
          </motion.p>
          <motion.div
            variants={fadeIn("up", "spring", 0.7, 1)}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button className="button-primary-inverted text-lg px-8 py-3">
              {t("cta.primary")}
            </button>
            <button className="button-secondary-inverted text-lg px-8 py-3">
              {t("cta.secondary")}
            </button>
          </motion.div>
        </motion.div>
      </section>
      {/* Footer Section */}
      <footer className="w-full px-12 py-16 bg-darkPrimary">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 w-full container">
          <div className="col-span-2">
            <h4 className="text-lg font-bold mb-4 text-zinc-100">
              {t("footer.aboutTitle")}
            </h4>
            <p className="text-sm text-zinc-400">{t("footer.aboutDesc")}</p>
            <div className="flex mt-6 space-x-4">
              {socials.map((social) => (
                <a
                  href={social.link}
                  key={social.name}
                  className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 hover:bg-sky-600 hover:text-white transition-colors"
                  aria-label={social.name}
                >
                  <i className={social.icon}></i>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4 text-zinc-100">
              {t("footer.quickLinks")}
            </h4>
            <div className="space-y-2 text-sm flex flex-col">
              {quickLinks.map((link, index) => (
                <a
                  key={index}
                  href="#"
                  className="text-zinc-400 hover:text-teal-400 transition-colors"
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4 text-zinc-100">
              {t("footer.contactTitle")}
            </h4>
            <p className="text-sm text-zinc-400 flex items-center mb-2">
              <i className="fas fa-envelope mr-2 text-sky-500"></i>
              {t("footer.email")}
            </p>
            <p className="text-sm text-zinc-400 flex items-center mb-2">
              <i className="fas fa-phone mr-2 text-sky-500"></i>
              {t("footer.phone")}
            </p>
            <p className="text-sm text-zinc-400 flex items-center">
              <i className="fas fa-map-marker-alt mr-2 text-sky-500"></i>
              {t("footer.location")}
            </p>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4 text-zinc-100">
              {t("footer.newsletter")}
            </h4>
            <p className="text-sm text-zinc-400 mb-4">
              {t("footer.newsletterDesc")}
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder={t("footer.emailPlaceholder")}
                className="px-4 py-2 bg-zinc-800 text-zinc-200 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-sky-500 w-full"
              />
              <button className="bg-sky-600 hover:bg-sky-700 px-4 py-2 rounded-r-lg text-white">
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
          <div className="md:col-span-5 text-center border-t border-zinc-800 pt-8 mt-8">
            <p className="text-sm text-zinc-500">
              &copy; {new Date().getFullYear()} IMBONI Learn.{" "}
              {t("footer.rights")}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default memo(Home);
