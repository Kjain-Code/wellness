"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { wisdom } from "@/lib/site";
import { Booti, MotifBorder } from "@/components/ui/Motif";

/** "Thought for today" — picks a line by day of year, with manual browsing. */
export function Wisdom() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const start = new Date(new Date().getFullYear(), 0, 0).getTime();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read once on mount
    setI(Math.floor((Date.now() - start) / 86400000) % wisdom.length);
  }, []);
  const w = wisdom[i];
  const go = (d: number) => setI((v) => (v + d + wisdom.length) % wisdom.length);

  return (
    <section data-nav-theme="dark" className="relative overflow-hidden bg-terracotta-cta py-28 text-sand sm:py-36">
      <MotifBorder className="absolute left-0 top-0 text-text-inverse-subtle" />
      <Booti size={420} className="animate-spin-slow absolute -left-40 -top-40 text-sand/[0.07]" />
      <Booti size={300} className="animate-spin-slow absolute -bottom-24 -right-24 text-sand/[0.07]" />
      <div className="relative mx-auto max-w-5xl px-6 text-center sm:px-10">
        <p className="mb-10 type-eyebrow text-sand">Thought for today · Indian wisdom</p>
        <div className="min-h-[220px] sm:min-h-[200px]">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, filter: "blur(8px)", y: 20 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, filter: "blur(8px)", y: -20 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <blockquote className="text-balance font-display text-[clamp(1.8rem,4.2vw,3.4rem)] font-light italic leading-[1.2]">“{w.line}”</blockquote>
              <figcaption className="mt-8 text-[14px] font-semibold uppercase tracking-[0.18em] text-sand">{w.source}</figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className="mt-10 flex items-center justify-center gap-4">
          <button onClick={() => go(-1)} aria-label="Previous thought" className="grid h-12 w-12 place-items-center rounded-full border border-sand/35 transition-colors hover:bg-sand hover:text-terracotta">
            <ArrowLeft size={18} />
          </button>
          <span className="text-[13px] font-semibold tabular-nums text-sand">
            {i + 1} / {wisdom.length}
          </span>
          <button onClick={() => go(1)} aria-label="Next thought" className="grid h-12 w-12 place-items-center rounded-full border border-sand/35 transition-colors hover:bg-sand hover:text-terracotta">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
