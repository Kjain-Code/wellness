import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { MoodPicker } from "@/components/home/MoodPicker";
import { NameStory } from "@/components/home/NameStory";
import { FitnessCompare } from "@/components/home/FitnessCompare";
import { SessionCards } from "@/components/home/SessionCards";
import { HowItWorks } from "@/components/home/HowItWorks";
import { MeetPsychologist } from "@/components/home/MeetPsychologist";
import { BreathWithTurtle } from "@/components/home/BreathWithTurtle";
import { Wisdom } from "@/components/home/Wisdom";
import { JournalsShowcase } from "@/components/home/JournalsShowcase";
import { ArticleList } from "@/components/home/Articles";
import { FinalCta } from "@/components/home/FinalCta";
import { Eyebrow, SplitReveal } from "@/components/ui/SplitReveal";
import { NewsletterForm } from "@/components/ui/Forms";

/**
 * Each section sits in its own Suspense boundary. Everything is still
 * server-rendered; the boundaries only let React hydrate the page in small,
 * interruptible chunks instead of one long main-thread task.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <div id="after-hero">
        <Marquee />
      </div>
      <Suspense>
        <MoodPicker />
      </Suspense>
      <Suspense>
        <NameStory />
      </Suspense>
      <Suspense>
        <FitnessCompare />
      </Suspense>

      <section className="bg-sand py-28 sm:py-36">
        <div className="mx-auto max-w-7xl px-5 sm:px-10">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow>Beyond the page</Eyebrow>
              <SplitReveal
                className="type-h2 text-indigo-deep"
                lines={["Counselling, for when", { text: "a journal isn't enough.", className: "italic text-terracotta" }]}
              />
            </div>
            <div className="max-w-sm">
              <p className="type-body text-text-muted">
                One-on-one online sessions with a counselling psychologist, in English or Hindi. Transparent fees — no surprises.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-terracotta/10 px-4 py-2 text-[13px] font-bold text-terracotta-deep">
                <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-terracotta" /> In-person in Lucknow — coming soon
              </span>
            </div>
          </div>
          <Suspense>
            <SessionCards />
          </Suspense>
        </div>
      </section>

      <Suspense>
        <HowItWorks />
      </Suspense>
      <MeetPsychologist />
      <Suspense>
        <BreathWithTurtle />
      </Suspense>
      <Suspense>
        <Wisdom />
      </Suspense>
      <Suspense>
        <JournalsShowcase />
      </Suspense>

      <section className="bg-sand py-28 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-10">
          <div className="mb-12 grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
            <div>
              <Eyebrow>From the journal</Eyebrow>
              <SplitReveal
                className="type-h2 text-indigo-deep"
                lines={["Notes on", { text: "the practice.", className: "italic text-sage-deep" }]}
              />
            </div>
            <div>
              <p className="type-body mb-4 text-text-muted">One page a week. Mental fitness and Indian wisdom, straight to your inbox.</p>
              <Suspense>
                <NewsletterForm />
              </Suspense>
            </div>
          </div>
          <Suspense>
            <ArticleList />
          </Suspense>
          <Link href="/awareness" className="mt-10 inline-flex items-center gap-2 font-semibold text-indigo-deep hover:text-terracotta-deep">
            All notes &amp; free resources <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </section>

      <Suspense>
        <FinalCta />
      </Suspense>
    </>
  );
}
