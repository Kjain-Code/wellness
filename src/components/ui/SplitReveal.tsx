"use client";

import { Fragment, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import clsx from "clsx";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Tag = "h1" | "h2" | "h3" | "p" | "span";

/**
 * Word-by-word masked reveal (each word rises out of its own clip box).
 * Pass `lines` to control line breaks; words animate in a stagger as the
 * element scrolls into view (or immediately with `immediate`).
 */
export function SplitReveal({
  lines,
  as = "h2",
  className,
  lineClassName,
  immediate = false,
  delay = 0,
  stagger = 0.06,
  id,
}: {
  lines: (string | { text: string; className?: string })[];
  as?: Tag;
  id?: string;
  className?: string;
  lineClassName?: string;
  immediate?: boolean;
  delay?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const words = ref.current?.querySelectorAll(".split-word");
      if (!words?.length) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        words,
        { yPercent: 115, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger,
          delay,
          scrollTrigger: immediate ? undefined : { trigger: ref.current, start: "top 85%", once: true },
        },
      );
    },
    { scope: ref },
  );

  const Tag = as;
  return (
    <Tag ref={ref as never} id={id} className={className}>
      {lines.map((l, i) => {
        const line = typeof l === "string" ? { text: l } : l;
        return (
          <Fragment key={i}>
          <span className={clsx("split-line", lineClassName)}>
            {line.text.split(" ").map((w, j) => (
              <span key={j} className={clsx("split-word", line.className)}>
                {w}
                {j < line.text.split(" ").length - 1 ? " " : ""}
              </span>
            ))}
          </span>
          {/* real space between lines so the heading reads correctly as text */}
          {i < lines.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}

/** Generic scroll reveal with a clip-path wipe (not a plain fade). */
export function MaskReveal({ children, className, from = "bottom" }: { children: React.ReactNode; className?: string; from?: "bottom" | "left" }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ref.current,
        { clipPath: from === "bottom" ? "inset(100% 0% 0% 0% round 28px)" : "inset(0% 100% 0% 0% round 28px)", y: from === "bottom" ? 40 : 0 },
        {
          clipPath: "inset(0% 0% 0% 0% round 28px)",
          y: 0,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
        },
      );
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Small uppercase eyebrow label with a stamped dot. */
export function Eyebrow({ children, className, light }: { children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <p className={clsx("type-eyebrow mb-5 flex items-center gap-3", light ? "text-peach" : "text-terracotta-deep", className)}>
      <span className="inline-block h-1.5 w-1.5 rotate-45 bg-current" />
      {children}
    </p>
  );
}
