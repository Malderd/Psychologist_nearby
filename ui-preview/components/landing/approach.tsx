import Image from "next/image";
import { approach } from "@/lib/site";

export function Approach() {
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">
            Метод
          </p>
          <h2 className="mt-5 max-w-md font-serif text-3xl leading-tight text-balance sm:text-4xl">
            От путаницы к{" "}
            <em className="italic text-accent">живой опоре</em>
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Когнитивно-поведенческая терапия и методы нейроинтеграции работают
            вместе: сначала становится легче дышать, затем появляется
            направление.
          </p>

          <div className="mt-10 overflow-hidden rounded-[2rem] bg-background p-6">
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
              className="grid gap-3 border-t border-border py-7 sm:grid-cols-[3rem_1fr] sm:gap-6"
            >
              <span
                aria-hidden
                className="font-serif text-2xl text-accent sm:pt-0.5"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-serif text-2xl">{step.title}</h3>
                <p className="mt-2 max-w-lg text-base leading-relaxed text-muted-foreground">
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
