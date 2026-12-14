"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MousePointerClick } from "lucide-react";
import clsx from "clsx";
import { journals } from "@/lib/site";
import { InView } from "@/components/three/InView";
import { SceneBoundary, hasWebGL } from "@/components/three/SceneBoundary";
import { JournalsFallback } from "@/components/three/Fallbacks";
import { Eyebrow, SplitReveal } from "@/components/ui/SplitReveal";
import { NewsletterForm } from "@/components/ui/Forms";

const JournalsScene = dynamic(() => import("@/components/three/JournalsScene"), { ssr: false });

/** Interactive 3D shelf of the three journals + launch waitlist. */
export function JournalsShowcase({ heading = true }: { heading?: boolean }) {
  const [sel, setSel] = useState(1);
  const j = journals[sel];

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f5ecdf_0%,#eadcc6_100%)] py-28 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        {heading && (
          <div className="mb-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow>Handbound · hand-block printed · launching soon</Eyebrow>
              <SplitReveal
                className="type-h2 text-indigo-deep"
                lines={["The journal", { text: "collection.", className: "italic text-terracotta" }]}
              />
            </div>
            <p className="max-w-sm text-[16px] leading-relaxed text-text-muted">
              Prompts in English, Hindi and Hinglish, written by a counselling psychologist and rooted in the Bhagavad Gita and the rhythm of dincharya.
            </p>
          </div>
        )}

        <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="relative h-[420px] sm:h-[520px]">
            <InView className="absolute inset-0">
              {(visible) => {
                const fallback = <JournalsFallback selected={sel} onSelect={setSel} />;
                return hasWebGL() ? (
                  <SceneBoundary fallback={fallback}>
                    <JournalsScene active={visible} selected={sel} onSelect={setSel} />
                  </SceneBoundary>
                ) : (
                  fallback
                );
              }}
            </InView>
            <p className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-text-subtle">
              <MousePointerClick size={14} /> tap a journal
            </p>
          </div>

          <div>
            <div className="mb-6 flex gap-2">
              {journals.map((x, i) => (
                <button
                  key={x.id}
                  onClick={() => setSel(i)}
                  aria-pressed={sel === i}
                  className={clsx(
                    "rounded-full border px-4 py-2 text-[13px] font-bold transition-colors",
                    sel === i ? "border-indigo-deep bg-indigo-deep text-sand" : "border-indigo/20 text-indigo-deep hover:border-indigo/50",
                  )}
                >
                  {x.when}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={j.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.45 }}>
                <p className="type-eyebrow text-terracotta-deep">{j.finish}</p>
                <h3 className="mt-2 font-display text-4xl text-indigo-deep">{j.name}</h3>
                <p className="mt-4 text-[16.5px] leading-relaxed text-text-muted">{j.text}</p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-8 rounded-3xl bg-white/70 p-6">
              <p className="mb-3 font-semibold text-indigo-deep">Be the first to know when they launch.</p>
              <NewsletterForm list="journals" cta="Notify me" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
