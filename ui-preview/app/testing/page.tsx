import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TestFlow } from "@/components/testing/test-flow";

export const metadata: Metadata = {
  title: "Тестирование",
  description:
    "Диагностика по двум этапам: оценка симптомов депрессии (PHQ-9) и уровня тревожности (GAD-7). 15 вопросов, 10–15 минут.",
};

export default function TestingPage() {
  return (
    <>
      <SiteHeader />

      <main className="bg-surface">
        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto max-w-6xl px-6 pt-14 pb-16 md:pt-20 md:pb-20">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-accent-soft">
              Тестирование
            </p>
            <h1 className="mt-5 max-w-3xl font-serif text-[2.5rem] leading-[1.06] text-balance sm:text-5xl">
              Диагностика, которая показывает{" "}
              <em className="italic text-accent-soft">точку старта</em>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg">
              Два коротких опросника — PHQ-9 и GAD-7 — помогут оценить уровень
              тревоги и выгорания. Результат появится сразу после последнего
              вопроса.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-12 md:py-16">
          <TestFlow />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
