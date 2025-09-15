// app/api/assignments/[id]/route.ts
import { Assignment } from "@/lib/models/Assignment";
import { connectDB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

// Define the expected params structure
interface RouteParams {
  params: {
    id: string;
  };
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  await connectDB();

  const { id } = params;
  await connectDB();
  const body = await req.json();

  const update = await Assignment.findByIdAndUpdate(id, body, {
    new: true,
  });

  if (!update)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(update);
}
