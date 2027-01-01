import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";

const facts = [
  "Бесплатная диагностическая сессия",
  "Тесты PHQ-9 и GAD-7",
  "КПТ и нейроинтеграция",
];

const ticker = [
  "Когнитивно-поведенческая терапия",
  "Нейроинтеграция",
  "Тревожность",
  "Выгорание",
  "Женщины 40+",
  "Онлайн-встречи",
  "Бережно",
  "В вашем темпе",
];

export function Hero() {
  return (
    <section className="bg-aurora grain relative isolate overflow-hidden text-primary-foreground">
      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-7xl items-center gap-12 px-5 pt-32 pb-16 sm:px-8 sm:pt-36 md:grid-cols-[1.08fr_0.92fr] md:gap-10 lg:gap-16 lg:pt-36 lg:pb-16">
        <div className="max-w-2xl">
          <p
            className="rise inline-flex items-center gap-2.5 rounded-full border border-primary-foreground/15 bg-primary-foreground/5 px-4 py-1.5 text-[0.56rem] font-semibold tracking-[0.14em] text-accent-soft text-balance uppercase backdrop-blur-sm sm:text-[0.68rem] sm:tracking-[0.22em]"
            style={{ animationDelay: "0ms" }}
          >
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-clay-soft shadow-[0_0_14px_3px_rgba(216,169,126,0.7)]"
            />
            Психолог и нейротренер · женщины 40+
          </p>

          <h1
            className="rise mt-5 font-serif text-[clamp(1.25rem,8.3vw,1.9rem)] leading-[1.06] font-medium tracking-[-0.02em] sm:mt-6 sm:text-[clamp(1.9rem,4.1vw,3.6rem)]"
            style={{ animationDelay: "90ms" }}
          >
            <span className="block">Сначала снимаем тревогу.</span>
            <span className="block text-gradient pr-2 font-normal italic">
              Потом строим опору.
            </span>
          </h1>

          <p
            className="rise mt-6 max-w-xl text-[0.98rem] leading-relaxed text-primary-foreground/75 sm:mt-7 sm:text-lg"
            style={{ animationDelay: "180ms" }}
          >
            Помогаю справиться с тревожностью, эмоциональным выгоранием и
            ощущением, что потеряла себя. Бережно и в вашем темпе — без развала
            семьи, карьеры и всего, что нажито непосильным трудом.
          </p>

          <div
            className="rise mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            style={{ animationDelay: "260ms" }}
          >
            <ButtonLink href="#contacts" variant="light" className="w-full sm:w-auto">
              Записаться на сессию
            </ButtonLink>
            <ButtonLink href="/testing" variant="glass" className="w-full sm:w-auto">
              Пройти диагностику
              <span aria-hidden className="text-base leading-none">↗</span>
            </ButtonLink>
          </div>

          <ul
            className="rise mt-10 flex flex-wrap gap-x-7 gap-y-2 border-t border-primary-foreground/12 pt-6 text-[0.82rem] text-primary-foreground/65 sm:mt-12 sm:text-sm"
            style={{ animationDelay: "340ms" }}
          >
            {facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2.5">
                <span aria-hidden className="size-1 rounded-full bg-accent-soft" />
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <figure
          className="rise relative mx-auto w-full max-w-[24rem] sm:max-w-[27rem] lg:mx-0 lg:justify-self-end"
          style={{ animationDelay: "220ms" }}
        >
          <div className="relative rounded-t-[15rem] rounded-b-[2.5rem] bg-gradient-to-b from-accent-soft/70 via-primary-foreground/15 to-transparent p-px shadow-[0_50px_90px_-45px_rgba(0,0,0,0.85)]">
            <div className="overflow-hidden rounded-t-[15rem] rounded-b-[2.45rem] bg-forest-mid">
              <Image
                src="/images/first.jpg"
                alt="Наталья Паэглис — психолог и нейротренер"
                width={730}
                height={597}
                priority
                sizes="(min-width: 1024px) 430px, (min-width: 640px) 432px, 88vw"
                className="aspect-[4/5] w-full object-cover object-[68%_50%]"
              />
            </div>
          </div>

          <div className="absolute -left-3 bottom-10 hidden items-center gap-4 rounded-2xl border border-primary-foreground/12 bg-forest-deep/80 px-4 py-3 shadow-[0_24px_50px_-25px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex lg:-left-12">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-clay/25 font-serif text-xl text-clay-soft italic">
              ✦
            </span>
            <span className="leading-tight whitespace-nowrap">
              <span className="block text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-primary-foreground/55">
                Диагностическая сессия
              </span>
              <span className="mt-1 block font-serif text-lg text-primary-foreground sm:text-xl">
                бесплатно · 20–30 минут
              </span>
            </span>
          </div>

          <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 text-sm text-primary-foreground/60">
            <span className="font-serif text-lg whitespace-nowrap text-primary-foreground">
              Наталья Паэглис
            </span>
            <span className="whitespace-nowrap">частная практика</span>
          </figcaption>
        </figure>
      </div>

      <div className="marquee relative z-10 border-t border-primary-foreground/10 py-4 sm:py-5">
        <div className="marquee-track items-center gap-8 pr-8 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-primary-foreground/45 sm:gap-10 sm:text-xs">
          {[...ticker, ...ticker].map((item, index) => (
            <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-8 sm:gap-10">
              {item}
              <span aria-hidden className="size-1 rounded-full bg-accent-soft/70" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
