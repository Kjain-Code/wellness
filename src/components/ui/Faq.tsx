"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import clsx from "clsx";

/**
 * Accordion. Every answer stays in the DOM (crawlable, findable with Ctrl+F);
 * closed panels collapse with a grid-rows transition and are inert.
 */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it, i) => {
        const on = open === i;
        const btn = `${uid}-q${i}`;
        const panel = `${uid}-a${i}`;
        return (
          <div key={it.q}>
            <h3>
              <button
                id={btn}
                onClick={() => setOpen(on ? null : i)}
                className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                aria-expanded={on}
                aria-controls={panel}
              >
                <span className="type-h4 text-indigo-deep transition-colors group-hover:text-terracotta-deep sm:text-2xl">{it.q}</span>
                <span
                  aria-hidden
                  className={clsx(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-[var(--ease-out-soft)]",
                    on ? "rotate-[135deg] border-terracotta bg-terracotta text-sand" : "border-line-strong text-terracotta-deep",
                  )}
                >
                  <Plus size={18} />
                </span>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              aria-labelledby={btn}
              inert={!on}
              className={clsx("grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-soft)]", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
            >
              <div className="overflow-hidden">
                <p className="type-body max-w-3xl pb-7 text-text-muted">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
