import { IAssignment } from "@/type/Assignment";
import mongoose, { Schema } from "mongoose";

const QuestionSchema = new Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctIndex: { type: Number },
});

export const Question =
  mongoose.models.Question || mongoose.model("Question", QuestionSchema);

// Define the schema
const AssignmentSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    createdBy: {
      id: { type: String },
      username: { type: String },
      name: { type: String },
      role: { type: String },
      about: { type: String },
      picture: { type: String },
    },
    courseTitle: { type: String, required: true },
    deadline: { type: Date, default: Date.now },
    type: { type: String, required: true },
    isClosed: { type: Boolean, default: false },
    showMarks: { type: Boolean, default: false },

    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctIndex: { type: Number },
      },
    ],
    codeInstructions: { type: String },
    students: [{ type: String }],
    marks: [
      {
        name: { type: String },
        id: { type: String },
        marks: { type: String },
      },
    ],

    // NEW FIELDS ADDED FOR GRADING SYSTEM
    gradedStudents: [
      {
        type: String,
      },
    ], // Track which students have been graded

    maxScore: {
      type: Number,
      default: 100,
    }, // Maximum possible score for this assignment

    gradingCriteria: {
      type: String,
    }, // Instructions or criteria for grading (especially for coding assignments)

    autoGraded: {
      type: Boolean,
      default: false,
    }, // Whether this assignment can be auto-graded

    requiresManualGrading: {
      type: Boolean,
      default: false,
    }, // Flag for assignments that need instructor review

    averageScore: {
      type: Number,
      default: 0,
    }, // Calculated average score of all students
  },
  {
    strict: true,
  }
);

const Assignment =
  mongoose.models.Assignment ||
  mongoose.model<IAssignment>("Assignment", AssignmentSchema);

export { Assignment };
