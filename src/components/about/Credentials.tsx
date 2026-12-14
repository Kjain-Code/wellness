"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, GraduationCap, Languages, Maximize2, ShieldCheck, Stethoscope, X } from "lucide-react";
import clsx from "clsx";
import { certificateCategories, site, type Certificate, type CertificateCategory } from "@/lib/site";
import { useLenis } from "@/components/layout/SmoothScroll";
import { Eyebrow } from "@/components/ui/SplitReveal";
import { Booti } from "@/components/ui/Motif";

const GOLD = "#b08d57";
const p = site.psychologist;
const byId = (id: string) => p.certificates.find((c) => c.id === id)!;
const categoryLabel = (c: CertificateCategory) => certificateCategories.find((x) => x.id === c)?.label ?? "";

const qualifications = [
  ...p.education.map((e) => ({ icon: GraduationCap, title: e.degree, text: `${e.place} · ${e.year}` })),
  { icon: ShieldCheck, title: "Practising Counselling Psychologist", text: "Assessment, stress management, therapeutic intervention" },
  { icon: Stethoscope, title: "Clinical exposure in Lucknow", text: "KGMU · Nur Manzil Psychiatric Centre" },
  { icon: Languages, title: "English & Hindi", text: "Sessions in the language you think and feel in" },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** Reveal-on-scroll wrapper (no motion when the visitor prefers reduced motion). */
function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Certificate on a paper mat — keeps the original aspect ratio, never crops. */
function Mat({ c, sizes, priority, className }: { c: Certificate; sizes: string; priority?: boolean; className?: string }) {
  return (
    <div className={clsx("relative grid place-items-center overflow-hidden bg-[#fdfaf4]", className)}>
      <div className="relative h-full w-full">
        <Image src={c.src} alt={`${c.title}${c.year ? `, ${c.year}` : ""} — ${c.issuer}`} fill sizes={sizes} priority={priority} className="object-contain p-[5%] transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
      </div>
    </div>
  );
}

function CertCard({ c, onOpen, size = "md" }: { c: Certificate; onOpen: () => void; size?: "md" | "sm" }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-line bg-white text-left shadow-[0_24px_50px_-36px_rgba(20,28,58,0.55)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_34px_60px_-34px_rgba(20,28,58,0.6)] focus-visible:-translate-y-1"
      aria-label={`View certificate: ${c.title}${c.year ? `, ${c.year}` : ""}`}
    >
      <Mat c={c} sizes={size === "md" ? "(max-width: 768px) 90vw, (max-width: 1280px) 45vw, 300px" : "(max-width: 768px) 90vw, 30vw"} className={clsx("border-b border-line", size === "md" ? "aspect-square" : "aspect-[5/4]")} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em]">
          {c.year && <span style={{ color: GOLD }}>{c.year}</span>}
          {c.year && <span className="h-1 w-1 rounded-full bg-line-strong" />}
          <span className="text-text-subtle">{categoryLabel(c.category)}</span>
        </div>
        <p className={clsx("mt-2.5 font-display leading-snug text-indigo-deep", size === "md" ? "text-[21px]" : "text-[19px]")}>{c.title}</p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-text-muted">{c.issuer}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[13.5px] font-semibold text-sage-deep">
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
            View certificate
          </span>
          <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </button>
  );
}

/** Full-size viewer with previous / next, keyboard and swipe support. */
function Lightbox({ items, index, onIndex, onClose }: { items: Certificate[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const c = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const startX = useRef<number | null>(null);
  const go = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [go, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate: ${c.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[95] flex flex-col bg-indigo-night/95 text-sand backdrop-blur-sm"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
        startX.current = null;
      }}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <p className="text-[13px] font-semibold tabular-nums text-text-inverse-muted">
          {index + 1} / {items.length}
        </p>
        <button ref={closeRef} onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-sand text-indigo-deep transition-transform hover:scale-105" aria-label="Close certificate">
          <X size={20} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={onClose}>
        <AnimatePresence mode="wait">
          <motion.div
            key={c.id}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease }}
            className="relative h-full max-h-[78vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image src={c.src} alt={`${c.title} — ${c.issuer}`} fill sizes="95vw" className="rounded-md object-contain" />
          </motion.div>
        </AnimatePresence>
        {items.length > 1 && (
          <>
            <button onClick={(e) => (e.stopPropagation(), go(-1))} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-sand/25 bg-indigo-deep/60 transition-colors hover:bg-sand hover:text-indigo-deep sm:left-6" aria-label="Previous certificate">
              <ChevronLeft size={22} />
            </button>
            <button onClick={(e) => (e.stopPropagation(), go(1))} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-sand/25 bg-indigo-deep/60 transition-colors hover:bg-sand hover:text-indigo-deep sm:right-6" aria-label="Next certificate">
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>
      <div className="px-5 pb-6 pt-4 text-center sm:pb-8" aria-live="polite">
        <p className="font-display text-xl sm:text-2xl">{c.title}</p>
        <p className="mt-1 text-[14px] text-text-inverse-muted">
          {c.issuer}
          {c.year ? ` · ${c.year}` : ""}
        </p>
      </div>
    </motion.div>
  );
}

/** Full-screen gallery of every certificate, filterable by category. */
function AllCredentials({ onClose, onView }: { onClose: () => void; onView: (items: Certificate[], i: number) => void }) {
  const [filter, setFilter] = useState<CertificateCategory | "all">("all");
  const closeRef = useRef<HTMLButtonElement>(null);
  const items = useMemo(() => (filter === "all" ? p.certificates : p.certificates.filter((c) => c.category === filter)), [filter]);
  const counts = useMemo(() => Object.fromEntries(certificateCategories.map((k) => [k.id, p.certificates.filter((c) => c.category === k.id).length])), []);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-credentials-title"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.5, ease }}
      className="fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-sand"
      data-lenis-prevent
    >
      <div className="sticky top-0 z-10 border-b border-line bg-sand/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-10">
          <div>
            <p className="type-eyebrow text-terracotta-deep">Credentials</p>
            <h2 id="all-credentials-title" className="font-display text-2xl text-indigo-deep sm:text-3xl">
              All certificates <span className="text-text-subtle">({p.certificates.length})</span>
            </h2>
          </div>
          <button ref={closeRef} onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-indigo-deep text-sand transition-transform hover:scale-105" aria-label="Close gallery">
            <X size={20} />
          </button>
        </div>
        <div className="mx-auto max-w-7xl overflow-x-auto px-5 pb-4 sm:px-10">
          <div role="group" aria-label="Filter by category" className="flex w-max gap-2">
            {[{ id: "all" as const, label: "All" }, ...certificateCategories].map((k) => {
              const on = filter === k.id;
              const n = k.id === "all" ? p.certificates.length : counts[k.id];
              return (
                <button
                  key={k.id}
                  onClick={() => setFilter(k.id)}
                  aria-pressed={on}
                  className={clsx(
                    "whitespace-nowrap rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-colors",
                    on ? "border-indigo-deep bg-indigo-deep text-sand" : "border-line-strong bg-white/70 text-indigo-deep hover:border-indigo/40",
                  )}
                >
                  {k.label} <span className={on ? "text-sand/70" : "text-text-subtle"}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14">
        {(filter === "all" ? certificateCategories : certificateCategories.filter((k) => k.id === filter)).map((k) => {
          const group = items.filter((c) => c.category === k.id);
          if (!group.length) return null;
          return (
            <section key={k.id} className="mb-14 last:mb-0" aria-labelledby={`cat-${k.id}`}>
              <div className="mb-6 flex items-baseline gap-3 border-b border-line pb-3">
                <h3 id={`cat-${k.id}`} className="font-display text-2xl text-indigo-deep">
                  {k.label}
                </h3>
                <span className="text-[13px] font-semibold text-text-subtle">{group.length}</span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((c) => (
                  <CertCard key={c.id} c={c} size="sm" onOpen={() => onView(items, items.indexOf(c))} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </motion.div>
  );
}

export function Credentials() {
  const lenis = useLenis();
  const featured = byId(p.featuredCertificate);
  const highlights = p.highlightCertificates.map(byId);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [viewer, setViewer] = useState<{ items: Certificate[]; index: number } | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  // Lock page scroll (Lenis + native) while any overlay is open.
  const locked = galleryOpen || !!viewer;
  useEffect(() => {
    if (!locked) return;
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = prev;
    };
  }, [locked, lenis]);

  const view = (items: Certificate[], index: number) => {
    openerRef.current = document.activeElement as HTMLElement;
    setViewer({ items, index });
  };
  const closeViewer = useCallback(() => {
    setViewer(null);
    openerRef.current?.focus?.();
  }, []);
  const setIndex = useCallback((i: number) => setViewer((v) => (v ? { ...v, index: i } : v)), []);

  const timeline = p.training;

  return (
    <section className="relative overflow-hidden bg-beige" aria-labelledby="credentials-title">
      {/* soft organic shapes */}
      <div aria-hidden className="pointer-events-none absolute -left-40 top-24 h-[520px] w-[520px] rounded-full bg-sage/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-[38%] h-[460px] w-[460px] rounded-full bg-[#e7d5b3]/50 blur-3xl" />

      {/* A — Achievements hero */}
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-28 sm:px-10 sm:pt-32 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <Reveal>
          <Eyebrow>Credentials</Eyebrow>
          <h2 id="credentials-title" className="type-h2 text-indigo-deep">
            Recognition &amp; <span className="italic text-sage-deep">achievements.</span>
          </h2>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-text-muted">
            Psychology is learned in classrooms, in research and — above all — in rooms with real people. Vidhanika&apos;s training spans psychiatric and geriatric
            clinical settings in Lucknow, de-addiction community work, national conferences and continued coursework at CHRIST University.
          </p>
          <ul className="mt-9 grid gap-x-8 gap-y-5 border-t border-line pt-8 sm:grid-cols-2">
            {qualifications.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3.5">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line-strong bg-sand text-terracotta-deep">
                  <Icon size={18} aria-hidden />
                </span>
                <span>
                  <span className="block font-display text-[17px] leading-snug text-indigo-deep">{title}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-relaxed text-text-subtle">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.15} className="relative sm:mb-14">
          <button type="button" onClick={() => view([featured, ...highlights], 0)} className="group relative block w-full text-left" aria-label={`View certificate: ${featured.title}, ${featured.year}`}>
            <div
              className="relative rounded-[6px] bg-[#fdfaf4] p-4 shadow-[0_50px_80px_-50px_rgba(20,28,58,0.7),0_18px_40px_-28px_rgba(20,28,58,0.35)] transition-transform duration-700 ease-out group-hover:-translate-y-1.5 sm:p-6"
              style={{ outline: `1px solid ${GOLD}`, outlineOffset: "-10px" }}
            >
              <div className="relative overflow-hidden rounded-[2px] border border-[#e8dcc4]" style={{ aspectRatio: `${featured.w} / ${featured.h}` }}>
                <Image src={featured.src} alt={`${featured.title}, ${featured.year} — ${featured.issuer}`} fill sizes="(max-width: 1024px) 90vw, 600px" className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]" />
              </div>
            </div>
            <span className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-indigo-deep/85 text-sand opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
              <Maximize2 size={16} />
            </span>
            <span className="relative mx-auto mt-4 flex w-fit max-w-full items-center gap-3 rounded-2xl border border-line bg-sand px-4 py-3 shadow-[0_20px_40px_-24px_rgba(20,28,58,0.6)] sm:absolute sm:-bottom-16 sm:left-8 sm:mx-0 sm:mt-0 sm:max-w-[calc(100%-4rem)]">
              <span className="shrink-0" style={{ color: GOLD }}>
                <Booti size={26} />
              </span>
              <span>
                <span className="block text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: GOLD }}>
                  Featured · {featured.year}
                </span>
                <span className="block font-display text-[17px] leading-tight text-indigo-deep">{featured.title}</span>
                <span className="block text-[12.5px] leading-snug text-text-subtle">{featured.issuer}</span>
              </span>
            </span>
          </button>
        </Reveal>
      </div>

      {/* B — Featured recognitions */}
      <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-12 sm:px-10">
        <Reveal className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h3 className="type-h3 text-indigo-deep">Recognised for excellence</h3>
            <p className="mt-2 text-[16px] text-text-muted">Academic achievements, professional training and continued learning.</p>
          </div>
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="btn btn-dark self-start md:self-auto"
          >
            Explore all credentials <span className="opacity-70">({p.certificates.length})</span> <ArrowRight size={16} aria-hidden />
          </button>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {highlights.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.08} className="h-full">
              <CertCard c={c} onOpen={() => view(highlights, i)} />
            </Reveal>
          ))}
        </div>
      </div>

      {/* D — Clinical training timeline */}
      <div className="relative mx-auto max-w-7xl px-6 pb-28 pt-12 sm:px-10 sm:pb-32">
        <Reveal>
          <h3 className="type-h3 text-indigo-deep">Training &amp; clinical exposure</h3>
          <p className="mt-2 max-w-xl text-[16px] text-text-muted">Where the learning happened — in hospitals, clinics, conferences and communities.</p>
        </Reveal>
        <ol className="relative mt-10 grid gap-x-8 gap-y-0 md:grid-cols-2 lg:grid-cols-3">
          {timeline.map((t, i) => (
            <Reveal key={t.title + t.year} delay={(i % 3) * 0.08}>
              <li className="relative h-full border-l border-line-strong pb-10 pl-7 lg:border-l-0 lg:border-t lg:pb-6 lg:pl-0 lg:pt-7">
                <span aria-hidden className="absolute -left-[6.5px] top-1 h-3 w-3 rotate-45 border border-terracotta bg-beige lg:-top-[6.5px] lg:left-0" />
                <p className="text-[12px] font-bold uppercase tracking-[0.18em]" style={{ color: GOLD }}>
                  {t.year && t.year !== "—" ? t.year : "Community service"}
                </p>
                <p className="mt-1.5 font-display text-[19px] leading-snug text-indigo-deep">{t.title}</p>
                <p className="mt-1.5 max-w-sm text-[14.5px] leading-relaxed text-text-muted">{t.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>

      <AnimatePresence>{galleryOpen && <AllCredentials key="all" onClose={() => setGalleryOpen(false)} onView={view} />}</AnimatePresence>
      <AnimatePresence>{viewer && <Lightbox key="lb" items={viewer.items} index={viewer.index} onIndex={setIndex} onClose={closeViewer} />}</AnimatePresence>
    </section>
  );
}
