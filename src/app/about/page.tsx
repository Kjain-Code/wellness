import { pageMetadata } from "@/lib/seo";
import { BookHeart, Leaf, Users, Video, GraduationCap, ShieldCheck, Languages, Stethoscope } from "lucide-react";
import { site } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { PortraitFrame } from "@/components/ui/PortraitFrame";
import { Eyebrow, MaskReveal, SplitReveal } from "@/components/ui/SplitReveal";
import { CertificateGallery } from "@/components/ui/CertificateGallery";
import { MotifField, TurtleMark } from "@/components/ui/Motif";
import { FinalCta } from "@/components/home/FinalCta";
import { Marquee } from "@/components/home/Marquee";

export const metadata = pageMetadata({
  title: `About ${site.psychologist.name}, Counselling Psychologist · Dincharyaa`,
  description: `Meet ${site.psychologist.name} (${site.psychologist.qualification}), counselling psychologist and founder of Dincharyaa — her story, clinical training, certificates and why the practice blends psychology with Indian wisdom.`,
  path: "/about",
});

const pillars = [
  { icon: BookHeart, title: "Culturally rooted journals", text: "Prompts in Hindi, Hinglish and English that speak to Indian lived experience — joint families, caregiving, societal pressure — drawing on the Gita's teachings of duty, detachment from outcomes and steadiness of mind (sthitaprajna)." },
  { icon: Video, title: "Online counselling & therapy", text: "Direct access to a qualified counselling psychologist, online, in your language — ethically practised and transparently priced." },
  { icon: Leaf, title: "Skill-building, before breakdown", text: "Practical routines for resilience, stress tolerance and emotional regulation — daily mental hygiene, so support doesn't wait for a crisis." },
  { icon: Users, title: "A community for every generation", text: "Spaces for Gen Z, working professionals and seniors seeking companionship and meaning after retirement." },
];

const credentials = [
  { icon: GraduationCap, title: site.psychologist.qualification, text: "Postgraduate training in clinical psychology." },
  { icon: ShieldCheck, title: "Practising Counselling Psychologist", text: "Psychological assessment, stress management and therapeutic intervention." },
  { icon: Languages, title: "English & Hindi", text: "Sessions in the language you think and feel in." },
  { icon: Stethoscope, title: "Ethical, confidential care", text: "What you share stays between us, within professional and legal limits." },
];

export default function AboutPage() {
  const p = site.psychologist;
  return (
    <>
      <PageHero crumb="About" path="/about" hindiMeaning="svadhyaya — self-study" facts={[{ label: "Founder", value: p.name }, { label: "Qualification", value: p.qualification }, { label: "Based in", value: site.contact.city }, { label: "Sessions in", value: site.contact.languages }]} eyebrow="About Dincharyaa" title="A practice about" accent="paying attention." hindi="स्वाध्याय" text="Modern clinical psychology, the rhythm of Ayurvedic dincharya and the steadiness of the Bhagavad Gita — brought together to make mental fitness a daily habit." />

      <section className="bg-sand py-28 sm:py-36">
        <div className="mx-auto grid max-w-7xl items-start gap-16 px-6 sm:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <div className="lg:sticky lg:top-32">
            <MaskReveal>
              <PortraitFrame />
            </MaskReveal>
          </div>
          <div className="space-y-7 text-[17px] leading-[1.8] text-ink/75">
            <Eyebrow>Her story</Eyebrow>
            <SplitReveal
              className="type-h2 text-indigo-deep"
              lines={["Hello, I'm", { text: `${p.firstName}.`, className: "italic text-terracotta" }]}
            />
            <p>
              I&apos;m a counselling psychologist, and Dincharyaa started as the journal I wished I could hand to every client at the end of a session — something to hold
              the work between our meetings, not replace it.
            </p>
            <p>
              I grew up around textiles — the block-printed dupattas, the wooden stamps my grandmother kept in an old tin — and I wanted this brand to look like where it
              came from, not like a wellness app. Indian design has always known how to sit with slowness. That felt like the right home for a practice about paying
              attention.
            </p>
            <p>
              In my work I kept seeing the same thing: people in India invest willingly in gym memberships and skincare, yet a therapy session is often seen as
              expensive, or as &ldquo;just talking&rdquo;. Most tools on offer are translations of Western templates that miss our realities — joint families,
              caregiving across generations, exam pressure, the weight of what people will say.
            </p>
            <p>
              Today, Dincharyaa is both a small journal studio and my counselling practice — a daily-page version of the work, and a session-length version of it, for
              whichever one you need this week.
            </p>
            <p className="font-display text-2xl italic text-indigo-deep">— {p.name}</p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-beige py-28 sm:py-32">
        <MotifField className="text-indigo" opacity={0.04} />
        <div className="relative mx-auto max-w-7xl px-6 sm:px-10">
          <Eyebrow>Credentials</Eyebrow>
          <h2 className="mb-12 type-h2 text-indigo-deep">
            Trained, qualified, <span className="italic text-sage-deep">and listening.</span>
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {credentials.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-3xl bg-white/80 p-7">
                <Icon className="text-terracotta" size={28} />
                <p className="mt-5 font-display text-xl text-indigo-deep">{title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-text-muted">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="mb-6 type-eyebrow text-terracotta-deep">Training &amp; clinical exposure</p>
              <ol className="relative space-y-7 border-l border-indigo/15 pl-7">
                {p.training.map((t) => (
                  <li key={t.title + t.year} className="relative">
                    <span className="absolute -left-[34px] top-1.5 h-3 w-3 rotate-45 bg-terracotta" />
                    <p className="text-[12px] font-bold tracking-[0.16em] text-sage-deep">{t.year}</p>
                    <p className="mt-1 font-display text-xl text-indigo-deep">{t.title}</p>
                    <p className="mt-1 text-[14.5px] leading-relaxed text-text-muted">{t.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            {p.certificates.length > 0 && (
              <div>
                <p className="mb-6 type-eyebrow text-terracotta-deep">Certificates · tap to view</p>
                <CertificateGallery items={p.certificates} />
              </div>
            )}
          </div>
        </div>
      </section>

      <section data-nav-theme="dark" className="bg-indigo-deep py-28 text-sand sm:py-36">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 sm:px-10 lg:grid-cols-2">
          <div>
            <Eyebrow light>Mission</Eyebrow>
            <p className="type-quote">
              To shift mental healthcare from an <span className="italic text-terracotta-soft">illness you treat</span> to a{" "}
              <span className="italic text-sage">fitness you practise</span> — accessible, affordable and culturally familiar.
            </p>
          </div>
          <div>
            <Eyebrow light>Vision</Eyebrow>
            <p className="type-quote">
              A resilient, mentally fit India, where a daily check-in with your mind is as normal as a morning walk.
            </p>
          </div>
        </div>
        <div className="mx-auto mt-20 grid max-w-7xl gap-px overflow-hidden rounded-[32px] bg-sand/10 px-0 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-indigo-deep p-8">
              <Icon className="text-terracotta-soft" size={28} />
              <p className="mt-5 font-display text-2xl">{title}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-text-inverse-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-sand py-28 sm:py-36">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 sm:px-10 md:grid-cols-[auto_1fr]">
          <div className="grid h-56 w-56 place-items-center rounded-full bg-sage/25 sm:h-72 sm:w-72">
            <TurtleMark size={170} className="animate-float text-sage-deep" />
          </div>
          <div>
            <Eyebrow>Why the turtle</Eyebrow>
            <h2 className="type-h2 text-indigo-deep">
              Slow, steady, <span className="italic text-terracotta">at home in itself.</span>
            </h2>
            <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-text-muted">
              <p>
                The turtle carries its home wherever it goes — a reminder that steadiness is something we can build inside ourselves. It doesn&apos;t rush, yet it
                travels oceans. It breathes slowly, and lives long.
              </p>
              <p>
                In Indian thought, the turtle drawing in its limbs is the image of a mind that can withdraw from the noise and return to itself. That is what mental
                fitness feels like: not never being shaken, but always finding your way back.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Marquee dark />
      <FinalCta />
    </>
  );
}
