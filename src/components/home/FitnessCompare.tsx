"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Dumbbell, NotebookPen } from "lucide-react";
import { fitnessPairs } from "@/lib/site";
import { Eyebrow } from "@/components/ui/SplitReveal";
import { MotifField, TurtleMark } from "@/components/ui/Motif";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Pinned, scroll-scrubbed comparison: each physical habit appears,
 * a thread draws across, and its mental-fitness twin answers it.
 */
export function FitnessCompare() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=2600", scrub: 1, pin: true, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>(".pair").forEach((row) => {
          tl.fromTo(row.querySelector(".left"), { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 1 })
            .fromTo(row.querySelector(".thread"), { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, "<0.4")
            .fromTo(row.querySelector(".right"), { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, "<0.4");
        });
        // Gently scroll the content up while rows reveal, so the last row is always brought into view.
        const inner = root.current?.querySelector<HTMLElement>(".compare-inner");
        const shift = () => (inner ? Math.max(0, inner.offsetHeight + 190 - window.innerHeight) : 0);
        if (inner) tl.to(inner, { y: () => -shift(), duration: tl.duration(), ease: "none" }, 0);
        tl.to(".compare-turtle", { left: "100%", duration: tl.duration(), ease: "none" }, 0);
      });
      mm.add("(max-width: 899px), (prefers-reduced-motion: reduce)", () => {
        gsap.utils.toArray<HTMLElement>(".pair").forEach((row) =>
          gsap.from(row, { opacity: 0, y: 30, duration: 0.8, scrollTrigger: { trigger: row, start: "top 90%", once: true } }),
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-nav-theme="dark" className="relative overflow-hidden bg-indigo-deep py-24 text-sand min-[900px]:h-screen min-[900px]:pb-0 min-[900px]:pt-32">
      <MotifField color="#f5ecdf" opacity={0.035} />
      <div className="compare-inner relative mx-auto w-full max-w-7xl px-6 sm:px-10">
        <div className="mb-14 max-w-3xl">
          <Eyebrow light>The case we&apos;re making</Eyebrow>
          <h2 className="type-h2">
            You already have a fitness routine. <span className="italic text-terracotta-soft">This is the other half of it.</span>
          </h2>
        </div>

        <div className="mb-6 hidden grid-cols-[1fr_120px_1fr] type-eyebrow md:grid">
          <p className="flex items-center gap-2 text-text-inverse-subtle">
            <Dumbbell size={16} /> Physical fitness
          </p>
          <span />
          <p className="flex items-center gap-2 text-sage">
            <NotebookPen size={16} /> Mental fitness
          </p>
        </div>

        <div className="divide-y divide-sand/10 border-y border-sand/10">
          {fitnessPairs.map(([a, b], i) => (
            <div key={i} className="pair grid items-center gap-3 py-5 md:grid-cols-[1fr_120px_1fr] md:gap-0">
              <p className="left text-[17px] text-text-inverse-subtle md:text-xl">{a}</p>
              <div className="thread relative hidden h-px origin-left bg-gradient-to-r from-sand/20 via-terracotta to-sage md:block">
                <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-terracotta" />
              </div>
              <p className="right font-display text-xl italic text-sand md:text-2xl">
                <span className="mr-2 text-terracotta-soft md:hidden">↳</span>
                {b}
              </p>
            </div>
          ))}
        </div>

        <div className="relative mt-10 hidden h-px bg-sand/10 md:block">
          <span className="compare-turtle absolute -top-4 left-0 flex -translate-x-full items-center gap-2 font-display text-sm italic text-sage">slow &amp; steady <TurtleMark size={30} className="rotate-90 text-sage" /></span>
        </div>
      </div>
    </section>
  );
}
