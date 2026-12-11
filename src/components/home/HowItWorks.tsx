"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PhoneCall, CalendarCheck, Video, NotebookPen } from "lucide-react";
import { Eyebrow } from "@/components/ui/SplitReveal";
import { MotifField, TurtleMark } from "@/components/ui/Motif";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const steps = [
  { n: "01", icon: PhoneCall, title: "A free 15-minute call", text: "Tell us what's going on. We'll listen, answer your questions and suggest what might help — no obligation either way.", tone: "bg-sage-deep" },
  { n: "02", icon: CalendarCheck, title: "Pick a time that suits you", text: "Choose counselling or therapy, pick a slot that fits your week and pay securely online. Confirmation arrives instantly.", tone: "bg-terracotta-cta" },
  { n: "03", icon: Video, title: "Meet, online, in your language", text: "Private video sessions in English or Hindi, from wherever you feel safe. In-person sessions in Lucknow are coming soon.", tone: "bg-indigo" },
  { n: "04", icon: NotebookPen, title: "Practise between sessions", text: "Small daily habits — a journal prompt, a breath, a reflection — carry the work forward between meetings.", tone: "bg-[#a64f2c]" },
];

/** Horizontal, pinned scroll on desktop; a simple stack on mobile. */
export function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => (track.current ? track.current.scrollWidth - window.innerWidth : 0);
        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: 1, pin: true, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>(".step-card").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".step-num"),
            { yPercent: 60, opacity: 0 },
            { yPercent: 0, opacity: 1, scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 85%", end: "left 45%", scrub: true } },
          );
        });
        gsap.to(".how-turtle", { x: () => window.innerWidth * 0.75, rotate: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: 1 } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-beige py-24 lg:flex lg:h-screen lg:items-center lg:py-0">
      <MotifField className="text-indigo" opacity={0.045} />
      <div ref={track} className="relative flex flex-col gap-6 px-6 sm:px-10 lg:w-max lg:flex-row lg:items-stretch lg:gap-8 lg:pl-[8vw] lg:pr-[12vw]">
        <div className="flex max-w-md shrink-0 flex-col justify-center lg:w-[34vw] lg:pr-10">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="type-h2 text-indigo-deep">
            Four small steps. <span className="italic text-terracotta">No pressure.</span>
          </h2>
          <p className="mt-6 text-[17px] leading-relaxed text-text-muted">The way we work is the way we hope you will: slow, steady and at your own pace.</p>
          <TurtleMark size={56} className="how-turtle mt-10 hidden rotate-90 text-sage-deep lg:block" />
        </div>
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <article
              key={s.n}
              className={`step-card relative flex min-h-[340px] shrink-0 flex-col overflow-hidden rounded-[34px] p-8 text-sand sm:p-10 lg:h-[62vh] lg:w-[30vw] ${s.tone}`}
            >
              <svg aria-hidden viewBox="0 0 220 120" className="step-num h-[clamp(5.5rem,10vw,9rem)] w-auto overflow-visible text-sand/20">
                <text x="0" y="104" fontSize="130" fill="currentColor" style={{ fontFamily: "var(--font-fraunces), Georgia, serif", fontWeight: 300 }}>
                  {s.n}
                </text>
              </svg>
              <div className="mt-auto">
                <span className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-sand/15">
                  <Icon size={26} />
                </span>
                <h3 className="font-display text-[30px] leading-tight">{s.title}</h3>
                <p className="mt-3 max-w-sm text-[16px] leading-relaxed text-sand">{s.text}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
