import { NextResponse } from "next/server";
import { sendMail, ownerEmail, table } from "@/lib/server/mail";

export async function POST(request: Request) {
  const b = await request.json();
  const name = String(b.name ?? "").trim();
  const email = String(b.email ?? "").trim();
  const message = String(b.message ?? "").trim().slice(0, 3000);
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) {
    return NextResponse.json({ error: "Please fill your name, a valid email and a message." }, { status: 400 });
  }
  await sendMail({
    to: ownerEmail(),
    replyTo: email,
    subject: `New ${b.type === "corporate" ? "corporate" : "website"} enquiry: ${name}`,
    html: table({
      Type: b.type === "corporate" ? "Corporate / gifting" : "General",
      Name: name,
      Email: email,
      Phone: String(b.phone ?? ""),
      Company: String(b.company ?? ""),
      "Team size / quantity": String(b.quantity ?? ""),
      Message: message,
    }),
  });
  return NextResponse.json({ ok: true });
}
