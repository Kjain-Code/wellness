import { site } from "@/lib/site";
import { MotifBorder } from "./Motif";

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string[] }[] }) {
  return (
    <section className="bg-sand pb-28 pt-40 sm:pt-48">
      <div className="mx-auto max-w-3xl px-6 sm:px-10">
        <p className="mb-4 type-eyebrow text-terracotta-deep">{site.legalName}</p>
        <h1 className="type-h2 text-indigo-deep">{title}</h1>
        <p className="mt-4 text-[14px] text-text-subtle">Last updated: {updated}</p>
        <MotifBorder className="mt-10 text-terracotta/50" />
        <div className="mt-10 space-y-10">
          {sections.map((s) => (
            <div key={s.h}>
              <h2 className="mb-3 font-display text-2xl text-indigo-deep">{s.h}</h2>
              {s.p.map((t, i) => (
                <p key={i} className="mb-3 text-[16px] leading-[1.8] text-ink/75">
                  {t}
                </p>
              ))}
            </div>
          ))}
          <div>
            <h2 className="mb-3 font-display text-2xl text-indigo-deep">Contact</h2>
            <p className="text-[16px] leading-[1.8] text-ink/75">
              {site.legalName}, {site.contact.registeredOffice}. Email: {site.contact.email}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
