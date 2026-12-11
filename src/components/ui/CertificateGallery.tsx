"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, X, ZoomIn } from "lucide-react";
import { useLenis } from "@/components/layout/SmoothScroll";

type Cert = { title: string; issuer: string; src: string };

/** Grid of certificates; click opens an accessible lightbox (Esc / ← → / focus returned on close). */
export function CertificateGallery({ items }: { items: Cert[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const lenis = useLenis();
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  const isOpen = open !== null;
  const openerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const opener = openerRef.current;
    lenis?.stop();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length));
      if (e.key === "Tab") {
        // keep focus inside the dialog
        const f = [...document.querySelectorAll<HTMLElement>("#cert-dialog button")];
        const idx = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && idx <= 0) {
          e.preventDefault();
          f[f.length - 1]?.focus();
        } else if (!e.shiftKey && idx === f.length - 1) {
          e.preventDefault();
          f[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen, lenis, items.length]);

  if (!items.length) return null;
  const cert = open === null ? null : items[open];

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((c, i) => (
          <li key={c.src}>
            <button
              ref={(el) => {
                triggers.current[i] = el;
              }}
              onClick={() => {
                openerRef.current = triggers.current[i];
                setOpen(i);
              }}
              aria-haspopup="dialog"
              className="group block h-full w-full overflow-hidden rounded-3xl border border-line bg-white text-left shadow-[var(--shadow-soft)] transition-transform duration-500 hover:-translate-y-1"
            >
              <span className="relative block aspect-[4/3] overflow-hidden bg-beige">
                <Image
                  src={c.src}
                  alt={`${c.title} certificate — ${c.issuer}`}
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 340px"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <span aria-hidden className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-sand/90 text-indigo-deep opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <ZoomIn size={18} />
                </span>
              </span>
              <span className="block p-5">
                <span className="type-h4 block text-[18px] leading-snug text-indigo-deep">{c.title}</span>
                <span className="mt-1 block text-[13px] leading-snug text-text-subtle">{c.issuer}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {cert && (
          <motion.div
            id="cert-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={cert.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-indigo-night/92 p-4 backdrop-blur sm:p-8"
          >
            <motion.div
              key={cert.src}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative h-[72vh] w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={cert.src} alt={`${cert.title} certificate — ${cert.issuer}`} fill sizes="90vw" className="object-contain" />
            </motion.div>
            <div className="flex max-w-3xl items-center gap-4 text-center text-sand" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setOpen(((open ?? 0) - 1 + items.length) % items.length)} aria-label="Previous certificate" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sand/30 hover:bg-sand hover:text-indigo-deep">
                <ArrowLeft size={18} />
              </button>
              <div>
                <p className="font-display text-lg">{cert.title}</p>
                <p className="text-[13px] text-text-inverse-subtle">{cert.issuer}</p>
              </div>
              <button onClick={() => setOpen(((open ?? 0) + 1) % items.length)} aria-label="Next certificate" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sand/30 hover:bg-sand hover:text-indigo-deep">
                <ArrowRight size={18} />
              </button>
            </div>
            <button ref={closeRef} onClick={() => setOpen(null)} className="absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-sand text-indigo-deep" aria-label="Close">
              <X />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
