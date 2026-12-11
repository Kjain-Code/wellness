import { NextResponse } from "next/server";
import { sendMail, ownerEmail, table } from "@/lib/server/mail";

export async function POST(request: Request) {
  const { email, list } = await request.json();
  if (!/^\S+@\S+\.\S+$/.test(String(email ?? ""))) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  const label = list === "journals" ? "journal waitlist" : list === "resource" ? "free journal pages" : "weekly newsletter";
  // TODO: connect to the client's newsletter tool (e.g. Zoho Campaigns / Mailchimp) when chosen.
  await sendMail({
    to: ownerEmail(),
    subject: `New ${label} signup`,
    html: table({ Email: String(email), List: label }),
  });
  return NextResponse.json({ ok: true });
}
