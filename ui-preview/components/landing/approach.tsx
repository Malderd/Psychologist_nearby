import Image from "next/image";
import { approach } from "@/lib/site";

export function Approach() {
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:gap-12 sm:px-6 sm:py-20 md:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.22em]">
            Метод
          </p>
          <h2 className="mt-4 max-w-md font-serif text-[1.65rem] leading-[1.15] text-balance sm:mt-5 sm:text-4xl sm:leading-tight">
            От путаницы к{" "}
            <em className="italic text-accent">живой опоре</em>
          </h2>
          <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted-foreground sm:mt-5 sm:text-base">
            Когнитивно-поведенческая терапия и методы нейроинтеграции работают
            вместе: сначала становится легче дышать, затем появляется
            направление.
          </p>

          <div className="mt-8 overflow-hidden rounded-[1.5rem] bg-background p-5 sm:mt-10 sm:rounded-[2rem] sm:p-6">
            <Image
              src="/images/tangle-line.png"
              alt="Линейная иллюстрация: спутанный клубок в голове превращается во цветущую ветвь"
              width={377}
              height={260}
              sizes="(min-width: 1024px) 360px, 80vw"
              className="h-auto w-full max-w-sm mix-blend-multiply"
            />
          </div>
        </div>

        <ol className="lg:pt-14">
          {approach.map((step, index) => (
            <li
              key={step.title}
              className="grid gap-2 border-t border-border py-6 sm:grid-cols-[3rem_1fr] sm:gap-6 sm:py-7"
            >
              <span
                aria-hidden
                className="font-serif text-xl text-accent sm:pt-0.5 sm:text-2xl"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-serif text-xl sm:text-2xl">{step.title}</h3>
                <p className="mt-2 max-w-lg text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
                  {step.text}
                </p>
              </div>
            </li>
          ))}
          <li className="border-t border-border" />
        </ol>
      </div>
    </section>
  );
}
