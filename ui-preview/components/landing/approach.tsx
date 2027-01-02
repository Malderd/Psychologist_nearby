import Image from "next/image";
import { approach } from "@/lib/site";
import { SectionLabel } from "@/components/ui/section-label";

export function Approach() {
  return (
    <section className="bg-deep grain relative isolate overflow-hidden text-primary-foreground">
      <div className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
        <div className="grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10 lg:gap-20">
          <div className="reveal">
            <SectionLabel tone="onDark">Метод</SectionLabel>
            <h2 className="mt-5 font-serif text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.05] font-medium tracking-[-0.015em] text-balance">
              От путаницы к{" "}
              <em className="text-gradient pr-1.5 italic">живой опоре</em>
            </h2>
            <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-primary-foreground/70 sm:text-[1.05rem]">
              Когнитивно-поведенческая терапия и методы нейроинтеграции работают
              вместе: сначала становится легче дышать, затем появляется
              направление.
            </p>

            <div className="relative mt-10">
              <div className="overflow-hidden rounded-[2.25rem] border border-primary-foreground/10 shadow-[0_50px_90px_-45px_rgba(0,0,0,0.9)]">
                <Image
                  src="/images/second.jpg"
                  alt="Наталья Паэглис — психолог и нейротренер"
                  width={632}
                  height={479}
                  sizes="(min-width: 1024px) 460px, (min-width: 768px) 40vw, 88vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <p className="absolute right-2 bottom-4 hidden max-w-[12rem] rounded-2xl border border-primary-foreground/12 bg-forest-deep/80 px-4 py-3 text-xs leading-snug text-primary-foreground/75 shadow-[0_24px_50px_-25px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:block md:bottom-6 lg:bottom-8 lg:-right-8 lg:max-w-[15rem] lg:px-5 lg:py-4 lg:text-sm">
                <span className="block font-serif text-lg text-primary-foreground lg:text-2xl">
                  Сначала — тишина.
                </span>
                Потом — ясность и опора.
              </p>
            </div>
          </div>

          <ol className="flex flex-col gap-4 lg:pt-24">
            {approach.map((step, index) => (
              <li
                key={step.title}
                className="reveal group relative overflow-hidden rounded-[1.75rem] border border-primary-foreground/10 bg-gradient-to-br from-primary-foreground/[0.08] to-primary-foreground/[0.02] p-6 transition-colors duration-500 hover:border-accent-soft/40 sm:p-8"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full bg-accent/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="relative flex items-baseline justify-between gap-4">
                  <span
                    aria-hidden
                    className="font-serif text-4xl leading-none text-accent-soft/70 italic sm:text-5xl"
                  >
                    0{index + 1}
                  </span>
                  <span
                    aria-hidden
                    className="h-px flex-1 bg-gradient-to-r from-primary-foreground/15 to-transparent"
                  />
                </div>
                <h3 className="relative mt-4 font-serif text-2xl leading-tight sm:text-[1.9rem]">
                  {step.title}
                </h3>
                <p className="relative mt-3 max-w-xl text-[0.95rem] leading-relaxed text-primary-foreground/70 sm:text-base">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
