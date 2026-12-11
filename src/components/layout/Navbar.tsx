"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import clsx from "clsx";
import { nav, site } from "@/lib/site";
import { MotifField } from "@/components/ui/Motif";
import { BrandMark } from "@/components/ui/BrandMark";
import { useLenis } from "./SmoothScroll";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={clsx("group flex items-center gap-2.5 rounded-full transition-colors duration-500", light ? "text-sand" : "text-indigo-deep")}
    >
      <span className="sr-only">Home — </span>
      <BrandMark size={42} priority className="transition-transform duration-700 group-hover:-rotate-12" />
      <span className="flex flex-col gap-[3px]">
        <span className="block font-display text-[21px] font-semibold leading-none tracking-tight">
          dincharyaa<span className="text-terracotta">.</span>
        </span>
        <span className={clsx("block text-[10.5px] font-semibold leading-none tracking-[0.08em]", light ? "text-text-inverse-muted" : "text-text-subtle")}>
          <span className="font-hindi text-[11.5px] font-normal tracking-normal">{site.hindiName}</span> · meet yourself daily
        </span>
      </span>
    </Link>
  );
}

/** Reports whether the header currently sits over a section marked data-nav-theme="dark". */
function useOverDark() {
  const [dark, setDark] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = 44;
      const sections = document.querySelectorAll<HTMLElement>('[data-nav-theme="dark"]');
      let over = false;
      sections.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom >= y) over = true;
      });
      setDark(over);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    const t = window.setTimeout(check, 120);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);
  return dark;
}

export function Navbar() {
  const pathname = usePathname();
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const overDark = useOverDark();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 140 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Mobile menu: lock scroll, focus the first link, close on Escape, return focus on close.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const first = menuRef.current?.querySelector<HTMLElement>("a");
    const id = window.setTimeout(() => first?.focus(), 350);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && menuRef.current) {
        const items = [toggleRef.current, ...menuRef.current.querySelectorAll<HTMLElement>("a")].filter(Boolean) as HTMLElement[];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    const toggle = toggleRef.current;
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      toggle?.focus({ preventScroll: true });
    };
  }, [open, lenis]);

  const dark = overDark && !open;
  const wa = `https://wa.me/${site.contact.whatsapp}`;

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: hidden && !open ? -110 : 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
      >
        <nav
          aria-label="Main"
          className={clsx(
            "mx-auto flex max-w-7xl items-center justify-between rounded-full border py-2 pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-500 sm:pl-6",
            open
              ? "border-transparent bg-transparent"
              : dark
                ? "glass-dark border-sand/10 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)]"
                : "glass border-indigo/10 shadow-[0_10px_40px_-20px_rgba(20,28,58,0.35)]",
          )}
        >
          <Logo light={dark || open} />
          <ul className="hidden items-center gap-0.5 lg:flex">
            {nav.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    data-cursor="hover"
                    className={clsx(
                      "relative block rounded-full px-3 py-2 text-[14px] font-semibold transition-colors duration-300 xl:px-4",
                      active
                        ? dark
                          ? "text-indigo-deep"
                          : "text-sand"
                        : dark
                          ? "text-text-inverse-muted hover:text-sand"
                          : "text-indigo-deep/75 hover:text-indigo-deep",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className={clsx("absolute inset-0 rounded-full transition-colors duration-500", dark ? "bg-sand" : "bg-indigo-deep")}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-2">
            <Link href="/book" data-cursor="hover" className="btn btn-sm btn-primary hidden sm:inline-flex">
              Book a session
            </Link>
            <button
              ref={toggleRef}
              onClick={() => setOpen((v) => !v)}
              className={clsx(
                "grid h-11 w-11 place-items-center rounded-full transition-colors lg:hidden",
                dark || open ? "bg-sand text-indigo-deep" : "bg-indigo-deep text-sand",
              )}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <span className="relative block h-3 w-5">
                <span className={clsx("absolute left-0 h-0.5 w-5 bg-current transition-all duration-300", open ? "top-1.5 rotate-45" : "top-0")} />
                <span className={clsx("absolute left-0 h-0.5 w-5 bg-current transition-all duration-300", open ? "top-1.5 -rotate-45" : "top-3")} />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="hero-poster fixed inset-0 z-40 overflow-y-auto text-sand lg:hidden"
          >
            <MotifField color="#f5ecdf" opacity={0.05} />
            <div className="relative flex min-h-full flex-col px-7 pb-10 pt-28">
              <ul className="flex flex-col gap-1">
                {nav.map((item, i) => (
                  <motion.li key={item.href} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.045, duration: 0.55 }}>
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className={clsx(
                        "flex items-baseline gap-4 py-1.5 font-display text-[clamp(2.3rem,10vw,3.2rem)] font-light leading-tight tracking-tight",
                        pathname === item.href ? "text-peach" : "text-sand",
                      )}
                    >
                      <span className="font-sans text-[12px] font-bold tabular-nums text-text-inverse-subtle">0{i + 1}</span>
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-auto pt-10">
                <Link href="/book?session=free-call" className="btn btn-primary w-full">
                  Book a free 15-min call <ArrowRight size={17} />
                </Link>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[14px] font-semibold text-text-inverse-muted">
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-sand">
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                  <a href={`mailto:${site.contact.email}`} className="flex items-center gap-2 hover:text-sand">
                    <Mail size={16} /> Email us
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
