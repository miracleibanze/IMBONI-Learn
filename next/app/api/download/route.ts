import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("file");
  if (!url)
    return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const response = await fetch(url);
  const blob = await response.blob();

  return new Response(blob, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=document.pdf",
    },
  });
}
