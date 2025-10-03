import mongoose, { Schema, Document } from "mongoose";

interface ContentType {
  type: string;
  description: string;
  duration?: string;
  data: string;
  options?: string[];
  answer?: number;
}

export interface ChapterDocument extends Document {
  _id: string;
  title: string;
  content: ContentType[];
  order: number;
  description: string;
}

export interface ChapterContentDocument {
  title: string;
  order: number;
  description: string;
  content: string;
}

export interface instructorType {
  _id: string;
  name: string;
  email: string;
  picture: string;
}

export interface CourseDocument extends Document {
  _id: string;
  title: string;
  description: string;
  category: string;
  instructor: string;
  language: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  plan: string;
  status: "Draft" | "Published";
  students: string[]; // Array of User _ids who enrolled in the course
  tags: string[];
  thumbnail: string;
  chapters: ChapterDocument[];
  createdAt: Date;
}

export interface DetailedCourseDocument extends Document {
  _id: string;
  title: string;
  description: string;
  category: string;
  instructor: instructorType;
  language: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  plan: string;
  status: "Draft" | "Published";
  students: string[]; // Array of User _ids who enrolled in the course
  tags: string[];
  thumbnail: string;
  chapters: number;
  createdAt: Date;
  participants?: {
    _id: string;
    name: string;
    about: string;
    picture?: string;
  }[];
}

const ChapterSchema = new Schema();

export const Chapter =
  mongoose.models.Chapter || mongoose.model("Chapter", ChapterSchema);

const CourseSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String },
    level: { type: String },
    language: { type: String },
    price: { type: Number },
    plan: { type: String, default: "basic" },
    thumbnail: { type: String },
    status: { type: String, enum: ["Draft", "Published"], default: "Draft" },
    tags: [{ type: String }],
    students: [{ type: Schema.Types.ObjectId, ref: "User" }],
    chapters: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        order: { type: Number, required: true },
        content: { type: Object, required: true },
        type: { type: String },
        data: { type: String },
      },
    ],
  },
  { timestamps: true }
);

CourseSchema.pre("save", function (next) {
  const orders = this.chapters.map((c: any) => c.order);
  if (new Set(orders).size !== orders.length) {
    return next(new Error("Chapter order must be unique per course"));
  }
  next();
});

export const Course =
  mongoose.models.Course || mongoose.model("Course", CourseSchema);

// const CourseSchema = new Schema<CourseDocument>({
//   title: { type: String, required: true },
//   description: { type: String, required: true },
//   category: { type: String, required: true },
//   instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
//   language: { type: String, required: true },
//   level: {
//     type: String,
//     enum: ["Beginner", "Intermediate", "Advanced"],
//     required: true,
//   },
//   price: { type: Number, required: true },
//   status: { type: String, enum: ["Draft", "Published"], default: "Draft" },
//   students: [{ type: Schema.Types.ObjectId, ref: "User" }], // Array of User _ids
//   tags: [{ type: String }],
//   thumbnail: { type: String, required: true },
//   chapters: [
//     {
//       title: { type: String, required: true },
//       content: {
//         type: [
//           {
//             type: String,
//             duration: String,
//             data: String,
//           },
//         ],
//         required: true,
//       },
//       order: { type: Number, required: true },
//       description: { type: Number, required: true },
//     },
//   ],
// });

// const Course =
//   mongoose.models.Course ||
//   mongoose.model<CourseDocument>("Course", CourseSchema);

// export { Course };
