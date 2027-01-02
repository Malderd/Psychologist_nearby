import { pricing } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";
import { cn } from "@/lib/utils";

export function Pricing() {
  return (
    <section id="price" className="bg-paper scroll-mt-24">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
        <div className="reveal max-w-2xl">
          <SectionLabel>Стоимость</SectionLabel>
          <h2 className="mt-5 font-serif text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.05] font-medium tracking-[-0.015em] text-balance">
            Начать можно с{" "}
            <em className="text-accent italic">бесплатной встречи</em>
          </h2>
          <p className="mt-5 text-[0.98rem] leading-relaxed text-muted-foreground sm:text-[1.05rem]">
            Диагностическая сессия ни к чему не обязывает: на ней мы знакомимся,
            разбираем запрос и решаем, подходит ли вам формат работы.
          </p>
        </div>

        <div className="reveal mt-12 grid grid-cols-1 gap-4 sm:mt-14 sm:gap-5 md:grid-cols-3 md:gap-3 lg:gap-5">
          {pricing.map((plan) => (
            <article
              key={plan.name}
              className={cn(
                "relative flex min-w-0 flex-col overflow-hidden rounded-[2rem] p-6 transition-transform duration-500 hover:-translate-y-1 sm:p-8 md:p-5 lg:p-7 xl:p-8",
                plan.featured
                  ? "bg-aurora grain text-primary-foreground shadow-[var(--shadow-soft)] lg:-mt-4 lg:mb-4"
                  : "border border-foreground/8 bg-paper/70 shadow-[var(--shadow-card)]",
              )}
            >
              {plan.featured && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-accent/25 blur-3xl"
                />
              )}

              {plan.featured && (
                <span className="relative mb-3 inline-flex w-fit items-center rounded-full bg-gradient-to-r from-clay-soft to-clay px-3 py-1 text-[0.62rem] font-semibold tracking-[0.16em] text-forest-deep uppercase">
                  Популярно
                </span>
              )}

              <h3 className="relative font-serif text-2xl leading-tight text-balance sm:text-[1.7rem] md:text-xl lg:text-[1.5rem] xl:text-[1.7rem]">
                {plan.name}
              </h3>

              <p
                className={cn(
                  "relative mt-2 text-sm",
                  plan.featured
                    ? "text-primary-foreground/65"
                    : "text-muted-foreground",
                )}
              >
                {plan.duration}
              </p>

              <p className="relative mt-6 font-serif text-4xl leading-none tracking-[-0.01em] sm:mt-8 sm:text-[2.9rem] md:mt-5 md:text-[2rem] lg:mt-7 lg:text-[2.4rem] xl:text-[2.9rem]">
                {plan.price}
              </p>

              <p
                className={cn(
                  "relative mt-4 flex-1 text-sm leading-relaxed lg:text-[0.95rem]",
                  plan.featured
                    ? "text-primary-foreground/75"
                    : "text-muted-foreground",
                )}
              >
                {plan.description}
              </p>

              <ButtonLink
                href="#contacts"
                variant={plan.featured ? "light" : "outline"}
                className="relative mt-6 w-full lg:mt-8"
              >
                {plan.featured ? "Записаться на консультацию" : "Записаться"}
              </ButtonLink>
            </article>
          ))}
        </div>

        <p className="reveal mt-8 text-sm text-muted-foreground">
          Формат: онлайн-встречи в удобном для вас мессенджере · время
          согласовываем после знакомства.
        </p>
      </div>
    </section>
  );
}
