"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Clock, Globe } from "lucide-react";
import clsx from "clsx";
import { sessions, site, withGst, type Session } from "@/lib/site";
import { Booti } from "@/components/ui/Motif";

const tones: Record<Session["id"], string> = {
  "free-call": "bg-sage-deep text-sand",
  counseling: "bg-white text-ink",
  "counseling-student": "bg-beige text-ink",
  therapy: "bg-indigo text-sand",
};

/** 3D tilt card that follows the pointer, with a soft spotlight. */
function TiltCard({ s, index }: { s: Session; index: number }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 200, damping: 20 });
  const light = useTransform([mx, my] as never, ([x, y]: number[]) => `radial-gradient(420px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.22), transparent 60%)`);
  const dark = s.id === "free-call" || s.id === "therapy";

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className={clsx("group relative flex h-full min-h-[380px] flex-col overflow-hidden rounded-[30px] border border-indigo/10 p-7 shadow-[0_30px_60px_-40px_rgba(20,28,58,0.5)]", tones[s.id])}
      >
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: light }} />
        <Booti size={110} className={clsx("absolute -bottom-8 -right-8 transition-transform duration-[1.5s] group-hover:rotate-90", dark ? "text-sand/10" : "text-terracotta/10")} />
        <div style={{ transform: "translateZ(40px)" }} className="relative flex h-full flex-col">
          <div className="flex items-start justify-between">
            {s.highlight ? (
              <span className={clsx("rounded-full px-3 py-1 type-label", dark ? "bg-sand/15" : "bg-terracotta/10 text-terracotta-deep")}>{s.highlight}</span>
            ) : (
              <span />
            )}
            <ArrowUpRight className="opacity-40 transition-all duration-500 group-hover:rotate-45 group-hover:opacity-100" />
          </div>
          <h3 className="mt-8 font-display text-[clamp(1.5rem,1.9vw,1.75rem)] leading-[1.15] tracking-[-0.01em] text-balance">{s.name}</h3>
          <p className={clsx("mt-3 text-[15px] leading-relaxed", dark ? "text-sand" : "text-text-muted")}>{s.description}</p>
          <div className="mt-auto pt-8">
            <div className={clsx("mb-5 flex flex-wrap gap-4 text-[13px] font-semibold", dark ? "text-sand" : "text-text-muted")}>
              <span className="flex items-center gap-1.5">
                <Clock size={14} /> {s.minutes} min
              </span>
              <span className="flex items-center gap-1.5">
                <Globe size={14} /> Online · EN / HI
              </span>
            </div>
            <div className="flex items-end justify-between gap-3">
              <p>
                {s.fee === 0 ? (
                  <span className="font-display text-4xl">Free</span>
                ) : (
                  <>
                    <span className="font-display text-4xl">₹{s.fee.toLocaleString("en-IN")}</span>
                    {!site.gstEnabled && <span className={clsx("ml-1 text-sm", dark ? "text-sand/90" : "text-text-subtle")}>/ session</span>}
                    {site.gstEnabled && (
                      <>
                        <span className={clsx("ml-1 text-sm", dark ? "text-sand/90" : "text-text-subtle")}>+ GST</span>
                    <span className={clsx("block text-[12px]", dark ? "text-sand/90" : "text-text-subtle")}>₹{withGst(s.fee).toLocaleString("en-IN")} incl. 18% GST</span>
                      </>
                    )}
                  </>
                )}
              </p>
              <Link
                href={`/book?session=${s.id}`}
                className={clsx(
                  "rounded-full px-5 py-2.5 text-[14px] font-semibold transition-colors",
                  dark ? "bg-sand text-indigo-deep hover:bg-white" : "bg-indigo-deep text-sand hover:bg-terracotta",
                )}
              >
                Book
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function SessionCards() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {sessions.map((s, i) => (
        <TiltCard key={s.id} s={s} index={i} />
      ))}
    </div>
  );
}
