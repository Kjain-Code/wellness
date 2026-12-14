import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { MotifField } from "@/components/ui/Motif";

export const metadata = pageMetadata({
  title: "Book an Online Counselling Session or Free Call · Dincharyaa",
  description: "Book a free 15-minute introductory call, a 50-minute online counselling session (student rate available) or a therapy session. Pick an open slot in the next two weeks — sessions are held on Google Meet.",
  path: "/book",
});

export default function BookPage() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-sand pb-28 pt-36 sm:pt-44">
      <MotifField className="text-indigo" opacity={0.035} />
      <div className="relative mx-auto max-w-7xl px-6 sm:px-10">
        <p className="mb-4 flex items-center gap-3 type-eyebrow text-terracotta-deep">
          <span className="h-px w-10 bg-current" /> Book a session
        </p>
        <h1 className="mb-12 max-w-3xl type-h1 text-indigo-deep">
          Fifteen quiet minutes <span className="italic text-terracotta">is all it takes to begin.</span>
        </h1>
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-indigo/5" />}>
          <BookingFlow />
        </Suspense>
      </div>
    </section>
  );
}
