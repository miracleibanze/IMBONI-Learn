// app/api/assignments/[id]/route.ts
import { Assignment } from "@/lib/models/Assignment";
import { connectDB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

// Define the expected params structure
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();

  const resolvedParams = await params;
  const { id } = resolvedParams;
  await connectDB();
  const body = await req.json();

  const update = await Assignment.findByIdAndUpdate(id, body, {
    new: true,
  });

  if (!update)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(update);
}
