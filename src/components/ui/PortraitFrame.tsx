import Image from "next/image";
import { site } from "@/lib/site";
import { Booti, MotifField } from "./Motif";
import { BrandMark } from "./BrandMark";

/**
 * Arched, block-print framed portrait. Shows the psychologist's photo when
 * `site.psychologist.photo` is set; until then, a printed monogram panel.
 */
export function PortraitFrame() {
  const p = site.psychologist;
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px]">
      <div className="absolute -inset-4 rounded-t-[999px] rounded-b-[40px] border border-dashed border-terracotta/40" />
      <div className="relative h-full overflow-hidden rounded-t-[999px] rounded-b-[36px] bg-indigo">
        {p.photo ? (
          <Image src={p.photo} alt={p.name} fill sizes="(max-width: 1024px) 90vw, 460px" className="object-cover object-top" priority />
        ) : (
          <div className="relative grid h-full place-items-center text-sand">
            <MotifField color="#f5ecdf" opacity={0.08} scale={1.2} />
            <div className="relative text-center">
              <Booti size={70} className="mx-auto text-terracotta-soft" />
              <p className="mt-4 font-display text-[120px] font-light leading-none tracking-tight">VS</p>
              <p className="font-hindi mt-2 text-2xl text-text-inverse-muted">विधानिका</p>
            </div>
          </div>
        )}
      </div>
      <div className="absolute bottom-4 left-1/2 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-full bg-sand/95 py-2.5 pl-2.5 pr-5 shadow-[0_20px_40px_-20px_rgba(20,28,58,0.5)] backdrop-blur">
        <BrandMark size={36} />
        <span className="text-[13px] font-bold leading-snug text-indigo-deep">
          {p.qualification}
          <span className="block font-semibold text-text-subtle">Counselling Psychologist</span>
        </span>
      </div>
    </div>
  );
}
