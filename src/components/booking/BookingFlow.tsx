"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock, Loader2, Lock, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import { feeLabel, getSession, sessions, site, withGst, type SessionId } from "@/lib/site";
import { dayOfWeek, label12, upcomingDates } from "@/lib/slots";
import { Field } from "@/components/ui/Forms";
import { Booti } from "@/components/ui/Motif";
import { BrandMark } from "@/components/ui/BrandMark";

type Step = 0 | 1 | 2 | 3;
const STEPS = ["Session", "Date & time", "Your details", "Confirmed"];
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const fmtDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${DAY[dayOfWeek(d)]}, ${day} ${MONTH[m - 1]} ${y}`;
};

export function BookingFlow() {
  const params = useSearchParams();
  const initial = (getSession(params.get("session") ?? "")?.id ?? null) as SessionId | null;

  const [step, setStep] = useState<Step>(initial ? 1 : 0);
  const [sessionId, setSessionId] = useState<SessionId | null>(initial);
  const [dates, setDates] = useState<string[]>([]);
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", note: "" });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState("");

  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
  }, [step]);

  const session = sessionId ? getSession(sessionId) : undefined;
  const total = session ? withGst(session.fee) : 0;

  useEffect(() => {
    const d = upcomingDates();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read once on mount
    setDates(d);
    setDate((cur) => cur ?? d[0] ?? null);
  }, []);

  useEffect(() => {
    if (!date || !sessionId) return;
    let cancel = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset while new slots load
    setSlots(null);
    setTime(null);
    fetch(`/api/slots?date=${date}&session=${sessionId}`)
      .then((r) => r.json())
      .then((d) => !cancel && setSlots(d.slots ?? []))
      .catch(() => !cancel && setSlots([]));
    return () => {
      cancel = true;
    };
  }, [date, sessionId]);

  const grouped = useMemo(() => {
    const g = { Morning: [] as string[], Afternoon: [] as string[], Evening: [] as string[] };
    (slots ?? []).forEach((t) => {
      const h = Number(t.slice(0, 2));
      (h < 12 ? g.Morning : h < 16 ? g.Afternoon : g.Evening).push(t);
    });
    return g;
  }, [slots]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !date || !time) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/booking/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id, date, time, ...form, mode: "online" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the booking.");
      if (data.confirmed || data.requested) {
        setRequested(Boolean(data.requested));
        setStep(3);
        return;
      }
      const ok = await loadRazorpay();
      if (!ok || !window.Razorpay) throw new Error("Payment window could not load. Please check your connection and try again.");
      const rz = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: site.name,
        description: `${session.name} · ${fmtDate(date)} · ${label12(time)}`,
        order_id: data.orderId,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: "#24315e" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/booking/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) });
          if (v.ok) setStep(3);
          else setError("Payment received but verification failed. Please contact us on WhatsApp — we'll sort it out right away.");
          setBusy(false);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", () => {
        setError("The payment didn't go through. No money was taken — please try again.");
        setBusy(false);
      });
      rz.open();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div ref={top} className="min-w-0">
        {/* stepper */}
        <ol className="mb-10 flex flex-wrap gap-2">
          {STEPS.map((s, i) => (
            <li
              key={s}
              className={clsx(
                "flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-bold transition-colors",
                i === step ? "bg-indigo-deep text-sand" : i < step ? "bg-sage/30 text-sage-deep" : "bg-indigo/5 text-text-subtle",
              )}
            >
              <span className="grid h-5 w-5 place-items-center rounded-full bg-current/10 text-[11px]">{i < step ? <Check size={12} /> : i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            {step === 0 && (
              <div>
                <h2 className="mb-6 font-display text-3xl text-indigo-deep sm:text-4xl">Which session would you like?</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {sessions.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSessionId(s.id);
                        setStep(1);
                      }}
                      className={clsx(
                        "group relative overflow-hidden rounded-3xl border p-6 text-left transition-all hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(20,28,58,0.6)]",
                        sessionId === s.id ? "border-terracotta bg-white" : "border-indigo/10 bg-white/70",
                      )}
                    >
                      <Booti size={70} className="absolute -right-4 -top-4 text-terracotta/10 transition-transform duration-1000 group-hover:rotate-180" />
                      {s.highlight && <span className="mb-3 inline-block rounded-full bg-sage/25 px-3 py-1 type-label text-sage-deep">{s.highlight}</span>}
                      <p className="font-display text-2xl text-indigo-deep">{s.name}</p>
                      <p className="mt-2 text-[14.5px] leading-relaxed text-text-muted">{s.description}</p>
                      <p className="mt-5 flex items-center justify-between text-[14px] font-bold">
                        <span className="flex items-center gap-1.5 text-text-subtle">
                          <Clock size={14} /> {s.minutes} min
                        </span>
                        <span className="text-indigo-deep">{s.fee ? feeLabel(s.fee) : "Free"}</span>
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && session && (
              <div>
                <h2 className="mb-2 font-display text-3xl text-indigo-deep sm:text-4xl">Pick a day and time</h2>
                <p className="mb-6 text-[15px] text-text-muted">All times are in India Standard Time (IST). Mon–Wed 11 AM–7 PM · Fri–Sun 9 AM–5 PM · closed Thursdays.</p>
                <div className="-mx-6 mb-8 flex snap-x gap-3 overflow-x-auto px-6 pb-3 sm:mx-0 sm:px-0" data-lenis-prevent>
                  {dates.map((d) => {
                    const [, m, day] = d.split("-").map(Number);
                    const on = d === date;
                    return (
                      <button
                        key={d}
                        onClick={() => setDate(d)}
                        aria-pressed={on}
                        className={clsx(
                          "flex w-[76px] shrink-0 snap-start flex-col items-center rounded-2xl border py-3 transition-colors",
                          on ? "border-indigo-deep bg-indigo-deep text-sand" : "border-indigo/10 bg-white/70 text-indigo-deep hover:border-indigo/40",
                        )}
                      >
                        <span className="text-[12px] font-bold uppercase tracking-wide opacity-70">{DAY[dayOfWeek(d)]}</span>
                        <span className="font-display text-3xl leading-tight">{day}</span>
                        <span className="text-[12px] opacity-70">{MONTH[m - 1]}</span>
                      </button>
                    );
                  })}
                </div>

                {slots === null ? (
                  <p className="flex items-center gap-2 text-text-subtle">
                    <Loader2 className="animate-spin" size={18} /> Finding open slots…
                  </p>
                ) : slots.length === 0 ? (
                  <p className="rounded-2xl bg-beige p-5 text-text-muted">No open slots on this day — please pick another date.</p>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(grouped).map(([label, list]) =>
                      list.length ? (
                        <div key={label}>
                          <p className="type-eyebrow mb-3 text-terracotta-deep">{label}</p>
                          <div className="flex flex-wrap gap-2.5">
                            {list.map((t) => (
                              <button
                                key={t}
                                onClick={() => setTime(t)}
                                aria-pressed={time === t}
                                className={clsx(
                                  "rounded-full border px-5 py-2.5 text-[14.5px] font-semibold transition-colors",
                                  time === t ? "border-terracotta-cta bg-terracotta-cta text-sand" : "border-indigo/15 bg-white/70 text-indigo-deep hover:border-terracotta",
                                )}
                              >
                                {label12(t)}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null,
                    )}
                  </div>
                )}

                <div className="mt-10 flex items-center justify-between">
                  <button onClick={() => setStep(0)} className="flex items-center gap-2 font-semibold text-text-muted hover:text-indigo-deep">
                    <ArrowLeft size={17} /> Change session
                  </button>
                  <button
                    disabled={!time}
                    onClick={() => setStep(2)}
                    className="btn btn-dark disabled:hover:bg-indigo-deep"
                  >
                    Continue <ArrowRight size={17} />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && session && (
              <form onSubmit={submit}>
                <h2 className="mb-6 font-display text-3xl text-indigo-deep sm:text-4xl">A little about you</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" name="name" required value={form.name} onChange={set("name")} />
                  <Field label="Phone / WhatsApp" name="phone" type="tel" required value={form.phone} onChange={set("phone")} />
                  <div className="sm:col-span-2">
                    <Field label="Email (for your confirmation)" name="email" type="email" required value={form.email} onChange={set("email")} />
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Anything you'd like us to know? (optional)" name="note" textarea value={form.note} onChange={set("note")} />
                  </div>
                </div>
                {session.id === "counseling-student" && (
                  <p className="mt-4 rounded-2xl bg-beige p-4 text-[14px] text-text-muted">Student rate: please keep a valid student ID ready — we&apos;ll ask to see it at the start of your session.</p>
                )}
                <label className="mt-6 flex items-start gap-3 text-[14.5px] text-text-muted">
                  <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c4623a]" />
                  <span>
                    I agree to the{" "}
                    <Link href="/terms" className="font-semibold text-indigo-deep underline" target="_blank">Terms</Link>,{" "}
                    <Link href="/privacy-policy" className="font-semibold text-indigo-deep underline" target="_blank">Privacy Policy</Link> and{" "}
                    <Link href="/refund-policy" className="font-semibold text-indigo-deep underline" target="_blank">Refund & Cancellation Policy</Link>. I understand this service is not for emergencies.
                  </span>
                </label>
                {error && <p className="mt-5 rounded-2xl bg-terracotta/10 p-4 text-[14.5px] font-semibold text-terracotta-deep" role="alert">{error}</p>}
                <div className="mt-8 flex items-center justify-between">
                  <button type="button" onClick={() => setStep(1)} className="flex items-center gap-2 font-semibold text-text-muted hover:text-indigo-deep">
                    <ArrowLeft size={17} /> Back
                  </button>
                  <button type="submit" disabled={busy} className="btn btn-primary">
                    {busy ? <Loader2 className="animate-spin" size={18} /> : session.fee && site.paymentsLive ? <Lock size={16} /> : <Check size={17} />}
                    {!session.fee ? "Confirm free call" : site.paymentsLive ? `Pay ₹${total.toLocaleString("en-IN")} securely` : "Request this session"}
                  </button>
                </div>
              </form>
            )}

            {step === 3 && session && date && time && (
              <div className="relative overflow-hidden rounded-[32px] bg-sage-deep p-10 text-sand sm:p-14">
                <Booti size={240} className="animate-spin-slow absolute -right-20 -top-20 text-sand/10" />
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }} className="grid h-16 w-16 place-items-center rounded-full bg-sand text-sage-deep">
                  <Check size={30} />
                </motion.div>
                <h2 className="mt-8 font-display text-4xl sm:text-5xl">
                  {requested ? <>Request received, {form.name.split(" ")[0]}.</> : <>You&apos;re booked, {form.name.split(" ")[0]}.</>}
                </h2>
                {requested ? (
                  <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-sand/80">
                    We&apos;re holding <b>{fmtDate(date)}</b> at <b>{label12(time)} IST</b> for your {session.name.toLowerCase()}. We&apos;ll confirm it and share the payment details on
                    WhatsApp or email within 24 hours, and send your {site.booking.videoPlatform} link before the session.
                  </p>
                ) : (
                  <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-sand/80">
                    Your {session.name.toLowerCase()} is on <b>{fmtDate(date)}</b> at <b>{label12(time)} IST</b>. A confirmation is on its way to {form.email}, and we&apos;ll send
                    your {site.booking.videoPlatform} link before your session.
                  </p>
                )}
                <p className="mt-6 font-display text-xl italic text-beige">Slow and steady. You&apos;ve already taken the hardest step.</p>
                <Link href="/" className="btn btn-light mt-8 !text-sage-deep">
                  Back to home <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* summary */}
      <aside className="h-fit rounded-[28px] border border-indigo/10 bg-white/80 p-7 lg:sticky lg:top-32">
        <div className="flex items-center gap-3">
          <BrandMark size={40} />
          <p className="font-display text-xl text-indigo-deep">Your booking</p>
        </div>
        <dl className="mt-6 space-y-4 text-[14.5px]">
          <div className="flex justify-between gap-4">
            <dt className="text-text-subtle">Session</dt>
            <dd className="text-right font-semibold text-indigo-deep">{session ? `${session.name}` : "—"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-text-subtle">
              <CalendarDays size={14} /> When
            </dt>
            <dd className="text-right font-semibold text-indigo-deep">{date && time ? `${fmtDate(date)}, ${label12(time)}` : "—"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-text-subtle">Duration</dt>
            <dd className="font-semibold text-indigo-deep">{session ? `${session.minutes} min · ${site.booking.videoPlatform}` : "—"}</dd>
          </div>
        </dl>
        {session && session.fee > 0 && (
          <dl className="mt-6 space-y-2 border-t border-dashed border-indigo/15 pt-5 text-[14.5px]">
            <div className="flex justify-between">
              <dt className="text-text-subtle">Session fee</dt>
              <dd>₹{session.fee.toLocaleString("en-IN")}</dd>
            </div>
            {site.gstEnabled && (
              <div className="flex justify-between">
                <dt className="text-text-subtle">GST (18%)</dt>
                <dd>₹{(total - session.fee).toLocaleString("en-IN")}</dd>
              </div>
            )}
            <div className="flex justify-between pt-2 text-lg font-bold text-indigo-deep">
              <dt>Total</dt>
              <dd>₹{total.toLocaleString("en-IN")}</dd>
            </div>
          </dl>
        )}
        {session && session.fee === 0 && <p className="mt-6 border-t border-dashed border-indigo/15 pt-5 font-display text-2xl text-sage-deep">Free · no payment</p>}
        <p className="mt-6 flex items-start gap-2 text-[13px] leading-relaxed text-text-subtle">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-sage-deep" />
          {site.paymentsLive
            ? "Payments are processed securely by Razorpay (UPI, cards, net banking). We never see your card details."
            : "Online payment opens soon. For paid sessions, we hold your slot and share the payment details personally when we confirm."}
        </p>
      </aside>
    </div>
  );
}
