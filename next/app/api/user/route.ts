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

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const sessions = user.sessions ? user.sessions + 1 : 1;
      await User.findByIdAndUpdate(
        userId,
        { $set: { sessions } },
        { new: true }
      )
        .lean()
        .exec();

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
      return NextResponse.json(user);
    }
  } catch (error) {
    console.error("User fetch failed:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId")?.trim() || null;
  const session = await getServerSession(authOptions);
  if (!session || !session.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    if (userId) {
      if (session.user.role !== "admin") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }
      if (!Types.ObjectId.isValid(userId)) {
        return NextResponse.json({ message: "Invalid user ID" }, { status: 400 });
      }

      const body = await req.json();
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return NextResponse.json(
          { message: "Invalid request body" },
          { status: 400 }
        );
      }
      const updates: Record<string, string | number> = {};
      if (Object.prototype.hasOwnProperty.call(body, "fees")) {
        if (typeof body.fees !== "number" || !Number.isFinite(body.fees) || body.fees < 0) {
          return NextResponse.json({ message: "Invalid fees value" }, { status: 400 });
        }
        updates.fees = body.fees;
      }
      if (Object.prototype.hasOwnProperty.call(body, "subscriptionPlan")) {
        if (!["basic", "pro", "course"].includes(body.subscriptionPlan)) {
          return NextResponse.json(
            { message: "Invalid subscription plan" },
            { status: 400 }
          );
        }
        updates.subscriptionPlan = body.subscriptionPlan;
      }
      if (Object.keys(updates).length === 0) {
        return NextResponse.json({ message: "No valid updates provided" }, { status: 400 });
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updates },
        { new: true, runValidators: true }
      )
        .select("-password -notifications")
        .lean()
        .exec();
      if (!updatedUser) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
      }
      return NextResponse.json(updatedUser);
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }
    const { password, ...requestedUpdates } = body;
    const allowedFields = [
      "preferredTheme",
      "preferredColorScheme",
      "preferredSidebarBg",
      "language",
    ];
    const updates = Object.fromEntries(
      Object.entries(requestedUpdates).filter(([key]) =>
        allowedFields.includes(key)
      )
    );
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ message: "No valid updates provided" }, { status: 400 });
    }

    const dbUser: any = await User.findById(session.user._id)
      .select("+password")
      .lean();
    if (!dbUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (typeof password !== "string" || !(await bcrypt.compare(password, dbUser.password))) {
      return NextResponse.json({ message: "Invalid password" }, { status: 403 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      session.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .select("-password -notifications")
      .lean()
      .exec();
    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Failed to update user:", error);
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    const allowedFields = [
      "preferredTheme",
      "preferredColorScheme",
      "preferredSidebarBg",
      "language",
    ];
    const updates = Object.fromEntries(
      Object.entries(body).filter(([key]) => allowedFields.includes(key))
    );
    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { message: "No valid updates provided" },
        { status: 400 }
      );
    }

    if (
      updates.language !== undefined &&
      !["en", "fr", "sw", "ar", "kin"].includes(String(updates.language))
    ) {
      return NextResponse.json({ message: "Invalid language" }, { status: 400 });
    }
    if (
      updates.preferredTheme !== undefined &&
      !["light", "dark"].includes(String(updates.preferredTheme))
    ) {
      return NextResponse.json({ message: "Invalid theme" }, { status: 400 });
    }
    if (
      updates.preferredColorScheme !== undefined &&
      !["sky", "emerald", "rose", "lime", "violet", "orange", "neutral"].includes(
        String(updates.preferredColorScheme)
      )
    ) {
      return NextResponse.json(
        { message: "Invalid color scheme" },
        { status: 400 }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      session.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .select("-password -notifications")
      .lean()
      .exec();
    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Failed to save user preferences:", error);
    return NextResponse.json(
      { message: "Failed to save preferences" },
      { status: 500 }
    );
  }
}
