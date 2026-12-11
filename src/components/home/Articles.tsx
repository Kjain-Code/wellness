"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import { articles, isLive } from "@/lib/site";
import { Booti } from "@/components/ui/Motif";

/** Article list. Entries without a published URL render as non-links ("coming soon"), never as dead "#" links. */
export function ArticleList() {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {articles.map((a, i) => {
        const live = isLive(a.href);
        const body = (
          <>
            <span aria-hidden className={clsx("absolute inset-0 origin-bottom scale-y-0 bg-beige transition-transform duration-500 ease-out", live && "group-hover:scale-y-100")} />
            <p className="type-eyebrow relative text-terracotta-deep">{a.date}</p>
            <div className="relative">
              <p className="type-label mb-1.5 text-sage-deep">{a.tag}</p>
              <h3 className={clsx("type-h3 text-indigo-deep transition-transform duration-500", live && "group-hover:translate-x-2")}>{a.title}</h3>
              <p className="type-body mt-2 text-text-muted">{a.excerpt}</p>
            </div>
            <span className="relative flex items-center gap-2 text-[14px] font-semibold text-indigo-deep">
              <Booti size={22} className="text-terracotta transition-transform duration-700 group-hover:rotate-180" />
              {live ? (
                <>
                  Read on Medium <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </>
              ) : (
                <span className="text-text-subtle">On Medium soon</span>
              )}
            </span>
          </>
        );
        const cls = "group relative grid gap-3 overflow-hidden py-8 sm:grid-cols-[140px_1fr_auto] sm:items-center sm:gap-8";
        return (
          <motion.li
            key={a.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, delay: i * 0.08 }}
          >
            {live ? (
              <a href={a.href} target="_blank" rel="noopener noreferrer" className={cls}>
                {body}
              </a>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}
