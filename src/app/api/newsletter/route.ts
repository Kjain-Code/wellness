import { NextResponse } from "next/server";
import { sendMail, ownerEmail, table } from "@/lib/server/mail";
import { site } from "@/lib/site";

const RESOURCE_PATH = "/resources/7-days-of-dincharyaa.pdf";

export async function POST(request: Request) {
  const { email, list } = await request.json();
  if (!/^\S+@\S+\.\S+$/.test(String(email ?? ""))) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  const label = list === "journals" ? "journal waitlist" : list === "resource" ? "free journal pages" : "weekly newsletter";
  // TODO: connect to the client's newsletter tool (e.g. Zoho Campaigns / Mailchimp) when chosen.
  const tasks = [
    sendMail({
      to: ownerEmail(),
      subject: `New ${label} signup`,
      html: table({ Email: String(email), List: label }),
    }),
  ];
  if (list === "resource") {
    const link = `${site.url}${RESOURCE_PATH}`;
    tasks.push(
      sendMail({
        to: String(email),
        subject: "Your free journal: 7 Days of Dincharyaa",
        html: `<div style="font-family:Georgia,serif;color:#1f2f63;max-width:520px;line-height:1.6">
<p>Namaste,</p>
<p>Thank you for joining us. Here is your free evening journal — <b>7 Days of Dincharyaa</b>: seven quiet evenings of inner weather, reflection and a Sanskrit word to carry into tomorrow.</p>
<p><a href="${link}" style="display:inline-block;background:#b0532d;color:#fbf6ef;padding:12px 22px;border-radius:999px;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">Download the journal (PDF)</a></p>
<p>Print it on A5 (or A4, two pages per sheet) and keep it by your bed. Ten minutes each evening is enough.</p>
<p>If the week brings up more than a page can hold, you can book a free 15-minute introductory call with us anytime.</p>
<p>— ${site.name} · meet yourself daily</p>
</div>`,
      }),
    );
  }
  await Promise.allSettled(tasks);
  return NextResponse.json({ ok: true, ...(list === "resource" ? { download: RESOURCE_PATH } : {}) });
}
