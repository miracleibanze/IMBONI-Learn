"use client";

import { FC } from "react";
import { UserType } from "@/type/User";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  Legend,
} from "recharts";
import { useTranslation } from "@/hooks/useTranslation";
import {
  BookOpen,
  Trophy,
  Users,
  BarChart3,
  Star,
  Award,
  Calendar,
  User,
} from "lucide-react";

const PublicUserProfile: FC<{ data: UserType | null }> = ({ data }) => {
  const { t } = useTranslation("userProfile");

  const isStudent = data?.role === "student";
  const isInstructor = data?.role === "instructor";
  const isAdmin = data?.role === "admin";

  const progressData = data?.progress.map((course) => ({
    name: course.courseName,
    completed: course.completedModules,
    total: course.totalModules,
    progress: (course.completedModules / course.totalModules) * 100,
  }));

  const quizData = data?.quizzes.map((quiz) => ({
    name: quiz.quizName,
    score: Math.round((quiz.score * 100) / quiz.totalQuestions),
    total: quiz.totalQuestions,
  }));

  const coursesInProgress = data?.progress.length || 0;
  const quizzesCompleted = data?.quizzes.filter((q) => q.completed).length || 0;
  const avgQuizScore =
    data && data.quizzes.length > 0
      ? Math.round(
          data.quizzes.reduce((sum, quiz) => sum + quiz.score, 0) /
            data.quizzes.length
        )
      : 0;

  const recentAchievements = data && [
    ...data.progress.slice(0, 2).map((course) => ({
      type: "course" as const,
      title: t("recentAchievements.courseTitle", {
        default: "Course Progress",
      }),
      description: t("recentAchievements.courseDescription", {
        completed: course.completedModules.toString(),
        total: course.totalModules.toString(),
      }),
      icon: <BookOpen className="w-5 h-5" />,
      color: "blue",
    })),
    ...data?.quizzes
      .filter((q) => q.score >= 80)
      .slice(0, 2)
      .map((quiz) => ({
        type: "quiz" as const,
        title: t("recentAchievements.quizTitle", { default: "Quiz Mastery" }),
        description: t("recentAchievements.quizDescription", {
          score: quiz.score.toString(),
        }),
        icon: <Trophy className="w-5 h-5" />,
        color: "green",
      })),
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row items-center justify-between mb-8 p-6 bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary rounded-xl">
        <div className="flex items-center space-x-4 mb-4 md:mb-0">
          <div className="relative">
            {data?.picture ? (
              <img
                src={data.picture}
                alt={data.name || "profile"}
                className="w-24 h-24 rounded-full object-cover border-4 border-primary"
              />
            ) : data?.name ? (
              <div className="w-24 h-24 rounded-full border-4 border-primary bg-primary flex items-center justify-center text-white font-bold text-2xl">
                {data.name.charAt(0).toUpperCase()}
              </div>
            ) : (
              <div className="w-24 h-24 rounded-full border-4 border-primary bg-gray-200 flex items-center justify-center">
                <User className="w-12 h-12 text-gray-500" />
              </div>
            )}
            <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-primary dark:text-blue-400">
              {data?.name}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              @{data?.username}
            </p>
            <div className="flex items-center mt-1">
              <span
                className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  isStudent
                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                    : isInstructor
                    ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                    : "bg-gray-100 text-gray-800 dark:bg-white/5 dark:text-gray-200"
                }`}
              >
                {t(`roles.${data?.role}`, { default: data?.role || "" })}
              </span>
              <span className="ml-2 text-sm text-gray-500 dark:text-gray-400 flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {data
                  ? t("joinedOn", {
                      date: new Date(data.createdAt).toLocaleDateString(),
                    })
                  : ""}
              </span>
            </div>
          </div>
        </div>
        <button className="px-4 py-2 bg-primary hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center">
          <Users className="w-4 h-4 mr-2" />
          {t("follow", { default: "Follow" })}
        </button>
      </header>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6">
        {/* Left Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* About */}
          <div className="bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary p-6 rounded-xl">
            <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4 flex items-center">
              <BookOpen className="w-5 h-5 mr-2" />
              {t("aboutTitle", { default: "About" })}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {data?.about ||
                t("aboutPlaceholder", {
                  default: "This user hasn't added a bio yet.",
                })}
            </p>
          </div>

          {/* Stats */}
          <div className="bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary p-6 rounded-xl">
            <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              {t("statsTitle", { default: "Stats" })}
            </h2>
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Student-specific content */}
              {isStudent && (
                <>
                  {/* Learning Progress */}
                  <div className="bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary p-6 rounded-xl">
                    <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4 flex items-center">
                      <BookOpen className="w-5 h-5 mr-2" />
                      {t("learningProgress", { default: "Learning Progress" })}
                    </h2>
                    {progressData && progressData.length > 0 ? (
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={progressData}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              className="opacity-30"
                            />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip
                              formatter={(value, name) =>
                                name === "progress"
                                  ? [
                                      `${value}%`,
                                      t("completion", {
                                        default: "Completion",
                                      }),
                                    ]
                                  : [value, name]
                              }
                            />
                            <Legend />
                            <Bar
                              dataKey="progress"
                              fill="var(--color-primary)"
                              name={t("completion", {
                                default: "Completion %",
                              })}
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 py-12 text-center">
                        {t("noProgressData", {
                          default: "No learning progress data available yet.",
                        })}
                      </p>
                    )}
                  </div>

                  {/* Quiz Performance */}
                  <div className="bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary p-6 rounded-xl">
                    <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4 flex items-center">
                      <Trophy className="w-5 h-5 mr-2" />
                      {t("quizPerformance", { default: "Quiz Performance" })}
                    </h2>
                    {quizData && quizData.length > 0 ? (
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={quizData}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              className="opacity-30"
                            />
                            <XAxis dataKey="name" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Legend />
                            <Bar
                              dataKey="score"
                              fill="var(--color-primary)"
                              name={t("scorePercentage", {
                                default: "Score (%)",
                              })}
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 py-12 text-center">
                        {t("noQuizData", {
                          default: "No quiz data available yet.",
                        })}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Instructor-specific content */}
              {isInstructor && (
                <div className="bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary p-6 rounded-xl">
                  <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4 flex items-center">
                    <Star className="w-5 h-5 mr-2" />
                    {t("teachingOverview", { default: "Teaching Overview" })}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {t("instructorDescription", {
                      name: data?.name,
                      default:
                        "{name} is an experienced instructor with a passion for sharing knowledge and helping students succeed in their learning journey.",
                    })}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-200/50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <h3 className="font-semibold text-blue-800 dark:text-blue-300">
                        {t("courseSpecialties", {
                          default: "Course Specialties",
                        })}
                      </h3>
                      <ul className="mt-2 space-y-1 text-sm text-blue-700 dark:text-blue-200">
                        <li>
                          •{" "}
                          {t("specialty.webDevelopment", {
                            default: "Web Development",
                          })}
                        </li>
                        <li>
                          •{" "}
                          {t("specialty.dataScience", {
                            default: "Data Science",
                          })}
                        </li>
                        <li>
                          •{" "}
                          {t("specialty.programmingFundamentals", {
                            default: "Programming Fundamentals",
                          })}
                        </li>
                      </ul>
                    </div>
                    <div className="bg-overlayPrimary p-4 rounded-lg">
                      <h3 className="font-semibold text-darkPrimary dark:text-primary">
                        {t("teachingStyle", { default: "Teaching Style" })}
                      </h3>
                      <p className="mt-2 text-sm text-primary dark:text-lightPrimary">
                        {t("teachingStyleDescription", {
                          default:
                            "Practical, project-based learning with real-world applications and personalized feedback.",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Admin-specific content */}
              {isAdmin && (
                <div className="bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary p-6 rounded-xl">
                  <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4 flex items-center">
                    <Award className="w-5 h-5 mr-2" />
                    {t("platformAdministration", {
                      default: "Platform Administration",
                    })}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {t("adminDescription", {
                      name: data?.name,
                      default:
                        "{name} helps maintain and improve the learning platform to ensure the best experience for all users.",
                    })}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                      <h3 className="font-semibold text-purple-800 dark:text-purple-300">
                        {t("responsibilities", { default: "Responsibilities" })}
                      </h3>
                      <ul className="mt-2 space-y-1 text-sm text-purple-700 dark:text-purple-200">
                        <li>
                          •{" "}
                          {t("admin.maintenance", {
                            default: "Platform maintenance",
                          })}
                        </li>
                        <li>
                          •{" "}
                          {t("admin.userSupport", { default: "User support" })}
                        </li>
                        <li>
                          •{" "}
                          {t("admin.contentModeration", {
                            default: "Content moderation",
                          })}
                        </li>
                        <li>
                          •{" "}
                          {t("admin.systemUpdates", {
                            default: "System updates",
                          })}
                        </li>
                      </ul>
                    </div>
                    <div className="bg-gray-50 dark:bg-white/5 p-4 rounded-lg">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-200">
                        {t("contact", { default: "Contact" })}
                      </h3>
                      <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        {t("contactDescription", {
                          default:
                            "For platform-related inquiries, please use the official support channels.",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Achievements - All Roles */}
              <div className="bg-white dark:bg-white/5 border border-white/50 dark:border-zinc-300 shadow-md shadow-primary p-6 rounded-xl">
                <h2 className="text-xl font-semibold text-primary dark:text-blue-400 mb-4 flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  {t("recentAchievements.title", {
                    default: "Recent Achievements",
                  })}
                </h2>
                {recentAchievements && recentAchievements.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recentAchievements.map((achievement, index) => (
                      <div
                        key={index}
                        className={`flex items-center p-4 rounded-lg border ${
                          achievement.color === "blue"
                            ? "bg-blue-50 border-blue-100 dark:bg-blue-900/20 dark:border-blue-800/30"
                            : "bg-green-50 border-green-100 dark:bg-green-900/20 dark:border-green-800/30"
                        }`}
                      >
                        <div
                          className={`mr-4 rounded-full p-3 ${
                            achievement.color === "blue"
                              ? "bg-blue-500 text-white"
                              : "bg-green-500 text-white"
                          }`}
                        >
                          {achievement.icon}
                        </div>
                        <div>
                          <h3
                            className={`font-medium ${
                              achievement.color === "blue"
                                ? "text-blue-800 dark:text-blue-300"
                                : "text-green-800 dark:text-green-300"
                            }`}
                          >
                            {achievement.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {achievement.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 py-4 text-center">
                    {t("recentAchievements.none", {
                      default: "No achievements to display yet.",
                    })}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area (Progress, Quiz, Achievements) */}
        {/* <div className="lg:col-span-2 space-y-6">
          //  Render student, instructor, admin content here, similar to above 
          //  Replace all text like "Learning Progress", "Quiz Performance", etc. with t("key") 
        </div> */}
      </div>
    </div>
  );
};

export default PublicUserProfile;
