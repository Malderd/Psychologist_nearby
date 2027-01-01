import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";

const facts = [
  "Бесплатная диагностическая сессия",
  "Тесты PHQ-9 и GAD-7",
  "КПТ и нейроинтеграция",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-12 sm:gap-12 sm:px-6 sm:pt-14 sm:pb-16 md:pt-20 md:pb-24 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
        <div>
          <p
            className="rise text-[0.65rem] font-medium uppercase tracking-[0.18em] text-accent-soft sm:text-xs sm:tracking-[0.24em]"
            style={{ animationDelay: "0ms" }}
          >
            Психолог и нейротренер для женщин 40+
          </p>

          <h1
            className="rise mt-5 font-serif text-[2.1rem] leading-[1.08] tracking-[-0.01em] text-balance sm:mt-6 sm:text-5xl lg:text-[4.25rem] lg:leading-[1.04]"
            style={{ animationDelay: "80ms" }}
          >
            Сначала снимаем тревогу. Потом строим{" "}
            <em className="italic text-accent-soft">опору</em>.
          </h1>

          <p
            className="rise mt-6 max-w-xl text-[0.95rem] leading-relaxed text-primary-foreground/80 sm:mt-7 sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Помогаю справиться с тревожностью, эмоциональным выгоранием и
            ощущением, что потеряла себя. Бережно и в вашем темпе — без развала
            семьи, карьеры и всего, что нажито непосильным трудом.
          </p>

          <div
            className="rise mt-8 flex flex-col gap-4 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7"
            style={{ animationDelay: "240ms" }}
          >
            <ButtonLink href="#contacts" variant="light" className="w-full sm:w-auto">
              Записаться на сессию
            </ButtonLink>
            <ButtonLink
              href="/testing"
              variant="ghost"
              className="self-start text-primary-foreground hover:text-accent-soft"
            >
              Пройти диагностику <span aria-hidden>→</span>
            </ButtonLink>
          </div>

          <ul
            className="rise mt-9 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-primary-foreground/15 pt-6 text-[0.82rem] text-primary-foreground/70 sm:mt-11 sm:gap-x-7 sm:gap-y-2 sm:text-sm"
            style={{ animationDelay: "320ms" }}
          >
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>

        <div
          className="rise relative mx-auto w-full max-w-sm sm:max-w-md lg:mx-0 lg:justify-self-end"
          style={{ animationDelay: "200ms" }}
        >
          <div
            aria-hidden
            className="absolute -inset-2 rounded-[2rem] border border-accent-soft/25 sm:-inset-3 sm:rounded-[2.5rem]"
          />
          <div className="relative overflow-hidden rounded-[1.75rem] bg-surface-strong sm:rounded-[2.25rem]">
            <Image
              src="/images/portrait.jpg"
              alt="Наталья Паэглис — психолог и нейротренер"
              width={730}
              height={597}
              priority
              sizes="(min-width: 1024px) 420px, 90vw"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <p className="mt-5 flex items-baseline justify-between gap-4 text-sm text-primary-foreground/70">
            <span className="font-serif text-base text-primary-foreground">
              Наталья Паэглис
            </span>
            <span>частная практика</span>
          </p>
        </div>
      </div>
    </section>
  );
}
