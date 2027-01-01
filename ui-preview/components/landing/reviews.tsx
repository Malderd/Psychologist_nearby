"use client";

import { useState } from "react";
import { reviews } from "@/lib/site";

export function Reviews() {
  const [index, setIndex] = useState(0);
  const review = reviews[index];

  const move = (step: number) =>
    setIndex((current) => (current + step + reviews.length) % reviews.length);

  return (
    <section id="reviews" className="scroll-mt-24 border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.22em]">
              Отзывы
            </p>
            <h2 className="mt-4 font-serif text-[1.65rem] leading-[1.15] text-balance sm:mt-5 sm:text-4xl sm:leading-tight">
              Что говорят клиентки
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Предыдущий отзыв"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-accent sm:size-11"
            >
              <span aria-hidden>←</span>
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Следующий отзыв"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-accent sm:size-11"
            >
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        <figure aria-live="polite" className="mt-8 max-w-3xl sm:mt-10">
          <div
            role="img"
            aria-label={`Оценка ${review.rating} из 5`}
            className="flex gap-1 text-sm text-clay"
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

          <blockquote className="mt-4 font-serif text-xl leading-snug text-balance sm:mt-5 sm:text-[1.9rem]">
            «{review.text}»
          </blockquote>

          <figcaption className="mt-5 text-sm text-muted-foreground sm:mt-6">
            <span className="font-medium text-foreground">{review.author}</span>
            {" · "}
            {review.meta}
          </figcaption>
        </figure>

        <div className="mt-10 flex items-center gap-4">
          <div className="flex gap-2">
            {reviews.map((item, itemIndex) => (
              <button
                key={item.author}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-label={`Отзыв ${itemIndex + 1}: ${item.author}`}
                aria-current={itemIndex === index}
                className={`h-1.5 rounded-full transition-all ${
                  itemIndex === index
                    ? "w-8 bg-primary"
                    : "w-3 bg-foreground/20 hover:bg-foreground/40"
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {index + 1} из {reviews.length}
          </p>
        </div>
      </div>
    </section>
  );
}
