"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { InView } from "@/components/three/InView";
import { SceneBoundary, hasWebGL } from "@/components/three/SceneBoundary";
import { BreathFallback } from "@/components/three/Fallbacks";
import type { BreathState } from "@/components/three/BreathScene";
import { Eyebrow, SplitReveal } from "@/components/ui/SplitReveal";
import { MotifField } from "@/components/ui/Motif";

const BreathScene = dynamic(() => import("@/components/three/BreathScene"), { ssr: false });

const PHASES = [
  { key: "in", label: "Breathe in", hint: "through your nose", secs: 4 },
  { key: "hold", label: "Hold", hint: "soft shoulders", secs: 4 },
  { key: "out", label: "Breathe out", hint: "slowly, through your mouth", secs: 6 },
] as const;
const CYCLE = PHASES.reduce((a, p) => a + p.secs, 0); // 14s
const ROUNDS = 4; // ≈ 1 minute
const TOTAL = CYCLE * ROUNDS;

const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

export function BreathWithTurtle() {
  const breath = useRef<BreathState>({ value: 0 });
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      elapsedRef.current = Math.min(TOTAL, elapsedRef.current + (now - last) / 1000);
      last = now;
      const t = elapsedRef.current % CYCLE;
      if (t < 4) breath.current.value = ease(t / 4);
      else if (t < 8) breath.current.value = 1;
      else breath.current.value = 1 - ease((t - 8) / 6);
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= TOTAL) {
        setRunning(false);
        breath.current.value = 0;
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const done = elapsed >= TOTAL;
  const t = elapsed % CYCLE;
  const phase = t < 4 ? PHASES[0] : t < 8 ? PHASES[1] : PHASES[2];
  const phaseStart = t < 4 ? 0 : t < 8 ? 4 : 8;
  const count = Math.ceil(phase.secs - (t - phaseStart));
  const pct = elapsed / TOTAL;

  const reset = () => {
    elapsedRef.current = 0;
    setElapsed(0);
    breath.current.value = 0;
    setRunning(false);
  };

  return (
    <section data-nav-theme="dark" className="relative overflow-hidden bg-[radial-gradient(90%_70%_at_50%_45%,#2f3f78_0%,#1b2550_55%,#141c3a_100%)] py-28 text-sand sm:py-32">
      <MotifField color="#f5ecdf" opacity={0.03} />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 sm:px-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <Eyebrow light>A one-minute practice</Eyebrow>
          <SplitReveal
            className="type-h2"
            lines={["Breathe with", { text: "the turtle.", className: "italic text-sage" }]}
          />
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-text-inverse-muted">
            Turtles are among the slowest breathers on earth — and some of the longest-lived. Follow the shell for four rounds: in for 4, hold for 4, out for 6.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              onClick={() => (done ? (reset(), setTimeout(() => setRunning(true), 50)) : setRunning((r) => !r))}
              className="flex items-center gap-2 rounded-full bg-sand px-7 py-3.5 font-semibold text-indigo-deep transition-colors hover:bg-white"
            >
              {running ? <Pause size={18} /> : <Play size={18} />}
              {running ? "Pause" : done ? "Again" : elapsed > 0 ? "Resume" : "Begin — 1 minute"}
            </button>
            {elapsed > 0 && (
              <button onClick={reset} className="grid h-12 w-12 place-items-center rounded-full border border-sand/25 hover:border-sand/60" aria-label="Restart">
                <RotateCcw size={18} />
              </button>
            )}
          </div>
          <div className="mt-8 h-1 max-w-sm overflow-hidden rounded-full bg-sand/10">
            <div className="h-full rounded-full bg-gradient-to-r from-sage to-terracotta-soft" style={{ width: `${pct * 100}%` }} />
          </div>
          <p className="mt-2 text-[13px] text-text-inverse-subtle">
            Round {Math.min(ROUNDS, Math.floor(elapsed / CYCLE) + 1)} of {ROUNDS}
          </p>
        </div>

        <div className="relative aspect-square w-full max-w-[640px] justify-self-center">
          <InView className="absolute inset-0">
            {(visible) =>
              hasWebGL() ? (
                <SceneBoundary fallback={<BreathFallback breath={breath} />}>
                  <BreathScene breath={breath} active={visible} />
                </SceneBoundary>
              ) : (
                <BreathFallback breath={breath} />
              )
            }
          </InView>
          <div className="pointer-events-none absolute inset-x-0 bottom-6 text-center" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={running ? phase.key : done ? "done" : "idle"} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5 }}>
                {running ? (
                  <>
                    <p className="font-display text-4xl font-light">
                      {phase.label} <span className="text-terracotta-soft">{count}</span>
                    </p>
                    <p className="mt-1 text-[14px] text-text-inverse-subtle">{phase.hint}</p>
                  </>
                ) : done ? (
                  <p className="font-display text-3xl italic text-sage">Well done. Notice how you feel.</p>
                ) : (
                  <p className="font-display text-2xl italic text-text-inverse-subtle">{elapsed > 0 ? "Paused" : "Press begin when you're ready"}</p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
