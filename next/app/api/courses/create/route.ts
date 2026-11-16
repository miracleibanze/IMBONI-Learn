import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { connectDB } from "@/lib/db";
import { Course } from "@/lib/models/Course";
import User from "@/lib/models/User";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!["admin", "instructor"].includes(session.user.role || "")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    const body = await req.json();
    const {
      title,
      description,
      category,
      language,
      level,
      price,
      thumbnail,
      tags,
      chapters,
    } = body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !Array.isArray(chapters) ||
      chapters.length === 0
    ) {
      return NextResponse.json(
        { error: "Missing or invalid required fields" },
        { status: 400 }
      );
    }

    const orders = chapters.map((chapter: any) => Number(chapter.order));
    if (
      chapters.some(
        (chapter: any) =>
          typeof chapter.title !== "string" ||
          !chapter.title.trim() ||
          typeof chapter.description !== "string" ||
          !Number.isInteger(Number(chapter.order)) ||
          Number(chapter.order) < 1
      ) ||
      new Set(orders).size !== orders.length
    ) {
      return NextResponse.json(
        { error: "Each chapter needs a title and a unique positive order" },
        { status: 400 }
      );
    }

    const hasInvalidContent = chapters.some((chapter: any) => {
      const content =
        typeof chapter.content === "string"
          ? [{ type: "text", data: chapter.content }]
          : chapter.content;
      return (
        !Array.isArray(content) ||
        content.length === 0 ||
        content.some(
          (item: any) =>
            !["document", "quiz", "text", "video"].includes(item?.type) ||
            typeof item.data !== "string" ||
            (item.type === "quiz" &&
              (!Array.isArray(item.options) ||
                !Number.isInteger(item.answer) ||
                item.answer < 0 ||
                item.answer >= item.options.length))
        )
      );
    });
    if (hasInvalidContent) {
      return NextResponse.json(
        { error: "Each chapter must contain valid lesson content" },
        { status: 400 }
      );
    }

    const normalizedChapters = chapters.map((chapter: any) => {
      const content =
        typeof chapter.content === "string"
          ? [
              {
                type: "text",
                description: chapter.description || "",
                data: chapter.content,
              },
            ]
          : chapter.content;

      return {
        title: chapter.title.trim(),
        description:
          typeof chapter.description === "string" ? chapter.description : "",
        order: Number(chapter.order),
        content,
      };
    });

    const newCourse = new Course({
      title: title.trim(),
      description: description.trim(),
      category,
      language,
      level,
      price,
      thumbnail,
      tags: Array.isArray(tags)
        ? tags.filter((tag: unknown): tag is string => typeof tag === "string")
        : [],
      instructor: session.user._id,
      chapters: normalizedChapters,
    });

    const createdCourse = await newCourse.save();

    await User.findByIdAndUpdate(session.user._id, {
      $addToSet: { createdCourses: newCourse._id },
    })
      .lean()
      .exec();

    return NextResponse.json(createdCourse, { status: 201 });
  } catch (error: any) {
    console.error("[COURSE_POST_ERROR]", error);
    return NextResponse.json(
      { error: "Failed to create course or lesson content" },
      { status: 500 }
    );
  }
}
