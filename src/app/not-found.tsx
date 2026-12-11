import type { Metadata } from "next";
import Link from "next/link";
import { TurtleMark } from "@/components/ui/Motif";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section data-nav-theme="dark" className="hero-poster grid min-h-screen place-items-center px-6 text-center text-sand">
      <div>
        <TurtleMark size={90} className="mx-auto animate-float text-sage" />
        <p className="type-eyebrow mt-8 text-peach">Error 404</p>
        <h1 className="type-h1 mt-4">This page swam away.</h1>
        <p className="type-lead mx-auto mt-5 text-text-inverse-muted">Slow and steady — let&apos;s get you back to shore.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/book?session=free-call" className="btn btn-ghost text-sand">
            Book a free call
          </Link>
        </div>
      </div>
    </section>
  );
}
