"use client";

import mongoose, { Schema } from "mongoose";
import { Document } from "mongoose";

export interface IAnswerQuestion {
  _id?: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface IAnswer extends Document {
  userId: string;
  name: string;
  assignmentId: string;
  answers?: string[];
  codeAnswer?: string;
  createdAt: Date;
  score: number;
  totalQuestions: number;
  requiresGrading: boolean;
  instructorFeedback?: string;
  gradedAt?: Date;
}

const AnswerQuestionSchema = new Schema(
  {
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctIndex: { type: Number },
    choice: { type: Number, required: true },
  },
  { strict: true }
);

export const AnswerQuestion =
  mongoose.models.AnswerQuestion ||
  mongoose.model("AnswerQuestion", AnswerQuestionSchema);

// Define the schema
const AnswersSchema = new Schema(
  {
    assignmentId: { type: String, required: true },
    userId: { type: String, required: true },
    name: { type: String, required: true },
    answers: [{ type: String }],
    codeAnswer: { type: String },
    score: { type: Number, default: 0 },
    totalQuestions: { type: Number },
    requiresGrading: { type: Boolean, default: false },
    instructorFeedback: { type: String },
    gradedAt: { type: Date },
  },
  { timestamps: true }
);

const Answer =
  mongoose.models.Answer || mongoose.model<IAnswer>("Answer", AnswersSchema);

export { Answer };
