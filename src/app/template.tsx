"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { TurtleMark } from "@/components/ui/Motif";

/** Set after the first client render so the very first page load is never covered. */
let hasMounted = false;

/**
 * Page transition for in-app navigation: an indigo "printing block" sweeps
 * up and away. Skipped on the first load (protects LCP) and for users who
 * prefer reduced motion.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [animate] = useState(() => {
    if (typeof window === "undefined") return false;
    const run = hasMounted;
    hasMounted = true;
    return run;
  });

  if (!animate || reduce) return <>{children}</>;

  return (
    <>
      <motion.div
        aria-hidden
        initial={{ y: "0%" }}
        animate={{ y: "-100%" }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.05 }}
        className="pointer-events-none fixed inset-0 z-[65] grid place-items-center bg-indigo-deep"
      >
        <motion.div initial={{ opacity: 1, scale: 1 }} animate={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.35 }}>
          <TurtleMark size={64} className="text-sage" />
        </motion.div>
      </motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}>
        {children}
      </motion.div>
    </>
  );
}
