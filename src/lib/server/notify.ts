import "server-only";
import { getSession, site } from "@/lib/site";
import { label12 } from "@/lib/slots";
import { sendMail, ownerEmail, table } from "@/lib/server/mail";

export async function notify(b: { sessionId: string; date: string; time: string; name: string; email: string; phone: string; note?: string; amount: number }, subject: string, kind: "confirmed" | "requested" = "confirmed") {
  const session = getSession(b.sessionId)!;
  const details = {
    Session: `${session.name} (${session.minutes} min)`,
    Date: b.date,
    Time: `${label12(b.time)} IST`,
    Mode: `Online · ${site.booking.videoPlatform}`,
    Name: b.name,
    Email: b.email,
    Phone: b.phone,
    Note: b.note,
    [kind === "requested" ? "Fee" : "Paid"]: b.amount ? `₹${(b.amount / 100).toLocaleString("en-IN")}` : "Free",
  };
  await Promise.allSettled([
    sendMail({ to: ownerEmail(), subject: `${subject}: ${b.name}`, html: table(details), replyTo: b.email }),
    sendMail({
      to: b.email,
      subject: kind === "requested" ? `We've received your ${session.name} request` : `Your ${session.name} is confirmed`,
      html: `<p style="font-family:Arial,sans-serif">Hi ${b.name.split(" ")[0]},</p><p style="font-family:Arial,sans-serif">${
        kind === "requested"
          ? `Thank you — we've received your request and are holding this time for you. We'll confirm your session and share the payment details on WhatsApp or email within 24 hours. Your ${site.booking.videoPlatform} link will be sent before the session.`
          : `Your booking is confirmed. We'll send your ${site.booking.videoPlatform} link before your session.`
      }</p>${table(details)}<p style="font-family:Arial,sans-serif">— ${site.name}</p>`,
    }),
  ]);
}
