"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { MagneticButton } from "@/components/ui/Magnetic";
import { MotifField, TurtleMark } from "@/components/ui/Motif";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function FinalCta({ title = "Start with a free", accent = "15-minute call.", text }: { title?: string; accent?: string; text?: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.fromTo(
        ".cta-panel",
        { clipPath: "inset(18% 12% 18% 12% round 60px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 20%", scrub: 1 } },
      );
      gsap.fromTo(".cta-turtle", { x: "-30vw", rotate: 90 }, { x: "30vw", rotate: 90, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-sand">
      <div data-nav-theme="dark" className="cta-panel relative overflow-hidden bg-sage-deep py-32 text-sand sm:py-40">
        <MotifField color="#f5ecdf" opacity={0.06} />
        <TurtleMark size={70} className="cta-turtle absolute left-1/2 top-10 text-sand/30" />
        <div className="relative mx-auto max-w-4xl px-6 text-center sm:px-10">
          <h2 className="type-h2 !text-[clamp(2.6rem,7vw,6rem)]">
            {title} <span className="italic text-beige">{accent}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-sand">
            {text ?? "No forms to fill, no commitment. Just ten quiet minutes to talk about what's going on and whether we're the right fit."}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <MagneticButton href="/book?session=free-call" variant="light">
              Book your free call <ArrowRight size={17} />
            </MagneticButton>
            <MagneticButton href="/services" variant="ghost" className="text-sand">
              See sessions &amp; fees
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
