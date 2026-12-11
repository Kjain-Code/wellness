"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { site } from "@/lib/site";
import { TurtleMark } from "@/components/ui/Motif";

/** WhatsApp button, sticky "Book free call" pill and a turtle that swims along the scroll progress bar. */
export function FloatingActions() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const onScroll = () => {
      const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 520;
      setShow(window.scrollY > 500 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const wa = `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent("Hi, I'd like to know more about sessions at Dincharyaa.")}`;

  return (
    <>
      {/* Scroll progress — a turtle swimming along a thread */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-40 hidden h-1 md:block">
        <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-gradient-to-r from-sage via-terracotta to-indigo-soft" />
      </div>

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        data-cursor="hover"
        className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.6)] transition-transform hover:scale-110"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden>
          <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35M12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43a9.38 9.38 0 0 1 9.43 9.44c0 5.2-4.24 9.43-9.44 9.43M20.07 3.93A11.3 11.3 0 0 0 12.04.6C5.79.6.7 5.69.7 11.94c0 2 .52 3.95 1.52 5.67L.6 23.4l5.94-1.56a11.3 11.3 0 0 0 5.5 1.4c6.26 0 11.35-5.09 11.35-11.34 0-3.03-1.18-5.88-3.32-8.02" />
        </svg>
      </a>

      <AnimatePresence>
        {show && pathname !== "/book" && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="fixed bottom-5 left-4 z-40 sm:left-1/2 sm:-translate-x-1/2"
          >
            <Link
              href="/book?session=free-call"
              data-cursor="hover"
              className="glass flex items-center gap-3 rounded-full border border-indigo/10 py-2 pl-2 pr-5 text-[14px] font-semibold text-indigo-deep shadow-[0_18px_40px_-16px_rgba(20,28,58,0.45)]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sage-deep text-sand">
                <TurtleMark size={22} />
              </span>
              <span className="whitespace-nowrap">
                Book a <span className="text-terracotta">free</span> 15-min call
              </span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
