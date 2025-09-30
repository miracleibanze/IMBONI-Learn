import { Assignment } from "@/lib/models/Assignment";
import { connectDB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  await connectDB();

  // const { id } = params;
  const body = await req.json();

  const update = await Assignment.find({
    _id: "67797910acde03319d068c12",
  });

  if (!update)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(update);
}
