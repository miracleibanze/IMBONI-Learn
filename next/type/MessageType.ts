"use client";

export interface MessageType {
  content: string;
  sender: string;
  senderId: string;
  courseId: string;
  isImage: boolean;
  timestamp: Date;
}
