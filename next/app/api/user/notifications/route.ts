import { authOptions } from "@app/api/auth/[...nextauth]/route";
import { connectDB } from "@lib/db";
import { User } from "@lib/models/User";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { UserType } from "@type/User";
import { INotification } from "@redux/slices/NotificationsSlice";

export async function GET(req: Request) {
  await connectDB();

  const session = await getServerSession(authOptions);
  if (!session || !session.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const user: any = await User.findById(session.user._id)
      .select("notifications")
      .lean()
      .exec();

    return NextResponse.json(user.notifications, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Error searching courses" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  await connectDB();

  const session = await getServerSession(authOptions);
  if (!session || !session.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const notification = await req.json();

    const structuredNotification = {
      ...notification,
      createdAt: Date.now(),
    };
    const recentNots: UserType | any = await User.findById(session.user._id)
      .select("notifications")
      .lean()
      .exec();

    if (
      recentNots &&
      recentNots.notifications.some(
        (n: INotification) => n.tag === notification.tag
      )
    ) {
      return NextResponse.json(recentNots.notifications, { status: 200 });
    }

    const updatedUser: any = await User.findByIdAndUpdate(session.user._id, {
      $addToSet: { notifications: structuredNotification },
    })
      .select("notifications")
      .lean()
      .exec();

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(updatedUser.notifications, { status: 200 });
  } catch (error) {
    // console.log("Failed to update user:", error);
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    const session = await getServerSession(authOptions);
    if (!session || !session.user?._id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    if (!id) {
      await User.findByIdAndUpdate(
        session.user._id,
        {
          $set: { notifications: [] },
        },
        { new: true }
      )
        .select("notifications")
        .lean()
        .exec();

      return NextResponse.json({ status: 200 });
    }
    const user: any = await User.findById(session.user._id)
      .select("notifications")
      .lean()
      .exec();

    const newNotifications = user?.notifications?.filter(
      (n: INotification) => n._id.toString() !== id
    );

    const updatedUser: any = await User.findByIdAndUpdate(
      session.user._id,
      {
        $set: { notifications: newNotifications },
      },
      { new: true }
    )
      .select("notifications")
      .lean()
      .exec();

    return NextResponse.json(updatedUser.notifications, { status: 200 });
  } catch (error) {
    console.log("🚨 Error confirming Join Request:", error);
    return NextResponse.json(
      { success: false, message: "Failed to confirm Join Request" },
      { status: 500 }
    );
  }
}
