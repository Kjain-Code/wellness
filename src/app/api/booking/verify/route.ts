import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { confirmByOrder } from "@/lib/server/bookings";
import { notify } from "@/lib/server/notify";

export async function POST(request: Request) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const ok =
    expected.length === razorpay_signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));
  if (!ok) return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });

  const booking = await confirmByOrder(razorpay_order_id, razorpay_payment_id);
  if (booking) await notify(booking, "New paid booking");
  return NextResponse.json({ confirmed: true });
}
