import { NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const data = await req.json();
  const updated = await db.updateFeedback(params.id, data);
  return NextResponse.json(updated);
}
