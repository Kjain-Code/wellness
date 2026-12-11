import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, Languages, QrCode, Scroll, Stamp, Sunrise, PenLine } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { JournalsShowcase } from "@/components/home/JournalsShowcase";
import { Eyebrow } from "@/components/ui/SplitReveal";
import { MotifField } from "@/components/ui/Motif";
import { FinalCta } from "@/components/home/FinalCta";
import { FaqTabs } from "@/components/ui/FaqTabs";

export const metadata = pageMetadata({
  title: "Guided Journals in Hindi & English, Written by a Psychologist · Dincharyaa",
  description: "Handbound, hand-block printed guided journals written by a counselling psychologist — in Hindi, Hinglish and English, rooted in dincharya and the Bhagavad Gita. Launching soon.",
  path: "/journals",
});

const features = [
  { icon: PenLine, title: "Written by a psychologist", text: "Prompts closer to a counselling session than a stationery aisle — built around svadhyaya, the practice of observing your own patterns without judgment." },
  { icon: Languages, title: "Hindi, Hinglish & English", text: "Designed from the ground up for Indian lives — family dynamics, caregiving, societal pressure — not translated from a Western template." },
  { icon: Scroll, title: "Rooted in the Gita", text: "Teachings on duty, detachment from outcomes and a steady mind (sthitaprajna) to help with stress, burnout and life transitions." },
  { icon: Sunrise, title: "Timed like a dincharya", text: "Morning grounding, growth work and evening wind-down — each journal fits a moment of your daily rhythm." },
  { icon: QrCode, title: "QR audio prompts", text: "Scan a page to hear a short guided prompt — a voice to sit with you on the harder days." },
  { icon: Stamp, title: "Handbound, block printed", text: "Indigo block print, undyed linen and terracotta dabu — tactile, ink-friendly paper made to be used every day." },
];

export default function JournalsPage() {
  return (
    <>
      <PageHero crumb="Journals" path="/journals" hindiMeaning="dincharya — the conduct of the day" facts={[{ label: "The collection", value: "Root · Bloom · Ember" }, { label: "Languages", value: "Hindi, Hinglish & English" }, { label: "Made", value: "Handbound, block printed" }, { label: "Status", value: "Launching soon" }]} eyebrow="The journal collection · launching soon" title="One page a day." accent="That's the practice." hindi="दिनचर्या" text="Ten quiet minutes with a pen, before the day gets away from you. Three journals for three moments of the day." />
      <JournalsShowcase heading={false} />

      <section className="relative overflow-hidden bg-sand py-28 sm:py-32">
        <MotifField className="text-indigo" opacity={0.04} />
        <div className="relative mx-auto max-w-7xl px-6 sm:px-10">
          <Eyebrow>What makes them different</Eyebrow>
          <h2 className="mb-14 max-w-3xl type-h2 text-indigo-deep">
            Not a diary. <span className="italic text-terracotta">A daily practice.</span>
          </h2>
          <div className="grid gap-px overflow-hidden rounded-[32px] bg-indigo/10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="group bg-sand p-8 transition-colors duration-500 hover:bg-white">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-beige text-terracotta transition-transform duration-500 group-hover:-rotate-6">
                  <Icon size={24} />
                </span>
                <p className="mt-6 font-display text-2xl text-indigo-deep">{title}</p>
                <p className="mt-3 text-[15.5px] leading-relaxed text-text-muted">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-[32px] bg-indigo-deep p-8 text-sand sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="font-display text-2xl">Gifting journals to your team?</p>
              <p className="mt-1 text-text-inverse-muted">Custom corporate hampers with journals and wellness kits.</p>
            </div>
            <Link href="/corporate" className="btn btn-primary">
              Corporate gifting <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-sand py-24 sm:py-28">
        <div className="mx-auto max-w-5xl px-6 sm:px-10">
          <p className="mb-5 flex items-center gap-3 type-eyebrow text-terracotta-deep">
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-current" /> Questions
          </p>
          <h2 className="mb-10 type-h2 text-indigo-deep">
            Good to <span className="italic text-sage-deep">know.</span>
          </h2>
          <FaqTabs only={["journals"]} />
        </div>
      </section>

      <FinalCta title="Journalling is maintenance." accent="Counselling is repair." text="Most people need both, at different times. If this week calls for more than a page, start with a free 15-minute call." />
    </>
  );
}
