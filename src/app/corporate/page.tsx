import { pageMetadata } from "@/lib/seo";
import { Gift, Presentation, HeartHandshake, GraduationCap } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Eyebrow } from "@/components/ui/SplitReveal";
import { EnquiryForm } from "@/components/ui/Forms";
import { Booti, MotifField } from "@/components/ui/Motif";
import { Marquee } from "@/components/home/Marquee";

export const metadata = pageMetadata({
  title: "Corporate Mental Wellness Workshops & Gifting · Dincharyaa",
  description: "Mental fitness workshops, employee resilience programmes, school and college sessions, and hand-block printed journal hampers for corporate gifting — led by a counselling psychologist, in English or Hindi.",
  path: "/corporate",
});

const offers = [
  { icon: Gift, title: "Corporate gifting", text: "Hand-block printed journal hampers and wind-down kits — a festive gift that actually helps. Custom notes and branding on request.", tone: "bg-terracotta-cta" },
  { icon: Presentation, title: "Mental fitness workshops", text: "Interactive sessions on stress, burnout, emotional regulation and daily mental hygiene — in English or Hindi, online or on-site.", tone: "bg-indigo" },
  { icon: HeartHandshake, title: "Employee resilience programmes", text: "Multi-week cohorts that build habits, not just awareness — with journals, check-ins and access to counselling.", tone: "bg-sage-deep" },
  { icon: GraduationCap, title: "Schools & colleges", text: "Workshops for students on exam anxiety, focus and self-awareness — and sessions for teachers and parents.", tone: "bg-[#a64f2c]" },
];

const steps = ["Tell us about your team", "We design a programme or hamper", "We deliver — online, on-site or to every desk", "You get a short impact summary"];

export default function CorporatePage() {
  return (
    <>
      <PageHero crumb="Corporate" path="/corporate" hindiMeaning="saamuhik — together, as a group" facts={[{ label: "Formats", value: "Workshops · programmes · gifting" }, { label: "Delivery", value: "Online or on-site" }, { label: "Languages", value: "English or Hindi" }, { label: "For", value: "Companies, schools & colleges" }]} eyebrow="For organisations" title="A mentally fit team" accent="is a stronger one." hindi="सामूहिक" text="Workshops, resilience programmes and thoughtful gifting for companies, schools and institutions — rooted in Indian wisdom and led by a counselling psychologist." />

      <section className="bg-sand py-24 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 sm:grid-cols-2 sm:px-10">
          {offers.map(({ icon: Icon, title, text, tone }) => (
            <div key={title} className={`group relative overflow-hidden rounded-[32px] p-9 text-sand sm:p-11 ${tone}`}>
              <Booti size={160} className="absolute -bottom-12 -right-12 text-sand/10 transition-transform duration-[1.5s] group-hover:rotate-180" />
              <Icon size={30} />
              <p className="mt-10 font-display text-3xl">{title}</p>
              <p className="mt-3 max-w-md text-[16px] leading-relaxed text-sand">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <Marquee />

      <section className="relative overflow-hidden bg-beige py-28 sm:py-32">
        <MotifField className="text-indigo" opacity={0.04} />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-6 sm:px-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>How we work together</Eyebrow>
            <h2 className="type-h2 text-indigo-deep">
              Simple to start. <span className="italic text-terracotta">Built to last.</span>
            </h2>
            <ol className="mt-10 space-y-5">
              {steps.map((s, i) => (
                <li key={s} className="flex items-center gap-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-indigo-deep font-display text-lg text-sand">{i + 1}</span>
                  <span className="text-[17px] font-semibold text-indigo-deep">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-[32px] bg-sand p-7 sm:p-10">
            <p className="mb-6 font-display text-3xl text-indigo-deep">Send a bulk enquiry</p>
            <EnquiryForm type="corporate" />
          </div>
        </div>
      </section>
    </>
  );
}
