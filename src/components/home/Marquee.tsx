import { Booti } from "@/components/ui/Motif";

const items = [
  { en: "Dincharya", hi: "दिनचर्या" },
  { en: "Svadhyaya", hi: "स्वाध्याय" },
  { en: "Sthitaprajna", hi: "स्थितप्रज्ञ" },
  { en: "Ten quiet minutes", hi: "" },
  { en: "English & Hindi", hi: "" },
  { en: "Small. Repeatable. Daily.", hi: "" },
];

export function Marquee({ dark = false }: { dark?: boolean }) {
  const row = [...items, ...items];
  return (
    <div className={dark ? "overflow-hidden bg-indigo-deep py-6 text-sand" : "overflow-hidden border-y border-indigo/10 bg-beige py-6 text-indigo-deep"}>
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
        {row.map((it, i) => (
          <div key={i} className="flex items-center gap-10">
            <span className="flex items-baseline gap-3 font-display text-3xl font-light italic sm:text-4xl">
              {it.en}
              {it.hi && <span className="font-hindi not-italic text-terracotta">{it.hi}</span>}
            </span>
            <Booti size={26} className="text-sage-deep" />
          </div>
        ))}
      </div>
    </div>
  );
}
