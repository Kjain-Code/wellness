import "server-only";
import { MongoClient, type Collection } from "mongodb";
import { getSession, site } from "@/lib/site";

export type Booking = {
  _id?: string;
  sessionId: string;
  date: string; // YYYY-MM-DD (IST)
  time: string; // HH:mm (IST)
  minutes: number;
  name: string;
  email: string;
  phone: string;
  mode: "online" | "in-person";
  note?: string;
  amount: number; // paise, incl. GST
  status: "pending" | "confirmed" | "requested"; // requested = paid session taken before online payment is live
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
};

/**
 * Bookings are stored in MongoDB (free MongoDB Atlas works) when
 * MONGODB_URI is set. Without it, an in-memory store is used — fine
 * for local testing, but it resets on every restart.
 */
let client: MongoClient | null = null;
const memory: Booking[] = [];

async function collection(): Promise<Collection<Booking> | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!client) client = new MongoClient(uri);
  await client.connect();
  return client.db(process.env.MONGODB_DB || "dincharyaa").collection<Booking>("bookings");
}

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** Confirmed and requested bookings, plus pending ones younger than 15 minutes (slot hold during payment). */
async function activeOn(date: string): Promise<Booking[]> {
  const holdSince = new Date(Date.now() - 15 * 60 * 1000);
  const col = await collection();
  if (col) {
    return col
      .find({
        date,
        $or: [{ status: { $in: ["confirmed", "requested"] } }, { status: "pending", createdAt: { $gte: holdSince } }],
      })
      .toArray() as Promise<Booking[]>;
  }
  return memory.filter(
    (b) => b.date === date && (b.status !== "pending" || b.createdAt >= holdSince),
  );
}

const isPaid = (sessionId: string) => (getSession(sessionId)?.fee ?? 0) > 0;

function slotOpen(taken: Booking[], time: string, sessionId: string) {
  const s = getSession(sessionId);
  if (!s) return false;
  // Daily cap on paid sessions per counsellor (free calls don't count).
  if (s.fee > 0 && taken.filter((b) => isPaid(b.sessionId)).length >= site.booking.maxSessionsPerDay) return false;
  const start = toMin(time);
  const end = start + s.minutes + 10; // 10 min buffer between sessions
  return !taken.some((b) => {
    const bs = toMin(b.time);
    const be = bs + b.minutes + 10;
    return start < be && bs < end;
  });
}

export async function isFree(date: string, time: string, sessionId: string) {
  return slotOpen(await activeOn(date), time, sessionId);
}

export async function filterFree(date: string, times: string[], sessionId: string) {
  const taken = await activeOn(date);
  return times.filter((t) => slotOpen(taken, t, sessionId));
}

export async function createBooking(b: Omit<Booking, "_id" | "createdAt">) {
  const doc: Booking = { ...b, createdAt: new Date() };
  const col = await collection();
  if (col) {
    const res = await col.insertOne(doc as never);
    return String(res.insertedId);
  }
  const id = `mem_${memory.length + 1}`;
  memory.push({ ...doc, _id: id });
  return id;
}

export async function confirmByOrder(orderId: string, paymentId: string) {
  const col = await collection();
  if (col) {
    const res = await col.findOneAndUpdate(
      { razorpayOrderId: orderId },
      { $set: { status: "confirmed", razorpayPaymentId: paymentId } },
      { returnDocument: "after" },
    );
    return res as Booking | null;
  }
  const b = memory.find((x) => x.razorpayOrderId === orderId);
  if (b) {
    b.status = "confirmed";
    b.razorpayPaymentId = paymentId;
  }
  return b ?? null;
}
