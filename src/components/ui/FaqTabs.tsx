"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { faqCategories } from "@/lib/faqs";
import { Faq } from "./Faq";

/** FAQ grouped into categories, switchable with tabs (all panels stay in the DOM). */
export function FaqTabs({ initial, only }: { initial?: string; only?: string[] }) {
  const cats = only ? faqCategories.filter((c) => only.includes(c.id)) : faqCategories;
  const [active, setActive] = useState(initial ?? cats[0].id);
  const uid = useId();
  const current = cats.find((c) => c.id === active)?.id ?? cats[0].id;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = cats[(i + (e.key === "ArrowRight" ? 1 : -1) + cats.length) % cats.length];
    setActive(next.id);
    document.getElementById(`${uid}-tab-${next.id}`)?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Question topics" className={clsx("mb-8 flex-wrap gap-2", cats.length > 1 ? "flex" : "hidden")}>
        {cats.map((c, i) => {
          const on = c.id === current;
          return (
            <button
              key={c.id}
              id={`${uid}-tab-${c.id}`}
              role="tab"
              aria-selected={on}
              aria-controls={`${uid}-panel-${c.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(c.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={clsx(
                "relative rounded-full border px-5 py-2.5 text-[14px] font-semibold transition-colors",
                on ? "border-transparent text-sand" : "border-line-strong bg-white/70 text-indigo-deep hover:border-indigo/40",
              )}
            >
              {on && <motion.span layoutId={`${uid}-faq-tab`} className="absolute inset-0 rounded-full bg-indigo-deep" transition={{ type: "spring", stiffness: 350, damping: 30 }} />}
              <span className="relative">{c.label}</span>
            </button>
          );
        })}
      </div>
      {cats.map((c) => (
        <div key={c.id} id={`${uid}-panel-${c.id}`} role="tabpanel" aria-labelledby={`${uid}-tab-${c.id}`} hidden={c.id !== current}>
          <p className="mb-6 flex items-baseline gap-3">
            <span className="font-hindi text-2xl text-terracotta-deep">{c.hindi}</span>
            <span className="text-[15.5px] text-text-muted">{c.intro}</span>
          </p>
          <Faq items={c.items} />
        </div>
      ))}
    </div>
  );
}
