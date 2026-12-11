import { pageMetadata, JsonLd } from "@/lib/seo";
import { audiences, site } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { SessionCards } from "@/components/home/SessionCards";
import { Eyebrow, SplitReveal } from "@/components/ui/SplitReveal";
import { FaqTabs } from "@/components/ui/FaqTabs";
import { faqCategories } from "@/lib/faqs";
import { Booti, MotifField } from "@/components/ui/Motif";
import { FinalCta } from "@/components/home/FinalCta";
import { HowItWorks } from "@/components/home/HowItWorks";

export const metadata = pageMetadata({
  title: "Online Counselling & Therapy Sessions — Fees & Booking · Dincharyaa",
  description: "Online counselling (50 min, ₹1500 + GST; students ₹950 + GST) and therapy (50 min, ₹2800 + GST) with a counselling psychologist, in English or Hindi. Free 15-minute introductory call.",
  path: "/services",
});

const helpWith = [
  "Stress & overwhelm",
  "Anxiety & overthinking",
  "Low mood",
  "Burnout",
  "Exam & career pressure",
  "Relationships & family",
  "Life transitions",
  "Loneliness",
  "Grief & loss",
  "Self-esteem",
  "Caregiver fatigue",
  "Sleep & routine",
];


export default function ServicesPage() {
  return (
    <>
      <PageHero crumb="Counselling" path="/services" hindiMeaning="samvaad — a dialogue" facts={[{ label: "Introductory call", value: "Free · 15 min" }, { label: "Counselling", value: "₹1,500 + GST" }, { label: "Students", value: "₹950 + GST" }, { label: "Therapy", value: "₹2,800 + GST" }, { label: "Session length", value: "50 minutes" }]} eyebrow="Counselling & therapy" title="When a journal" accent="isn't enough." hindi="संवाद" text={`One-on-one online sessions with a counselling psychologist — in ${site.contact.languages}, at transparent fees, for every age.`}>
        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-sand/10 px-4 py-2 text-[13px] font-bold text-terracotta-soft">
          <span className="h-2 w-2 animate-pulse rounded-full bg-terracotta-soft" /> In-person sessions in Lucknow — coming soon
        </div>
      </PageHero>

      <section className="bg-sand py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <SessionCards />
          <p className="mt-6 text-[14px] text-text-subtle">All fees are per session. 18% GST applies to paid sessions. Students need a valid student ID.</p>
        </div>
      </section>

      <section className="relative overflow-hidden bg-beige py-28 sm:py-32">
        <MotifField className="text-indigo" opacity={0.04} />
        <div className="relative mx-auto max-w-7xl px-6 sm:px-10">
          <Eyebrow>Who it&apos;s for</Eyebrow>
          <SplitReveal className="mb-12 type-h2 text-indigo-deep" lines={["Every age.", { text: "Every stage.", className: "italic text-terracotta" }]} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((a, i) => (
              <div key={a.title} className="group relative overflow-hidden rounded-3xl bg-white/80 p-7">
                <Booti size={60} className={`mb-6 transition-transform duration-1000 group-hover:rotate-180 ${["text-terracotta", "text-sage-deep", "text-indigo", "text-[#a64f2c]"][i]}`} />
                <p className="font-display text-2xl text-indigo-deep">{a.title}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-text-muted">{a.text}</p>
              </div>
            ))}
          </div>

          <p className="mb-5 mt-16 type-eyebrow text-terracotta-deep">What we can help with</p>
          <div className="flex flex-wrap gap-3">
            {helpWith.map((h) => (
              <span key={h} className="rounded-full border border-indigo/15 bg-sand px-5 py-2.5 text-[15px] font-semibold text-indigo-deep">
                {h}
              </span>
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />

      <section className="bg-sand py-28 sm:py-32">
        <div className="mx-auto max-w-5xl px-6 sm:px-10">
          <Eyebrow>Questions</Eyebrow>
          <h2 className="mb-10 type-h2 text-indigo-deep">
            Good to <span className="italic text-sage-deep">know.</span>
          </h2>
          <FaqTabs />
        </div>
        <JsonLd
          data={{
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqCategories.flatMap((c) => c.items).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }}
        />
      </section>

      <FinalCta />
    </>
  );
}
