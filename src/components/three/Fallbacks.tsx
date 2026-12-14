"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { journals } from "@/lib/site";
import { Booti } from "@/components/ui/Motif";
import { BrandMark } from "@/components/ui/BrandMark";
import type { BreathState } from "./BreathScene";

/** 2D journal shelf, shown when the device can't run WebGL. Same interaction as the 3D shelf. */
export function JournalsFallback({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  return (
    <div className="flex h-full items-center justify-center gap-3 sm:gap-6">
      {journals.map((j, i) => {
        const on = selected === i;
        return (
          <motion.button
            key={j.id}
            type="button"
            onClick={() => onSelect(i)}
            aria-pressed={on}
            aria-label={j.name}
            animate={{ y: on ? -18 : 0, rotate: on ? 0 : i === 0 ? -5 : i === 2 ? 5 : 0, scale: on ? 1.04 : 1 }}
            whileHover={{ y: on ? -18 : -8 }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            className="relative aspect-[7/10] w-[28%] max-w-[190px] overflow-hidden rounded-r-md rounded-l-sm text-left shadow-[0_30px_50px_-28px_rgba(20,28,58,0.7)]"
            style={{ background: j.color, color: j.accent }}
          >
            <span aria-hidden className="absolute inset-y-0 left-0 w-[7%] bg-black/20" />
            <span aria-hidden className="absolute inset-0 grid grid-cols-3 place-items-center gap-2 p-3 opacity-25">
              {Array.from({ length: 9 }).map((_, k) => (
                <Booti key={k} size={22} />
              ))}
            </span>
            <span className="absolute inset-x-[12%] top-1/2 -translate-y-1/2 rounded-sm bg-[#fbf6ef] px-2 py-3 text-center text-indigo-deep shadow-sm">
              <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-terracotta-deep">dincharyaa.</span>
              <span className="mt-1 block font-display text-[15px] italic leading-tight sm:text-lg">{j.name.replace("The ", "").replace(" Journal", "")}</span>
              <span className="mt-1 block text-[8px] font-bold uppercase tracking-[0.14em] text-text-subtle">{j.when}</span>
            </span>
            <span aria-hidden className={clsx("absolute inset-0 rounded-[inherit] ring-2 transition-opacity", on ? "opacity-100 ring-terracotta" : "opacity-0")} />
          </motion.button>
        );
      })}
    </div>
  );
}

/** 2D breathing turtle, shown when the device can't run WebGL. Follows the same breath value as the 3D scene. */
export function BreathFallback({ breath }: { breath: React.RefObject<BreathState> }) {
  const turtle = useRef<HTMLDivElement>(null);
  const ring1 = useRef<HTMLDivElement>(null);
  const ring2 = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const v = breath.current?.value ?? 0;
      if (turtle.current) turtle.current.style.transform = `scale(${0.9 + v * 0.22})`;
      if (ring1.current) {
        ring1.current.style.transform = `scale(${0.75 + v * 0.35})`;
        ring1.current.style.opacity = String(0.35 + v * 0.45);
      }
      if (ring2.current) {
        ring2.current.style.transform = `scale(${0.85 + v * 0.45})`;
        ring2.current.style.opacity = String(0.15 + v * 0.25);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [breath]);
  return (
    <div className="relative grid h-full place-items-center">
      <div ref={ring2} className="absolute aspect-square w-[78%] rounded-full border border-sage/60" />
      <div ref={ring1} className="absolute aspect-square w-[58%] rounded-full border-2 border-terracotta-soft/80" />
      <div ref={turtle} className="relative">
        <BrandMark size={190} />
      </div>
    </div>
  );
}
