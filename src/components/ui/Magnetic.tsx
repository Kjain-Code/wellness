"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import clsx from "clsx";

type Props = {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: "primary" | "dark" | "ghost" | "light";
  size?: "md" | "sm";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
};

const variants = {
  primary: "btn-primary",
  dark: "btn-dark",
  ghost: "btn-ghost",
  light: "btn-light",
};

/** Button that leans toward the cursor — magnetic micro-interaction (mouse only, off for reduced motion). */
export function MagneticButton({ href, onClick, children, variant = "primary", size = "md", className, type = "button", disabled }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.32);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const cls = clsx("btn group", variants[variant], size === "sm" && "btn-sm", className);

  const inner = (
    <>
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      <span aria-hidden className="absolute inset-0 -translate-x-full skew-x-12 bg-white/15 transition-transform duration-700 group-hover:translate-x-full" />
    </>
  );

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy }} onPointerMove={onMove} onPointerLeave={reset} className="inline-flex" data-cursor="hover">
      {href ? (
        <Link href={href} className={cls}>
          {inner}
        </Link>
      ) : (
        <button type={type} onClick={onClick} className={cls} disabled={disabled} aria-busy={disabled || undefined}>
          {inner}
        </button>
      )}
    </motion.div>
  );
}
