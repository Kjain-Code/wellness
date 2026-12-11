import { pageMetadata } from "@/lib/seo";
import { Mail, MapPin, MessageCircle, Clock } from "lucide-react";
import { site } from "@/lib/site";
import { InstagramIcon } from "@/components/ui/BrandIcons";
import { PageHero } from "@/components/ui/PageHero";
import { EnquiryForm } from "@/components/ui/Forms";
import { MotifField } from "@/components/ui/Motif";

export const metadata = pageMetadata({
  title: "Contact Dincharyaa Mind Wellness, Lucknow",
  description: "Write to Dincharyaa Mind Wellness, Lucknow — enquiries by form, WhatsApp or email. Online sessions in English and Hindi.",
  path: "/contact",
});

export default function ContactPage() {
  const wa = `https://wa.me/${site.contact.whatsapp}`;
  const cards = [
    { icon: MessageCircle, title: "WhatsApp", text: `${site.contact.phone} · quickest way to reach us`, href: wa, cta: "Start a chat" },
    { icon: Mail, title: "Email", text: site.contact.email, href: `mailto:${site.contact.email}`, cta: "Write to us" },
    { icon: InstagramIcon, title: "Instagram", text: "@dincharyaamindwellness · notes, practices and updates", href: site.social.instagram, cta: "Follow us" },
    { icon: Clock, title: "Session hours (IST)", text: "Mon–Wed 11 AM–7 PM · Fri–Sun 9 AM–5 PM · Thu closed" },
    { icon: MapPin, title: "Lucknow", text: `${site.contact.registeredOffice}. In-person sessions coming soon.` },
  ];

  return (
    <>
      <PageHero crumb="Contact" path="/contact" hindiMeaning="namaste — I bow to you" facts={[{ label: "We reply", value: "Within one working day" }, { label: "Mon – Wed", value: "11 AM – 7 PM" }, { label: "Fri – Sun", value: "9 AM – 5 PM" }, { label: "Thursday", value: "Closed" }]} eyebrow="Contact" title="Say hello." accent="We're listening." hindi="नमस्ते" text="Questions about sessions, journals or workshops? Write to us — we reply within one working day." />
      <section className="relative overflow-hidden bg-sand py-24 sm:py-28">
        <MotifField className="text-indigo" opacity={0.035} />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 sm:px-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-4">
            {cards.map(({ icon: Icon, title, text, href, cta }) => (
              <div key={title} className="flex gap-5 rounded-3xl border border-indigo/10 bg-white/80 p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-beige text-terracotta">
                  <Icon size={22} />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xl text-indigo-deep">{title}</p>
                  <p className="mt-1 break-words text-[15px] text-text-muted">{text}</p>
                  {href && (
                    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="mt-2 inline-block text-[14px] font-bold text-terracotta hover:underline">
                      {cta} →
                    </a>
                  )}
                </div>
              </div>
            ))}
            <p className="rounded-3xl bg-terracotta/10 p-6 text-[14.5px] leading-relaxed text-ink/75">
              <b className="text-terracotta">Not for emergencies.</b> If you or someone you know is in crisis, please call Tele-MANAS on <b>14416</b> (free, 24×7) or go to the
              nearest hospital.
            </p>
          </div>
          <div className="rounded-[32px] bg-white/80 p-7 sm:p-10">
            <p className="mb-6 font-display text-3xl text-indigo-deep">Send us a message</p>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
