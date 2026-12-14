import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSession, withGst, site } from "@/lib/site";
import { slotsFor } from "@/lib/slots";
import { createBooking, isFree } from "@/lib/server/bookings";
import { notify } from "@/lib/server/notify";

type Body = {
  sessionId: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  mode?: "online" | "in-person";
  note?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const session = getSession(body.sessionId);

  if (!session) return NextResponse.json({ error: "Please choose a session." }, { status: 400 });
  if (!body.name?.trim() || !/^\S+@\S+\.\S+$/.test(body.email ?? "") || !/^[0-9+\s-]{10,15}$/.test(body.phone ?? "")) {
    return NextResponse.json({ error: "Please enter a valid name, email and phone number." }, { status: 400 });
  }
  if (!slotsFor(body.date, session.id).includes(body.time) || !(await isFree(body.date, body.time, session.id))) {
    return NextResponse.json({ error: "Sorry, that slot was just taken. Please pick another time." }, { status: 409 });
  }

  const amount = withGst(session.fee) * 100; // paise
  const base = {
    sessionId: session.id,
    date: body.date,
    time: body.time,
    minutes: session.minutes,
    name: body.name.trim(),
    email: body.email.trim(),
    phone: body.phone.trim(),
    mode: (site.offlineComingSoon ? "online" : body.mode ?? "online") as "online" | "in-person",
    note: body.note?.slice(0, 1000),
    amount,
  };

  // Free consultation: confirm straight away, no payment.
  if (session.fee === 0) {
    await createBooking({ ...base, status: "confirmed" });
    await notify(base, "Free consultation booked");
    return NextResponse.json({ confirmed: true });
  }

  // Online payment not live yet: hold the slot as a request and confirm personally.
  if (!site.paymentsLive) {
    await createBooking({ ...base, status: "requested" });
    await notify(base, "New session request", "requested");
    return NextResponse.json({ requested: true });
  }

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return NextResponse.json(
      { error: "Online payment is being set up. Please book a free call or contact us on WhatsApp." },
      { status: 503 },
    );
  }

  const razorpay = new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
  const order = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt: `bk_${Date.now()}`,
    notes: { session: session.name, date: body.date, time: body.time, name: base.name },
  });

  await createBooking({ ...base, status: "pending", razorpayOrderId: order.id });

  return NextResponse.json({
    orderId: order.id,
    amount,
    keyId: RAZORPAY_KEY_ID,
    sessionName: session.name,
  });
}
