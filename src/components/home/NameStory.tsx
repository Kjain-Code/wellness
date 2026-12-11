"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Eyebrow, SplitReveal } from "@/components/ui/SplitReveal";
import { Booti } from "@/components/ui/Motif";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const words = [
  {
    hi: "दिनचर्या",
    en: "dincharya",
    meaning: "“the conduct of the day”",
    body: "Ayurveda's framework of daily routines, timed to the body's natural rhythm. It never separated mind from body — waking, moving, eating, resting, reflecting, each at its own hour. We borrow that structure for the mind: ten minutes with a pen before the day gets away from you.",
    bg: "bg-beige",
  },
  {
    hi: "स्वाध्याय",
    en: "svadhyaya",
    meaning: "“self-study”",
    body: "One of Patanjali's niyamas — the disciplined practice of observing your own thoughts and patterns without judgment. Every prompt we write is built around svadhyaya: closer to a counselling session than a stationery aisle, because it is written by a counsellor.",
    bg: "bg-sage/25",
  },
];

export function NameStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".name-card").forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 120 + i * 80, rotate: i ? 3 : -3 },
          { y: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 40%", scrub: 1 } },
        );
        gsap.fromTo(
          card.querySelector(".name-hi"),
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 1.8, ease: "power3.inOut", scrollTrigger: { trigger: card, start: "top 70%", once: true } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-sand pb-28 sm:pb-36">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow>Where the name comes from</Eyebrow>
            <SplitReveal
              className="type-h2 text-indigo-deep"
              lines={["Two words,", { text: "one practice.", className: "italic text-sage-deep" }]}
            />
          </div>
          <p className="max-w-sm text-[16px] leading-relaxed text-text-muted">
            Long before “mental health” had a name, Indian traditions prescribed a rhythm for the whole self. Small, repeatable, unremarkable — which is exactly why it works.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {words.map((w) => (
            <article key={w.en} className={`name-card relative overflow-hidden rounded-[36px] ${w.bg} p-8 sm:p-12`}>
              <Booti size={120} className="absolute -right-6 -top-6 text-terracotta/15" />
              <p className="name-hi font-hindi text-[clamp(4rem,9vw,7.5rem)] leading-[1.15] text-indigo-deep">{w.hi}</p>
              <p className="mt-2 flex items-baseline gap-3">
                <span className="font-display text-2xl italic text-terracotta">{w.en}</span>
                <span className="text-[15px] text-text-subtle">{w.meaning}</span>
              </p>
              <p className="mt-6 max-w-lg text-[16.5px] leading-relaxed text-ink/75">{w.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
