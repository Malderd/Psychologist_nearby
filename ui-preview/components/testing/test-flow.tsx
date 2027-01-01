"use client";

import Image from "next/image";
import { useState } from "react";
import {
  answerScale,
  maxScoreFor,
  summarize,
  tests,
  totalQuestions,
} from "@/lib/tests";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Phase = "intro" | "quiz" | "result";

const flattenedQuestions = tests.flatMap((test, testIndex) =>
  test.questions.map((question, questionIndex) => ({
    test,
    testIndex,
    question,
    questionIndex,
  })),
);

export function TestFlow() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [current, setCurrent] = useState(0);

  const item = flattenedQuestions[current];
  const selected = answers[current];
  const isLast = current === flattenedQuestions.length - 1;

  const stageQuestionNumber = item.questionIndex + 1;
  const stageSize = item.test.questions.length;
  const overallProgress = Math.round(
    ((current + (selected !== undefined ? 1 : 0)) / totalQuestions) * 100,
  );

  function start() {
    setAnswers({});
    setCurrent(0);
    setPhase("quiz");
  }

  function choose(score: number) {
    setAnswers((previous) => ({ ...previous, [current]: score }));
  }

  function next() {
    if (selected === undefined) return;
    if (isLast) {
      setPhase("result");
      return;
    }
    setCurrent((value) => value + 1);
  }

  function back() {
    setCurrent((value) => Math.max(0, value - 1));
  }

  if (phase === "intro") {
    return (
      <div className="grid gap-8 rounded-[1.5rem] border border-border bg-background p-4 sm:gap-10 sm:rounded-[2.5rem] sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div className="rounded-[1.25rem] bg-surface p-4 sm:rounded-[2rem] sm:p-6">
          <Image
            src="/images/hands.png"
            alt="Иллюстрация: спутанный клубок в голове превращается в ветвь с листьями"
            width={377}
            height={260}
            sizes="(min-width: 1024px) 380px, 80vw"
            className="h-auto w-full"
            priority
          />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:mt-6">
            Тест помогает увидеть картину целиком: где вы сейчас находитесь и
            с чем предстоит работать в первую очередь.
          </p>
        </div>

        <div className="flex flex-col">
          <h2 className="font-serif text-2xl leading-tight text-balance sm:text-4xl">
            Расширенная диагностика по всем уровням треугольника нейроинтеграции
          </h2>

          <ol className="mt-6 border-t border-border sm:mt-8">
            {tests.map((test, index) => (
              <li
                key={test.id}
                className="flex items-baseline justify-between gap-4 border-b border-border py-4"
              >
                <span className="text-sm text-foreground">
                  <span className="whitespace-nowrap text-muted-foreground">Этап {index + 1} · </span>
                  {test.title}
                </span>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {test.questions.length} вопр.
                </span>
              </li>
            ))}
          </ol>

          <dl className="mt-7 flex flex-wrap gap-x-12 gap-y-4 sm:mt-8">
            <div>
              <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                на прохождение
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl">10–15 минут</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                вопросов
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl">{totalQuestions}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <Button onClick={start} className="w-full sm:w-auto sm:min-w-52">
              Начать тестирование
            </Button>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Отвечайте честно и недолго думая: здесь нет «правильных» ответов.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "quiz") {
    return (
      <div className="rounded-[1.5rem] border border-border bg-background p-5 sm:rounded-[2.5rem] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          <span>
            <span className="whitespace-nowrap">
              Этап {item.testIndex + 1} из {tests.length}
            </span>
            {" · "}
            {item.test.shortTitle}
          </span>
          <span className="whitespace-nowrap">
            Вопрос {stageQuestionNumber} из {stageSize}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Прогресс диагностики"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={overallProgress}
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-strong"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${Math.max(overallProgress, 3)}%` }}
          />
        </div>

        <fieldset className="mt-8 sm:mt-10">
          <legend className="sr-only">
            {item.test.intro} {item.question}
          </legend>

          <p className="text-base text-muted-foreground">{item.test.intro}</p>
          <h2 className="mt-3 max-w-2xl font-serif text-xl leading-snug text-balance sm:text-[2rem]">
            {item.question}
          </h2>

          <div className="mt-6 flex max-w-2xl flex-col gap-3 sm:mt-8">
            {answerScale.map((option, optionIndex) => {
              const active = selected === option.score;
              return (
                <label
                  key={option.label}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent sm:gap-4 sm:px-5 sm:py-4",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:border-accent",
                  )}
                >
                  <input
                    type="radio"
                    name={`question-${current}`}
                    value={option.score}
                    checked={active}
                    onChange={() => choose(option.score)}
                    aria-label={`${optionIndex + 1}. ${option.label}`}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border",
                      active ? "border-primary-foreground" : "border-foreground/30",
                    )}
                  >
                    {active && (
                      <span className="size-2.5 rounded-full bg-primary-foreground" />
                    )}
                  </span>
                  <span className="text-base">{option.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8 flex items-center justify-between gap-3 sm:mt-10 sm:gap-4">
          <Button
            variant="ghost"
            onClick={back}
            disabled={current === 0}
            className="shrink-0 disabled:pointer-events-none"
          >
            <span aria-hidden>←</span> Назад
          </Button>

          <Button
            onClick={next}
            disabled={selected === undefined}
            className="min-w-0 flex-1 sm:min-w-40 sm:flex-none"
          >
            {isLast ? "Показать результат" : "Далее"}
          </Button>
        </div>
      </div>
    );
  }

  const stages = summarize(answers);

  return (
    <div className="rounded-[1.5rem] border border-border bg-background p-5 sm:rounded-[2.5rem] sm:p-10">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
        Результат
      </p>
      <h2 className="mt-4 font-serif text-2xl leading-tight text-balance sm:text-4xl">
        Диагностика завершена
      </h2>
      <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
        Ниже — результаты по двум этапам. Это не диагноз, а ориентир: на
        диагностической сессии мы разберём, что стоит за цифрами именно у вас.
      </p>

      <div className="mt-9 grid gap-5 lg:grid-cols-2">
        {stages.map(({ test, score, interpretation }) => {
          const max = maxScoreFor(test);
          const percent = Math.round((score / max) * 100);
          const needsSpecialist = !/^Тренер работает$/.test(
            interpretation.recommendation,
          );

          return (
            <article
              key={test.id}
              className="flex min-w-0 flex-col rounded-[1.5rem] border border-border bg-surface p-5 sm:rounded-[2rem] sm:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-serif text-xl leading-tight sm:text-2xl">
                  {test.shortTitle}
                </h3>
                <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {test.title.split("(")[0].trim()}
                </span>
              </div>

              <p className="mt-5 font-serif text-4xl sm:mt-6 sm:text-5xl">
                {score}
                <span className="ml-2 font-sans text-base text-muted-foreground">
                  из {max} баллов
                </span>
              </p>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-strong">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.max(percent, 2)}%` }}
                />
              </div>

              <p className="mt-6 text-base font-medium text-foreground">
                {interpretation.title}
              </p>

              <p
                className={cn(
                  "mt-3 inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium text-balance",
                  needsSpecialist
                    ? "bg-clay/15 text-clay"
                    : "bg-accent-soft/35 text-primary",
                )}
              >
                {interpretation.recommendation}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-8 rounded-[1.5rem] bg-primary p-5 text-primary-foreground sm:mt-9 sm:rounded-[2rem] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5 sm:gap-6">
          <div className="max-w-lg">
            <h3 className="font-serif text-xl leading-tight sm:text-2xl">
              Обсудим результаты на бесплатной сессии?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">
              Разберём, что стоит за цифрами, и решим, с чего начать работу.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <ButtonLink href="/#contacts" variant="light" className="w-full sm:w-auto">
              Записаться на сессию
            </ButtonLink>
            <ButtonLink
              href="/account"
              variant="ghost"
              className="self-start text-primary-foreground hover:text-accent-soft"
            >
              Личный кабинет
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
          Диагностика не заменяет консультацию врача или психотерапевта. Если
          вам тяжело справляться прямо сейчас, не оставайтесь с этим наедине —
          обратитесь за помощью.
        </p>
        <Button variant="outline" onClick={start}>
          Пройти заново
        </Button>
      </div>
    </div>
  );
}
