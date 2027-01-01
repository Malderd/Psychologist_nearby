import { pricing } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pricing() {
  return (
    <section id="price" className="scroll-mt-24 border-b border-border">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 md:py-28">
        <div className="max-w-2xl">
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.22em]">
            Стоимость
          </p>
          <h2 className="mt-4 font-serif text-[1.65rem] leading-[1.15] text-balance sm:mt-5 sm:text-4xl sm:leading-tight">
            Начать можно с бесплатной встречи
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted-foreground sm:mt-5 sm:text-base">
            Диагностическая сессия ни к чему не обязывает: на ней мы знакомимся,
            разбираем запрос и решаем, подходит ли вам формат работы.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-6 lg:grid-cols-3">
          {pricing.map((plan) => (
            <article
              key={plan.name}
              className={cn(
                "flex min-w-0 flex-col rounded-[1.5rem] border p-5 sm:rounded-[2rem] sm:p-8",
                plan.featured
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <h3 className="font-serif text-xl leading-tight sm:text-2xl">
                  {plan.name}
                </h3>
                {plan.featured && (
                  <span className="shrink-0 rounded-full bg-clay px-3 py-1 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-background">
                    Популярно
                  </span>
                )}
              </div>

              <p
                className={cn(
                  "mt-3 text-sm",
                  plan.featured
                    ? "text-primary-foreground/65"
                    : "text-muted-foreground",
                )}
              >
                {plan.duration}
              </p>

              <p className="mt-5 font-serif text-3xl sm:mt-7 sm:text-4xl">
                {plan.price}
              </p>

              <p
                className={cn(
                  "mt-3 flex-1 text-sm leading-relaxed sm:mt-4",
                  plan.featured
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground",
                )}
              >
                {plan.description}
              </p>

              <ButtonLink
                href="#contacts"
                variant={plan.featured ? "light" : "outline"}
                className="mt-6 w-full sm:mt-8"
              >
                {plan.featured ? "Записаться на консультацию" : "Записаться"}
              </ButtonLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
