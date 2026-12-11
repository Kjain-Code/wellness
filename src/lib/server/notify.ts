import "server-only";
import { getSession, site } from "@/lib/site";
import { label12 } from "@/lib/slots";
import { sendMail, ownerEmail, table } from "@/lib/server/mail";

export async function notify(b: { sessionId: string; date: string; time: string; name: string; email: string; phone: string; note?: string; amount: number }, subject: string) {
  const session = getSession(b.sessionId)!;
  const details = {
    Session: `${session.name} (${session.minutes} min)`,
    Date: b.date,
    Time: `${label12(b.time)} IST`,
    Mode: "Online",
    Name: b.name,
    Email: b.email,
    Phone: b.phone,
    Note: b.note,
    Paid: b.amount ? `₹${b.amount / 100} (incl. GST)` : "Free",
  };
  await Promise.allSettled([
    sendMail({ to: ownerEmail(), subject: `${subject}: ${b.name}`, html: table(details), replyTo: b.email }),
    sendMail({
      to: b.email,
      subject: `Your ${session.name} is confirmed`,
      html: `<p style="font-family:Arial,sans-serif">Hi ${b.name.split(" ")[0]},</p><p style="font-family:Arial,sans-serif">Your booking is confirmed. We'll share the meeting link before your session.</p>${table(details)}<p style="font-family:Arial,sans-serif">— ${site.name}</p>`,
    }),
  ]);
}
