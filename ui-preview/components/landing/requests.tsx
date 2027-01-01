import { requests } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";

export function Requests() {
  return (
    <section id="requests" className="bg-paper scroll-mt-24">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
        <div className="reveal flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <SectionLabel>Запросы</SectionLabel>
            <h2 className="mt-5 font-serif text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.05] font-medium tracking-[-0.015em] text-balance">
              С чем приходят
            </h2>
            <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground sm:text-[1.05rem]">
              Если узнаёте себя хотя бы в одном пункте — это уже повод поговорить
              со специалистом. Приходить «с готовым запросом» не обязательно.
            </p>
          </div>
          <ButtonLink href="#contacts" variant="primary" className="self-start lg:self-auto">
            Обсудить свой запрос
            <span aria-hidden className="text-base leading-none">→</span>
          </ButtonLink>
        </div>

        <ul className="reveal mt-12 grid gap-3 sm:mt-14 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {requests.map((request) => (
            <li
              key={request.title}
              className="group relative overflow-hidden rounded-[1.5rem] border border-foreground/8 bg-paper/60 p-5 transition-all duration-500 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-paper hover:shadow-[var(--shadow-card)] sm:p-6"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-accent/0 via-accent/60 to-clay/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <h3 className="font-serif text-xl leading-snug text-balance sm:text-[1.4rem]">
                {request.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {request.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
