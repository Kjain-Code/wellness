import Link from "next/link";
import { ArrowRight, GraduationCap, Languages, MapPin, ShieldCheck } from "lucide-react";
import { site } from "@/lib/site";
import { Eyebrow, MaskReveal } from "@/components/ui/SplitReveal";
import { PortraitFrame } from "@/components/ui/PortraitFrame";

export function MeetPsychologist() {
  const p = site.psychologist;
  return (
    <section className="relative overflow-hidden bg-sand py-28 sm:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <MaskReveal>
          <PortraitFrame />
        </MaskReveal>

        <div>
          <Eyebrow>The person behind the practice</Eyebrow>
          <blockquote className="type-quote text-indigo-deep">
            “Dincharyaa started as the journal I wished I could hand to every client at the end of a session —{" "}
            <span className="italic text-terracotta">something to hold the work between our meetings,</span> not replace it.”
          </blockquote>
          <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-text-muted">
            I grew up around block-printed dupattas and the wooden stamps my grandmother kept in an old tin. I wanted this practice to look like where it came from —
            because Indian design has always known how to sit with slowness, and that felt like the right home for a practice about paying attention.
          </p>
          <p className="mt-6 font-display text-xl italic text-indigo-deep">
            — {p.name}
            <span className="block font-sans text-[14px] not-italic text-text-subtle">{p.title}</span>
          </p>

          <ul className="mt-9 grid gap-3 sm:grid-cols-2">
            {[
              { icon: GraduationCap, text: p.qualification },
              { icon: ShieldCheck, text: "Practising Counselling Psychologist" },
              { icon: Languages, text: `Sessions in ${site.contact.languages}` },
              { icon: MapPin, text: "Based in Lucknow · online across India" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 rounded-2xl border border-indigo/10 bg-white/70 px-4 py-3.5 text-[14.5px] font-semibold text-indigo-deep">
                <Icon size={19} className="shrink-0 text-terracotta" /> {text}
              </li>
            ))}
          </ul>

          <Link href="/about" className="mt-9 inline-flex items-center gap-2 font-semibold text-indigo-deep underline-offset-4 hover:text-terracotta hover:underline">
            Read her story &amp; credentials <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
