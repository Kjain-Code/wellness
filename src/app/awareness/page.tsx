import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import { Download, BookOpen } from "lucide-react";
import { isLive, site } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ArticleList } from "@/components/home/Articles";
import { Eyebrow } from "@/components/ui/SplitReveal";
import { NewsletterForm } from "@/components/ui/Forms";
import { Booti, MotifField } from "@/components/ui/Motif";
import { FinalCta } from "@/components/home/FinalCta";
import { FaqTabs } from "@/components/ui/FaqTabs";

export const metadata = pageMetadata({
  title: "Mental Fitness Notes & Indian Wisdom for a Steady Mind · Dincharyaa",
  description: "Short, practical notes on mental fitness, ideas from the Bhagavad Gita, Ayurveda and yoga for everyday stress, a weekly newsletter and seven days of free journal pages.",
  path: "/awareness",
});

const series = [
  { hi: "स्थितप्रज्ञ", en: "Sthitaprajna", text: "The Gita's picture of a steady mind — and what it looks like on a Monday morning." },
  { hi: "दिनचर्या", en: "Dincharya", text: "Ayurveda's daily rhythm, adapted into small routines for the mind." },
  { hi: "निष्काम कर्म", en: "Nishkama karma", text: "Working fully without clinging to outcomes — an old answer to modern burnout." },
  { hi: "प्राणायाम", en: "Pranayama", text: "Breath as the bridge between body and mind. Short practices you can do at your desk." },
];

export default function AwarenessPage() {
  return (
    <>
      <PageHero crumb="Awareness" path="/awareness" hindiMeaning="jagrukta — awareness" facts={[{ label: "Newsletter", value: "One page a week" }, { label: "Free resource", value: "7-evening journal (PDF)" }, { label: "Rooted in", value: "Gita · Ayurveda · Yoga" }]} eyebrow="Awareness" title="Notes on" accent="the practice." hindi="जागरूकता" text="Mental fitness, explained simply — and the Indian wisdom that has been teaching it for thousands of years." />

      <section className="bg-sand py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Eyebrow>From the journal</Eyebrow>
              <h2 className="type-h2 text-indigo-deep">Latest notes</h2>
            </div>
            {isLive(site.social.medium) && (
              <a href={site.social.medium} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-indigo-deep hover:text-terracotta-deep">
                <BookOpen size={18} aria-hidden /> Follow on Medium
              </a>
            )}
          </div>
          <ArticleList />
        </div>
      </section>

      <section data-nav-theme="dark" className="relative overflow-hidden bg-indigo-deep py-28 text-sand sm:py-32">
        <MotifField color="#f5ecdf" opacity={0.035} />
        <div className="relative mx-auto max-w-7xl px-6 sm:px-10">
          <Eyebrow light>Indian wisdom series</Eyebrow>
          <h2 className="mb-14 max-w-3xl type-h2">
            Old ideas, <span className="italic text-sage">for modern minds.</span>
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {series.map((s) => (
              <div key={s.en} className="group rounded-3xl border border-sand/10 bg-sand/[0.04] p-7 transition-colors duration-500 hover:bg-sand/[0.09]">
                <p className="font-hindi text-4xl text-terracotta-soft">{s.hi}</p>
                <p className="mt-2 font-display text-xl italic">{s.en}</p>
                <p className="mt-4 text-[15px] leading-relaxed text-text-inverse-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-beige py-28 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 sm:px-10 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[36px] bg-terracotta-cta p-10 text-sand sm:p-14">
            <Booti size={200} className="animate-spin-slow absolute -bottom-16 -right-16 text-sand/15" />
            <div className="relative flex items-end gap-4">
              <Image src="/resources/7-days-cover.jpg" alt="Cover of the 7 Days of Dincharyaa journal" width={520} height={738} className="w-[42%] -rotate-3 rounded-md shadow-[0_24px_40px_-18px_rgba(0,0,0,0.55)]" />
              <Image src="/resources/7-days-page.jpg" alt="An evening page from the journal" width={520} height={738} className="w-[42%] rotate-2 rounded-md shadow-[0_24px_40px_-18px_rgba(0,0,0,0.55)]" />
            </div>
            <p className="relative mt-8 flex items-center gap-3 font-display text-3xl leading-tight sm:text-4xl"><Download size={30} aria-hidden /> 7 Days of Dincharyaa</p>
            <p className="relative mt-3 max-w-sm text-sand/85">Seven guided evenings — inner weather, reflection and a Sanskrit word for each night. A free, printable A5 journal.</p>
          </div>
          <div>
            <Eyebrow>Free resource</Eyebrow>
            <h2 className="type-h2 text-indigo-deep">
              Try the practice <span className="italic text-terracotta">for a week.</span>
            </h2>
            <p className="mb-6 mt-5 max-w-md text-[16.5px] leading-relaxed text-text-muted">Enter your email to download the journal instantly. We&apos;ll also email you the link, along with our weekly note on mental fitness.</p>
            <NewsletterForm list="resource" cta="Get the journal" />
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
          <FaqTabs only={["mental-fitness", "indian-wisdom"]} initial="indian-wisdom" />
        </div>
      </section>

      <FinalCta />
    </>
  );
}

