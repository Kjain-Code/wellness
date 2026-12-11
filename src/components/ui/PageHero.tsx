import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SplitReveal } from "./SplitReveal";
import { MotifBorder, MotifField, TurtleMark, Watermark } from "./Motif";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

type Fact = { label: string; value: string };

/**
 * Header for inner pages: night-sea band, breadcrumb, large split-reveal
 * title, faint Devanagari word and an optional "at a glance" panel.
 */
export function PageHero({
  eyebrow,
  title,
  accent,
  text,
  hindi,
  hindiMeaning,
  crumb,
  path,
  facts,
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  text?: string;
  hindi?: string;
  /** shown under the panel, e.g. "svadhyaya — self-study" */
  hindiMeaning?: string;
  crumb?: string;
  path?: string;
  facts?: Fact[];
  children?: React.ReactNode;
}) {
  return (
    <section data-nav-theme="dark" className="hero-poster relative overflow-hidden pb-20 pt-36 text-sand sm:pb-24 sm:pt-44">
      <MotifField color="#f5ecdf" opacity={0.035} />
      <span aria-hidden className="hero-ray" style={{ left: "62%", ["--r" as string]: "-12deg", ["--o" as string]: 0.45 }} />
      <span aria-hidden className="hero-ray" style={{ left: "80%", ["--r" as string]: "-6deg", ["--o" as string]: 0.35, animationDelay: "-6s" }} />
      {hindi && (
        <Watermark text={hindi} className="absolute -bottom-[6vw] -right-6 w-[100vw] text-sand/[0.05] lg:-bottom-16 lg:w-[60rem]" />
      )}
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-10 lg:grid-cols-[1fr_340px] lg:items-end lg:gap-16">
        <div>
          {crumb && path && (
            <>
              <nav aria-label="Breadcrumb" className="mb-8">
                <ol className="flex items-center gap-1.5 text-[13px] font-semibold text-text-inverse-subtle">
                  <li>
                    <Link href="/" className="rounded transition-colors hover:text-sand">
                      Home
                    </Link>
                  </li>
                  <li aria-hidden>
                    <ChevronRight size={14} />
                  </li>
                  <li aria-current="page" className="text-sand">
                    {crumb}
                  </li>
                </ol>
              </nav>
              <JsonLd data={breadcrumbJsonLd([{ name: crumb, path }])} />
            </>
          )}
          <p className="type-eyebrow mb-6 flex items-center gap-3 text-peach">
            <span aria-hidden className="h-px w-10 bg-current" /> {eyebrow}
          </p>
          <SplitReveal
            as="h1"
            immediate
            delay={0.15}
            className="type-h1 max-w-4xl"
            lines={accent ? [title, { text: accent, className: "italic text-terracotta-soft" }] : [title]}
          />
          {text && <p className="type-lead mt-7 text-text-inverse-muted">{text}</p>}
          {children}
        </div>

        {facts && facts.length > 0 && (
          <aside aria-label="At a glance" className="glass-dark relative w-full max-w-xl rounded-[28px] border border-sand/10 p-6 sm:p-7 lg:max-w-none">
            <div className="mb-5 flex items-center justify-between">
              <p className="type-label text-sage">At a glance</p>
              <TurtleMark size={26} className="text-sage/70" />
            </div>
            <dl className="divide-y divide-sand/10">
              {facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-6 py-3 first:pt-0 last:pb-0">
                  <dt className="text-[13px] font-semibold text-text-inverse-subtle">{f.label}</dt>
                  <dd className="text-right font-display text-[17px] leading-snug text-sand">{f.value}</dd>
                </div>
              ))}
            </dl>
            {hindi && hindiMeaning && (
              <p className="mt-6 border-t border-sand/10 pt-5 text-[13px] text-text-inverse-subtle">
                <span className="font-hindi mr-2 text-lg text-peach">{hindi}</span>
                {hindiMeaning}
              </p>
            )}
          </aside>
        )}
      </div>
      <MotifBorder className="absolute bottom-0 left-0 text-terracotta/60" />
    </section>
  );
}
