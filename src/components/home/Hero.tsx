"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowDown, Globe, Languages, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { heroScroll } from "@/components/three/heroScroll";
import { SceneBoundary, hasWebGL } from "@/components/three/SceneBoundary";
import { SplitReveal } from "@/components/ui/SplitReveal";
import { MagneticButton } from "@/components/ui/Magnetic";
import { MotifBorder, Watermark } from "@/components/ui/Motif";
import { site } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const rays = [
  { left: "48%", r: "-14deg", o: 0.55, d: "0s" },
  { left: "62%", r: "-10deg", o: 0.4, d: "-4s" },
  { left: "74%", r: "-7deg", o: 0.6, d: "-8s" },
  { left: "86%", r: "-4deg", o: 0.35, d: "-2s" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<{ compact: boolean; still: boolean } | null>(null);
  const [active, setActive] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);

  // Decide once on the client whether and how to render the 3D scene; defer it
  // until the browser is idle so the headline (LCP) paints first.
  useEffect(() => {
    if (!hasWebGL()) return;
    const compact = window.matchMedia("(max-width: 899px)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = () => setMode({ compact, still });
    if (window.matchMedia("(max-width: 599px)").matches) {
      // Phones: the CSS poster carries the first impression; the scene joins on the
      // first interaction, or once the page has been idle for a moment.
      const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
      let t = 0;
      const go = () => {
        events.forEach((e) => window.removeEventListener(e, go));
        window.clearTimeout(t);
        start();
      };
      events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
      t = window.setTimeout(go, 3500);
      return () => {
        events.forEach((e) => window.removeEventListener(e, go));
        window.clearTimeout(t);
      };
    }
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 900 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(start, 200);
    return () => window.clearTimeout(id);
  }, []);

  // Stop rendering the scene entirely once the hero is off-screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => (heroScroll.progress = self.progress),
      });
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(".hero-copy", {
          yPercent: -18,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 15%", scrub: true },
        });
        gsap.to(".hero-hindi", {
          yPercent: 40,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-nav-theme="dark"
      aria-labelledby="hero-title"
      className="hero-poster relative h-[100svh] min-h-[640px] overflow-hidden text-sand lg:min-h-[720px]"
    >
      {/* Instant CSS layer: light shafts + Devanagari watermark. Also the no-WebGL fallback. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {rays.map((r) => (
          <span key={r.left} className="hero-ray" style={{ left: r.left, ["--r" as string]: r.r, ["--o" as string]: r.o, animationDelay: r.d }} />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[radial-gradient(70%_100%_at_70%_100%,rgba(63,90,90,0.35),transparent_70%)]" />
      </div>
      <Watermark text={site.hindiName} className="hero-hindi absolute -right-[4vw] top-[9%] w-[133vw] text-sand/[0.045] lg:w-[80vw]" />

      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: sceneReady ? 1 : 0 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <SceneBoundary>
            <HeroScene compact={mode.compact} still={mode.still} active={active} onReady={() => setSceneReady(true)} />
          </SceneBoundary>
        </motion.div>
      )}

      {/* scrims keep the copy at AA contrast whatever the scene is doing */}
      <div aria-hidden className="pointer-events-none absolute inset-0 [background:var(--scrim-bottom)] lg:[background:var(--scrim-left)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-indigo-night/80 to-transparent" />

      <div className="hero-copy relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-20 sm:px-10 sm:pb-24 lg:justify-center lg:pb-0">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="type-eyebrow mb-5 flex items-center gap-3 text-peach sm:mb-6"
        >
          <span aria-hidden className="h-px w-8 bg-current sm:w-10" />
          <span>
            Counselling <span aria-hidden>·</span> Journals <span aria-hidden className="max-sm:hidden">·</span>
            <span className="max-sm:hidden"> Indian wisdom</span>
          </span>
        </motion.p>
        <SplitReveal
          as="h1"
          id="hero-title"
          immediate
          delay={0.2}
          className="type-hero max-w-[14ch]"
          lines={["Mental fitness,", { text: "practised daily.", className: "italic text-terracotta-soft" }]}
        />
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.9 }}
          className="type-lead mt-6 max-w-[30rem] text-text-inverse-muted sm:mt-7"
        >
          Like a turtle — slow, steady, at home in itself. We make caring for your mind a small daily ritual, with online counselling for the days a
          routine isn&apos;t enough.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.9 }}
          className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9"
        >
          <MagneticButton href="/book?session=free-call">
            Book a free 15-min call <ArrowRight size={17} aria-hidden />
          </MagneticButton>
          <MagneticButton href="/services" variant="ghost" className="text-sand max-sm:hidden">
            Sessions &amp; fees
          </MagneticButton>
        </motion.div>
        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 1 }}
          aria-label="At a glance"
          className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-text-inverse-subtle sm:mt-10 sm:gap-x-7"
        >
          <li className="flex items-center gap-1.5">
            <Globe size={14} aria-hidden className="text-sage" /> Online across India
          </li>
          <li className="flex items-center gap-1.5">
            <Languages size={14} aria-hidden className="text-sage" /> English &amp; Hindi
          </li>
          <li className="flex items-center gap-1.5">
            <MapPin size={14} aria-hidden className="text-sage" /> Lucknow in-person — soon
          </li>
        </motion.ul>
      </div>

      <motion.a
        href="#after-hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="type-label absolute bottom-8 right-6 z-10 hidden items-center gap-3 text-text-inverse-subtle transition-colors hover:text-sand sm:right-10 lg:flex"
      >
        Swim down
        <span className="grid h-10 w-10 animate-float place-items-center rounded-full border border-sand/25">
          <ArrowDown size={16} aria-hidden />
        </span>
      </motion.a>
      <MotifBorder className="absolute bottom-0 left-0 text-terracotta/70" />
    </section>
  );
}
