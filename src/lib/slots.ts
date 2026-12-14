import { schedule, getSession, site } from "./site";

/** Returns YYYY-MM-DD for a date as seen in India. */
export function istDateString(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
}

/** Current time in IST as minutes since midnight. */
function istNowMinutes() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export function dayOfWeek(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

const fmt = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

export function label12(time: string) {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${suffix}`;
}

/**
 * All slot start times (HH:mm) for a session type on a date.
 * Paid sessions start on the hour; free calls every 30 minutes.
 */
export function slotsFor(date: string, sessionId: string): string[] {
  const session = getSession(sessionId);
  const window = schedule[dayOfWeek(date)];
  if (!session || !window) return [];

  const step = session.id === "free-call" ? 30 : 60;
  const startMin = window.start * 60;
  const endMin = window.end * 60;
  const today = istDateString();
  if (date < today) return [];
  const last = istDateString(new Date(Date.now() + (site.booking.daysAhead - 1) * 86400000));
  if (date > last) return []; // beyond the booking window
  const nowCutoff = date === today ? istNowMinutes() + site.booking.minNoticeHours * 60 : -1; // minimum notice

  const out: string[] = [];
  for (let t = startMin; t + session.minutes <= endMin; t += step) {
    if (t > nowCutoff) out.push(fmt(t));
  }
  return out;
}

/** Bookable dates from today up to `daysAhead` calendar days ahead (skips closed days). */
export function upcomingDates(daysAhead: number = site.booking.daysAhead) {
  const out: string[] = [];
  const base = new Date();
  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    const s = istDateString(d);
    if (schedule[dayOfWeek(s)]) out.push(s);
  }
  return out;
}
