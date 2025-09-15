import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Content } from "@lib/models/Content";

// Define the expected params structure
interface RouteParams {
  params: {
    contentId: string;
  };
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  await connectDB();

  const { contentId } = params;
  try {
    await connectDB();

    // console.log("Content Id: ", contentId);

    const content = await Content.findById(contentId).exec();

    if (!content) {
      return NextResponse.json(
        { success: false, message: "Contents not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ content });
  } catch (error) {
    // console.log("❌ Error fetching content:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
