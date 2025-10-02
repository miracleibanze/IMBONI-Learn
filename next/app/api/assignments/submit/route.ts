import { connectDB } from "@/lib/db";
import { Answer, AnswerQuestion } from "@/lib/models/Answers";
import { Assignment } from "@/lib/models/Assignment";
import User from "@/lib/models/User";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  await connectDB();

  try {
    const body = await req.json();
    const {
      userId,
      type,
      name,
      assignmentId,
      assignmentName,
      answers,
      codeAnswer,
    } = body;

    if (!userId || !assignmentId || !type) {
      return NextResponse.json(
        { message: "Missing required fields." },
        { status: 400 }
      );
    }

    // Check if assignment exists and get its details
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return NextResponse.json(
        { message: "Assignment not found." },
        { status: 404 }
      );
    }

    if (type === "quiz") {
      if (!Array.isArray(answers) || answers.length === 0) {
        return NextResponse.json(
          { message: "No quiz answers provided." },
          { status: 400 }
        );
      }

      // Calculate score - FIXED: Ensure both values are numbers for comparison
      let score = 0;
      answers.forEach((userAnswer, index) => {
        // Convert both to numbers for proper comparison
        const userAnswerNum = Number(userAnswer);
        const correctAnswerNum = Number(
          assignment.questions[index]?.correctIndex
        );

        if (userAnswerNum === correctAnswerNum) {
          score++;
        }
      });

      await Answer.findOneAndDelete({
        $and: [{ userId: userId }, { assignmentId: assignmentId }],
      });
      // Save answer
      await new Answer({
        userId,
        name,
        assignmentId,
        answers,
        score, // Store the calculated score
        totalQuestions: answers.length,
      }).save();

      await User.findByIdAndUpdate(
        userId,
        {
          $pull: { quizzes: { quizId: assignmentId } }, // Remove existing if any
        },
        { new: true }
      );
      // Update user's quizzes array
      await User.findByIdAndUpdate(
        userId,
        {
          $addToSet: {
            quizzes: {
              quizId: assignmentId,
              quizName: assignmentName,
              score: score,
              totalQuestions: answers.length,
              completed: true,
            },
          },
        },
        { new: true }
      );
    } else if (type === "coding") {
      if (!codeAnswer) {
        return NextResponse.json(
          { message: "No code answer provided." },
          { status: 400 }
        );
      }

      // For coding assignments, score is 0 initially until graded by instructor
      await new Answer({
        userId,
        name,
        assignmentId,
        codeAnswer,
        score: 0, // Initial score, to be updated by instructor
        totalQuestions: 1, // Coding assignments typically have 1 "question"
        requiresGrading: true, // Flag that this needs instructor attention
      }).save();

      // Add to user's quizzes with 0 score (to be updated later)
      await User.findByIdAndUpdate(
        userId,
        {
          $addToSet: {
            quizzes: {
              quizId: assignmentId,
              quizName: assignmentName,
              score: 0,
              totalQuestions: 1,
              completed: true,
              requiresGrading: true, // Flag for instructor
            },
          },
        },
        { new: true }
      );
    }

    // Add student to assignment
    await Assignment.findByIdAndUpdate(assignmentId, {
      $addToSet: { students: userId },
    });

    return NextResponse.json(
      {
        message: "Answer submitted successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("Answer submission error:", error);
    return NextResponse.json(
      { message: "Internal Server Error. Contact +250794881466 for help." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  await connectDB();
  const body = await req.json();
  const { marks, assignmentId, studentId, type } = body;
  console.log("type : ", type);
  try {
    if (type === "quiz") {
      // For quiz assignments, update the assignment marks
      const updates: any = {
        marks: marks,
        isClosed: true,
      };
      console.log("updates : ", updates);

      const update = await Assignment.findByIdAndUpdate(
        assignmentId,
        { $set: updates },
        { new: true }
      )
        .lean()
        .exec();

      if (!update) {
        return NextResponse.json(
          { error: "Assignment not found" },
          { status: 404 }
        );
      }
    } else if (type === "coding") {
      // For coding assignments, update the student's quiz score
      if (!studentId) {
        return NextResponse.json(
          { error: "Student ID is required for coding assignments" },
          { status: 400 }
        );
      }

      // Find the answer to get total questions context if needed
      const answer = await Answer.findOne({
        assignmentId,
        userId: studentId,
        codeAnswer: { $exists: true },
      });

      if (!answer) {
        return NextResponse.json(
          { error: "Student answer not found" },
          { status: 404 }
        );
      }

      // Update the user's quiz score
      await User.findByIdAndUpdate(
        studentId,
        {
          $set: {
            "quizzes.$[elem].score": marks,
            "quizzes.$[elem].requiresGrading": false, // Remove grading flag
          },
        },
        {
          arrayFilters: [{ "elem.quizId": assignmentId }],
          new: true,
        }
      );

      // Update the answer document with the score and grading info
      await Answer.findByIdAndUpdate(answer._id, {
        $set: {
          score: marks,
          requiresGrading: false,
          gradedAt: new Date(),
        },
      });

      // Also update the assignment to mark this student as graded
      await Assignment.findByIdAndUpdate(assignmentId, {
        $addToSet: { gradedStudents: studentId },
        $set: { requiresManualGrading: false }, // Optionally remove manual grading flag if all are graded
      });
    }

    return NextResponse.json(
      { message: "Marks updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.log("Marks update error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
