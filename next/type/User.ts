"use client";

export interface UserType {
  _id: string;
  name: string;
  email: string;
  username: string;
  password: string;
  about: string;
  picture?: string;
  updates: boolean;
  preferredTheme: string;
  preferredColorScheme: string;
  preferredSidebarBg: string;
  subscriptionPlan: string;
  fees: number;
  lastActive: number;
  role: string;
  progress: Array<{
    courseId: string;
    courseName: string;
    completedModules: number;
    completedModulesIds: string[];
    totalModules: number;
    lastAccessedModule: number;
    completedModuleQuizzes?: {
      moduleId: string;
      score: number;
    }[];
    lastAccessed: Date;
  }>;
  quizzes: Array<{
    quizId: string;
    quizName: string;
    score: number;
    totalQuestions: number;
    completed: boolean;
  }>;
  myCourses: string[];
  createdCourses: string[];
  joinRequests: string[];
  createdAt: Date;
  updatedAt: Date;
  language: string;
}
