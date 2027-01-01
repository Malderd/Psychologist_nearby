import { interpret, maxScoreFor, tests } from "@/lib/tests";
import { demoResults } from "@/lib/account";
import { ButtonLink } from "@/components/ui/button";
import { Panel, StatusChip } from "@/components/account/panel";

export function ResultsTab() {
  const results = demoResults.flatMap((result) => {
    const test = tests.find((item) => item.id === result.testId);
    if (!test) return [];
    return [{ ...result, test }];
  });

  const lastDate = demoResults[0]?.date ?? "";

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {results.map(({ test, score, date }) => {
          const max = maxScoreFor(test);
          const interpretation = interpret(test, score);
          const percent = Math.round((score / max) * 100);
          const needsSpecialist = !/^Тренер работает$/.test(
            interpretation.recommendation,
          );

          return (
            <Panel key={test.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="font-serif text-xl leading-tight sm:text-2xl">
                  {test.shortTitle}
                </h2>
                <span className="text-xs text-muted-foreground">{date}</span>
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {test.title.split("(")[0].trim()}
              </p>

              <p className="mt-5 font-serif text-4xl sm:mt-6 sm:text-5xl">
                {score}
                <span className="ml-2 font-sans text-base text-muted-foreground">
                  из {max} баллов
                </span>
              </p>

              <div
                role="img"
                aria-label={`Показатель ${percent} из 100 процентов шкалы`}
                className="mt-4 h-2 overflow-hidden rounded-full bg-surface-strong"
              >
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.max(percent, 2)}%` }}
                />
              </div>

              <p className="mt-6 text-base font-medium">{interpretation.title}</p>

              <div className="mt-3">
                <StatusChip tone={needsSpecialist ? "clay" : "sage"}>
                  {interpretation.recommendation}
                </StatusChip>
              </div>
            </Panel>
          );
        })}
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-md">
            <h2 className="font-serif text-xl leading-tight sm:text-2xl">
              Хотите пройти заново?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Сравнивайте результаты раз в месяц — так видно динамику работы.
              Последнее тестирование: {lastDate}.
            </p>
          </div>
          <ButtonLink href="/testing">Пройти диагностику</ButtonLink>
        </div>
      </Panel>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Результаты тестов не являются диагнозом и не заменяют консультацию врача
        или психотерапевта.
      </p>
    </div>
  );
}
