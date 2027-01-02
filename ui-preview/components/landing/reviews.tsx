"use client";

import { useState } from "react";
import { reviews } from "@/lib/site";
import { SectionLabel } from "@/components/ui/section-label";

export function Reviews() {
  const [index, setIndex] = useState(0);
  const review = reviews[index];

  const move = (step: number) =>
    setIndex((current) => (current + step + reviews.length) % reviews.length);

  return (
    <section
      id="reviews"
      className="bg-deep grain relative isolate scroll-mt-24 overflow-hidden text-primary-foreground"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
        <div className="reveal flex flex-wrap items-end justify-between gap-x-6 gap-y-6">
          <div>
            <SectionLabel tone="onDark">Отзывы</SectionLabel>
            <h2 className="mt-5 font-serif text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.05] font-medium tracking-[-0.015em] text-balance">
              Что говорят клиентки
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Предыдущий отзыв"
              className="glass flex size-11 items-center justify-center rounded-full text-primary-foreground transition-colors hover:border-accent-soft/60 hover:bg-primary-foreground/10 sm:size-12"
            >
              <span aria-hidden>←</span>
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Следующий отзыв"
              className="glass flex size-11 items-center justify-center rounded-full text-primary-foreground transition-colors hover:border-accent-soft/60 hover:bg-primary-foreground/10 sm:size-12"
            >
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        <figure
          aria-live="polite"
          className="reveal relative mt-10 overflow-hidden rounded-[2.25rem] border border-primary-foreground/10 bg-gradient-to-br from-primary-foreground/[0.09] to-primary-foreground/[0.02] p-7 sm:mt-12 sm:p-12 lg:p-16"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-accent/20 blur-3xl"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute top-4 right-8 font-serif text-[9rem] leading-none text-accent-soft/15 italic select-none sm:text-[12rem]"
          >
            ”
          </span>

          <div
            role="img"
            aria-label={`Оценка ${review.rating} из 5`}
            className="relative flex gap-1.5 text-sm text-clay-soft"
          >
            {Array.from({ length: 5 }).map((_, star) => (
              <span
                key={star}
                aria-hidden
                className={star < review.rating ? "" : "opacity-25"}
              >
                ★
              </span>
            ))}
          </div>

          <blockquote className="relative mt-6 max-w-4xl font-serif text-[clamp(1.6rem,3.4vw,2.9rem)] leading-[1.2] text-balance">
            «{review.text}»
          </blockquote>

          <figcaption className="relative mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-primary-foreground/65">
            <span className="font-semibold tracking-wide whitespace-nowrap text-primary-foreground">
              {review.author}
            </span>
            <span aria-hidden className="hidden h-px w-8 bg-primary-foreground/25 sm:block" />
            <span className="whitespace-nowrap">{review.meta}</span>
          </figcaption>
        </figure>

        <div className="reveal mt-8 flex items-center gap-4">
          <div className="flex gap-2">
            {reviews.map((item, itemIndex) => (
              <button
                key={item.author}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-label={`Отзыв ${itemIndex + 1}: ${item.author}`}
                aria-current={itemIndex === index}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  itemIndex === index
                    ? "w-9 bg-accent-soft"
                    : "w-3 bg-primary-foreground/25 hover:bg-primary-foreground/50"
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-primary-foreground/55">
            {index + 1} из {reviews.length}
          </p>
        </div>
      </div>
    </section>
  );
}
