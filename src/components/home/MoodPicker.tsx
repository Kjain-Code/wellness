"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CloudRain, Flame, Moon, Sparkles, Waves, Users } from "lucide-react";
import clsx from "clsx";
import { Eyebrow, SplitReveal } from "@/components/ui/SplitReveal";
import { MotifField } from "@/components/ui/Motif";

const moods = [
  {
    id: "stressed",
    label: "Stressed",
    icon: Flame,
    tone: "#ad5230",
    feel: "When everything feels urgent, the body forgets it is safe.",
    try: "Drop your shoulders. Breathe out for twice as long as you breathe in — three times.",
    next: { text: "A counselling session helps untangle what's piling up.", href: "/book?session=counseling", cta: "Book counselling" },
  },
  {
    id: "anxious",
    label: "Anxious",
    icon: Waves,
    tone: "#3d4f8a",
    feel: "Anxiety is a mind trying very hard to protect you — just a little too loudly.",
    try: "Name five things you can see, four you can touch, three you can hear.",
    next: { text: "Therapy gives you tools for anxious patterns that keep returning.", href: "/book?session=therapy", cta: "Explore therapy" },
  },
  {
    id: "low",
    label: "Low",
    icon: CloudRain,
    tone: "#4a6345",
    feel: "Low days are heavy. You don't have to lift all of it today.",
    try: "Write down one small thing you did today. Even getting here counts.",
    next: { text: "If low has lasted more than two weeks, let's talk.", href: "/book?session=free-call", cta: "Free 15-min call" },
  },
  {
    id: "lonely",
    label: "Lonely",
    icon: Users,
    tone: "#a64f2c",
    feel: "Loneliness isn't about how many people are around — it's about feeling unseen.",
    try: "Send one message to someone you miss. No reason needed.",
    next: { text: "Sessions for every age — including companionship for older adults.", href: "/services", cta: "See who we help" },
  },
  {
    id: "tired",
    label: "Burnt out",
    icon: Moon,
    tone: "#24315e",
    feel: "Burnout is what happens when rest keeps getting postponed.",
    try: "Plan one reflection day this week — planned and unapologetic.",
    next: { text: "An evening wind-down journal closes the day on purpose.", href: "/journals", cta: "See the journals" },
  },
  {
    id: "curious",
    label: "Curious",
    icon: Sparkles,
    tone: "#4f6b5a",
    feel: "You don't need a crisis to care for your mind. Curiosity is a great start.",
    try: "Ask yourself: what took most of my energy this week?",
    next: { text: "Read notes on mental fitness and Indian wisdom.", href: "/awareness", cta: "Start reading" },
  },
];

const AUTO_MS = 5000;

export function MoodPicker() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(moods[0].id);
  const [auto, setAuto] = useState(true); // cycles until the visitor picks a feeling
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const mood = moods.find((m) => m.id === active) ?? moods[0];
  const playing = auto && inView && !paused;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- respect reduced motion: no auto-cycling
      setAuto(false);
      return;
    }
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      const i = moods.findIndex((m) => m.id === active);
      setActive(moods[(i + 1) % moods.length].id);
    }, AUTO_MS);
    return () => window.clearTimeout(id);
  }, [playing, active]);

  const pick = (id: string) => {
    setAuto(false);
    setActive(id);
  };

  return (
    <section ref={root} className="relative overflow-hidden bg-sand py-28 sm:py-36">
      <MotifField className="text-indigo" opacity={0.05} />
      <div className="relative mx-auto max-w-7xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <Eyebrow>A gentle check-in</Eyebrow>
            <SplitReveal
              className="type-h2 text-indigo-deep"
              lines={["How are you", { text: "feeling today?", className: "italic text-terracotta" }]}
            />
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-text-muted">Tap whatever is closest. There are no wrong answers — just a small step to try right now.</p>
          </div>
          <p className="flex items-center gap-2 text-[13px] font-semibold text-text-subtle" aria-hidden>
            <span className={clsx("h-2 w-2 rounded-full", auto ? "animate-pulse bg-terracotta" : "bg-sage-deep")} />
            {auto ? "Showing each feeling — tap one to choose" : "Your choice"}
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-3" role="group" aria-label="Choose a feeling">
          {moods.map((m) => {
            const Icon = m.icon;
            const on = active === m.id;
            return (
              <motion.button
                key={m.id}
                onClick={() => pick(m.id)}
                aria-pressed={on}
                aria-controls="mood-response"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.96 }}
                className={clsx(
                  "relative flex items-center gap-2.5 overflow-hidden rounded-full border px-6 py-3.5 text-[16px] font-semibold transition-colors duration-300",
                  on ? "border-transparent text-sand" : "border-indigo/15 bg-white/70 text-indigo-deep hover:border-indigo/40",
                )}
              >
                {on && <motion.span layoutId="mood-bg" className="absolute inset-0 rounded-full" style={{ background: m.tone }} transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
                {on && playing && (
                  <motion.span
                    key={`${m.id}-progress`}
                    aria-hidden
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTO_MS / 1000, ease: "linear" }}
                    className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-sand/70"
                  />
                )}
                <Icon size={18} className="relative" />
                <span className="relative">{m.label}</span>
              </motion.button>
            );
          })}
        </div>

        <div
          id="mood-response"
          aria-live="polite"
          className="mt-10 md:min-h-[300px]"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={mood.id}
              initial={{ opacity: 0, y: 30, clipPath: "inset(0 0 100% 0 round 32px)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0 round 32px)" }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-px overflow-hidden rounded-[32px] bg-indigo/10 md:grid-cols-3"
            >
              <div className="bg-white/90 p-8 sm:p-10">
                <p className="type-eyebrow" style={{ color: mood.tone }}>
                  We hear you
                </p>
                <p className="mt-4 font-display text-2xl leading-snug text-indigo-deep">{mood.feel}</p>
              </div>
              <div className="bg-white/90 p-8 sm:p-10">
                <p className="type-eyebrow text-sage-deep">Try this, right now</p>
                <p className="mt-4 text-[17px] leading-relaxed text-ink/80">{mood.try}</p>
              </div>
              <div className="flex flex-col justify-between p-8 text-sand sm:p-10" style={{ background: mood.tone }}>
                <div>
                  <p className="type-eyebrow text-sand">A next step</p>
                  <p className="mt-4 text-[17px] leading-relaxed">{mood.next.text}</p>
                </div>
                <Link href={mood.next.href} className="mt-8 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
                  {mood.next.cta} <ArrowRight size={17} />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
