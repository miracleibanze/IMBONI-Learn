import mongoose, { Schema } from "mongoose";
import { Course } from "@/lib/models/Course"; // Ensure Course is imported

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    username: { type: String, required: true, unique: true }, // as referrence
    about: { type: String, default: "" },
    password: { type: String, required: true },
    picture: { type: String },
    updates: { type: Boolean, default: false },
    notifications: [
      {
        title: { type: String },
        message: { type: String, required: true },
        needComfirm: { type: Boolean },
        createdAt: { type: Date, required: true },
        tag: { type: String },
        href: { type: String },
      },
    ],
    lastActive: { type: Date },
    sessions: { type: Number },
    preferredTheme: { type: String, default: "light" },
    fees: { type: Number, default: 0 },
    preferredColorScheme: { type: String, default: "sky" },
    preferredSidebarBg: { type: String },
    language: { type: String },
    subscriptionPlan: { type: String },
    role: { type: String, default: "student", required: true },
    progress: [
      {
        courseId: {
          type: Schema.Types.ObjectId,
          ref: "Course",
          required: true,
        }, // Reference to Course
        courseName: { type: String, required: true }, // Number of completed modules
        completedModules: { type: Number, default: 0 }, // Number of completed modules
        completedModulesIds: [{ type: String }],
        totalModules: { type: Number, required: true }, // Total modules in the course
        lastAccessedModule: { type: Number },
        completedModuleQuizzes: [
          {
            moduleId: { type: String },
            score: { type: Number },
          },
        ],
        lastAccessed: { type: Date, default: Date.now() }, // Last accessed date
      },
    ],
    quizzes: [
      {
        quizId: { type: String },
        quizName: { type: String },
        score: { type: Number, default: 0 },
        totalQuestions: { type: Number },
        completed: { type: Boolean, default: false },
        requiresGrading: { type: Boolean, default: false },
      },
    ],
    myCourses: [{ type: Schema.Types.ObjectId, ref: "Course" }],
    createdCourses: [{ type: Schema.Types.ObjectId, ref: "Course" }],
    completedChapters: [{ type: Schema.Types.ObjectId, ref: "Chapter" }],

    joinRequests: [{ type: Schema.Types.ObjectId, ref: "JoinRequest" }],
  },
  { timestamps: true }
);

// Method to update progress when a module is completed
UserSchema.methods.updateProgress = async function (
  courseId: mongoose.Types.ObjectId,
  completedModules: number
) {
  const course = await Course.findById(courseId).select("chapters").exec();
  if (!course) {
    throw new Error("Course not found");
  }

  const totalModules = course.chapters.length; // Total modules = number of chapters
  const progressIndex = this.progress.findIndex(
    (p: any) => p.courseId.toString() === courseId.toString()
  );

  if (progressIndex === -1) {
    // If progress for this course doesn't exist, add it
    this.progress.push({
      courseId,
      completedModules,
      totalModules,
      lastAccessed: new Date(),
    });
  } else {
    // Update existing progress
    this.progress[progressIndex].completedModules = completedModules;
    this.progress[progressIndex].lastAccessed = new Date();
  }

  await this.save();
};

// Method to calculate completion percentage for a course
UserSchema.methods.getCompletionPercentage = function (
  courseId: mongoose.Types.ObjectId
) {
  const progress = this.progress.find(
    (p: any) => p.courseId.toString() === courseId.toString()
  );

  if (!progress) {
    return 0; // No progress found
  }

  return (progress.completedModules / progress.totalModules) * 100;
};

export default mongoose.models.User || mongoose.model("User", UserSchema);
