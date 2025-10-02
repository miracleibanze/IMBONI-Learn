import { connectDB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import User from "@/lib/models/User";
import { Types } from "mongoose";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/authOptions";

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const username = searchParams.get("username")?.trim() || null;

    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      // console.log("❌ Unauthorized access attempt");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session?.user._id;

    if (!username) {
      const user = await User.findById(userId).select(
        "-password -notifications"
      );

      const sessions = user.sessions ? user.sessions + 1 : 1;

      // console.log("sessions;", sessions);
      await User.findByIdAndUpdate(
        userId,
        { $set: { sessions } },
        { new: true }
      )
        .lean()
        .exec();

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      // console.log("user is : ", user.image);

      return NextResponse.json(user);
    } else {
      const user = await User.findOne({ username })
        .select("-password -notifications")
        .exec();

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      await User.findByIdAndUpdate(
        userId,
        { $set: { lastActive: Date.now() } },
        { new: true }
      )
        .lean()
        .exec();
      // console.log("user is : ", user.image);

      return NextResponse.json(user);
    }
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId")?.trim() || null;
  const session = await getServerSession(authOptions);
  if (!session || !session.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    if (!userId) {
      const { password, ...updates } = await req.json();
      const dbUser: any = await User.findById(session.user._id)
        .select("+password")
        .lean();

      if (!dbUser) {
        return NextResponse.json(
          { message: "User not found" },
          { status: 404 }
        );
      }

      // console.log("db password: ", dbUser.password);
      // ✅ verify password before updating
      const ok = await bcrypt.compare(password, dbUser.password);
      if (!ok) {
        return NextResponse.json(
          { message: "Invalid password" },
          { status: 403 }
        );
      }

      const updatedUser = await User.findByIdAndUpdate(
        session.user._id,
        { $set: updates },
        { new: true }
      )
        .lean()
        .exec();

      return NextResponse.json(updatedUser);
    }
    const updates = await req.json();
    // console.log("userId is : ", userId);
    // console.log("updates are : ", updates);
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    )
      .lean()
      .exec();

    console.log(updatedUser);

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("Failed to update user:", error);
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
}
