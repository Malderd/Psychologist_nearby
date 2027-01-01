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
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-14 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
        <div>
          <p
            className="rise text-xs font-medium uppercase tracking-[0.24em] text-accent-soft"
            style={{ animationDelay: "0ms" }}
          >
            Психолог и нейротренер для женщин 40+
          </p>

          <h1
            className="rise mt-6 font-serif text-[2.65rem] leading-[1.04] tracking-[-0.01em] text-balance sm:text-6xl lg:text-[4.25rem]"
            style={{ animationDelay: "80ms" }}
          >
            Сначала снимаем тревогу. Потом строим{" "}
            <em className="italic text-accent-soft">опору</em>.
          </h1>

          <p
            className="rise mt-7 max-w-xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Помогаю справиться с тревожностью, эмоциональным выгоранием и
            ощущением, что потеряла себя. Бережно и в вашем темпе — без развала
            семьи, карьеры и всего, что нажито непосильным трудом.
          </p>

          <div
            className="rise mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            style={{ animationDelay: "240ms" }}
          >
            <ButtonLink href="#contacts" variant="light">
              Записаться на сессию
            </ButtonLink>
            <ButtonLink
              href="/testing"
              variant="ghost"
              className="text-primary-foreground hover:text-accent-soft"
            >
              Пройти диагностику <span aria-hidden>→</span>
            </ButtonLink>
          </div>

          <ul
            className="rise mt-11 flex flex-wrap gap-x-7 gap-y-2 border-t border-primary-foreground/15 pt-6 text-sm text-primary-foreground/70"
            style={{ animationDelay: "320ms" }}
          >
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>

        <div
          className="rise relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end"
          style={{ animationDelay: "200ms" }}
        >
          <div
            aria-hidden
            className="absolute -inset-3 rounded-[2.5rem] border border-accent-soft/25"
          />
          <div className="relative overflow-hidden rounded-[2.25rem] bg-surface-strong">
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
