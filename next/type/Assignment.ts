"use client";

import { Types } from "mongoose";

export interface IAssignment extends Document {
  title: string;
  description: string;
  createdAt: Date;
  createdBy: {
    id: string;
    username: string;
    name: string;
    role: string;
    about?: string;
    picture?: string;
  };
  courseTitle: string;
  deadline: Date;
  type: string;
  isClosed: boolean;
  courseId: Types.ObjectId;
  questions: Array<{
    question: string;
    options: string[];
    correctIndex: number;
  }>;
  codeInstructions?: string;
  students: string[];
  marks: Array<{
    name: string;
    id: string;
    marks: string;
  }>;

  // New fields
  gradedStudents: string[];
  maxScore: number;
  gradingCriteria?: string;
  autoGraded: boolean;
  requiresManualGrading: boolean;
  averageScore: number;
}
