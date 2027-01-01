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
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">
              Отзывы
            </p>
            <h2 className="mt-5 font-serif text-3xl leading-tight text-balance sm:text-4xl">
              Что говорят клиентки
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Предыдущий отзыв"
              className="flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-accent"
            >
              <span aria-hidden>←</span>
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Следующий отзыв"
              className="flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-accent"
            >
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        <figure aria-live="polite" className="mt-10 max-w-3xl">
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

          <blockquote className="mt-5 font-serif text-2xl leading-snug text-balance sm:text-[1.9rem]">
            «{review.text}»
          </blockquote>

          <figcaption className="mt-6 text-sm text-muted-foreground">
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
