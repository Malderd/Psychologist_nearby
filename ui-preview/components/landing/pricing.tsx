import { pricing } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pricing() {
  return (
    <section id="price" className="scroll-mt-24 border-b border-border">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">
            Стоимость
          </p>
          <h2 className="mt-5 font-serif text-3xl leading-tight text-balance sm:text-4xl">
            Начать можно с бесплатной встречи
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            Диагностическая сессия ни к чему не обязывает: на ней мы знакомимся,
            разбираем запрос и решаем, подходит ли вам формат работы.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {pricing.map((plan) => (
            <article
              key={plan.name}
              className={cn(
                "flex flex-col rounded-[2rem] border p-8",
                plan.featured
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-serif text-2xl leading-tight">{plan.name}</h3>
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

              <p className="mt-7 font-serif text-4xl">{plan.price}</p>

              <p
                className={cn(
                  "mt-4 flex-1 text-sm leading-relaxed",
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
                className="mt-8 w-full"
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
