import Link from "next/link";
import { Mail, MapPin, BookOpen, MessageCircle, Phone, LifeBuoy, ArrowUpRight } from "lucide-react";
import { InstagramIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { isLive, nav, site } from "@/lib/site";
import { MotifBorder, MotifField, TurtleMark, Watermark } from "@/components/ui/Motif";
import { NewsletterForm } from "@/components/ui/Forms";

const legal = [
  { href: "/privacy-policy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refund-policy", label: "Refund & Cancellation" },
];

export function Footer() {
  const wa = `https://wa.me/${site.contact.whatsapp}`;
  const socials = [
    { href: site.social.instagram, icon: InstagramIcon, label: "Instagram" },
    { href: site.social.linkedin, icon: LinkedinIcon, label: "LinkedIn" },
    { href: site.social.medium, icon: BookOpen, label: "Medium" },
  ].filter((s) => isLive(s.href));

  return (
    <footer data-nav-theme="dark" className="on-dark relative overflow-hidden bg-indigo-deep text-sand">
      <MotifBorder className="text-terracotta" />
      <MotifField color="#f5ecdf" opacity={0.04} />
      <div className="relative mx-auto max-w-7xl px-5 pb-28 pt-20 sm:px-10 sm:pb-10">
        {/* Closing line */}
        <div className="flex flex-col justify-between gap-8 border-b border-line-inverse pb-14 md:flex-row md:items-end">
          <p className="type-h2 max-w-2xl">
            Begin with <span className="italic text-peach">fifteen quiet minutes.</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/book?session=free-call" className="btn btn-primary">
              Book a free call <ArrowUpRight size={17} aria-hidden />
            </Link>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost text-sand">
              <MessageCircle size={17} aria-hidden /> WhatsApp us
            </a>
          </div>
        </div>

        <div className="grid gap-12 pt-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_1.3fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <TurtleMark size={42} className="text-sage" />
              <p className="font-display text-3xl font-semibold leading-none">
                dincharyaa<span className="text-terracotta">.</span>
              </p>
            </div>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-text-inverse-muted">
              A daily practice of <em className="font-display">svadhyaya</em>. Psychologist-written journals and online counselling — made in Lucknow, India.
            </p>
            {socials.length > 0 && (
              <ul className="mt-6 flex gap-3" aria-label="Social media">
                {socials.map(({ href, icon: Icon, label }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid h-11 w-11 place-items-center rounded-full border border-sand/15 transition-colors hover:border-terracotta hover:bg-terracotta"
                    >
                      <Icon size={18} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label="Footer">
            <p className="type-eyebrow mb-5 text-sage">Explore</p>
            <ul className="space-y-2.5 text-[15px] text-text-inverse-muted">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="transition-colors hover:text-peach">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/book" className="transition-colors hover:text-peach">
                  Book a session
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="type-eyebrow mb-5 text-sage">Reach us</p>
            <address className="space-y-3.5 text-[15px] not-italic text-text-inverse-muted">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex gap-2.5 hover:text-sand">
                <Phone size={17} aria-hidden className="mt-0.5 shrink-0 text-terracotta-soft" />
                {site.contact.phone} <span className="sr-only">(WhatsApp)</span>
              </a>
              <a href={`mailto:${site.contact.email}`} className="flex gap-2.5 text-[14px] [overflow-wrap:anywhere] hover:text-sand">
                <Mail size={17} aria-hidden className="mt-0.5 shrink-0 text-terracotta-soft" />
                {site.contact.email}
              </a>
              <p className="flex gap-2.5">
                <MapPin size={17} aria-hidden className="mt-0.5 shrink-0 text-terracotta-soft" />
                <span>
                  {site.contact.registeredOffice}
                  <span className="mt-1 block text-[13px] text-text-inverse-subtle">Online across India · in-person sessions coming soon</span>
                </span>
              </p>
            </address>
          </div>

          <div>
            <p className="type-eyebrow mb-5 text-sage">One page a week</p>
            <p className="mb-4 text-[15px] text-text-inverse-muted">Notes on mental fitness and Indian wisdom, straight to your inbox.</p>
            <NewsletterForm dark />
          </div>
        </div>

        {/* Crisis signpost — deliberately prominent on a mental-health site */}
        <div className="mt-14 flex flex-col gap-4 rounded-3xl border border-terracotta/30 bg-terracotta/10 p-5 sm:flex-row sm:items-center sm:p-6">
          <LifeBuoy size={26} aria-hidden className="shrink-0 text-peach" />
          <p className="text-[14.5px] leading-relaxed text-text-inverse-muted">
            <strong className="font-semibold text-sand">Not for emergencies.</strong> If you are in crisis or thinking about harming yourself, call{" "}
            <a href="tel:14416" className="font-semibold text-peach underline underline-offset-4">
              Tele-MANAS 14416
            </a>{" "}
            (free, 24×7) or go to your nearest hospital.
          </p>
        </div>

        <Watermark text={site.hindiName} align="middle" className="mx-auto mt-12 block w-[73vw] text-sand/[0.05] lg:w-[50rem]" />

        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-line-inverse pt-6 text-[13px] text-text-inverse-subtle sm:flex-row sm:items-center">
          <p>
            © 2026 {site.legalName}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-5">
            {legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-sand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
