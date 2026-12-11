import { NextResponse } from "next/server";
import { slotsFor } from "@/lib/slots";
import { filterFree } from "@/lib/server/bookings";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? "";
  const session = searchParams.get("session") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  const all = slotsFor(date, session);
  const free = await filterFree(date, all, session);
  return NextResponse.json({ date, slots: free });
}
