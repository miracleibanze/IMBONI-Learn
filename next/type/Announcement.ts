"use client";

import { CourseDocument } from "@/lib/models/Course";

export interface IAnnouncement {
  _id: string;
  title: string;
  description: string;
  createdAt: Date;
  createdBy: {
    id: string;
    username: string;
    name: string;
    picture?: string;
    about?: string;
    role: string;
  };
  courseId: string; // Reference to the Course model
  courseInfo: CourseDocument[];
  students?: string[];
}
