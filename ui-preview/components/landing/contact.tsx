"use client";

import { useState, type FormEvent } from "react";
import { services, site } from "@/lib/site";
import { Button, inputClass, labelClass } from "@/components/ui/button";

const emptyForm = {
  name: "",
  contact: "",
  service: "diagnostic",
  message: "",
};

export function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <section id="contacts" className="scroll-mt-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">
            Контакты
          </p>
          <h2 className="mt-5 font-serif text-3xl leading-tight text-balance sm:text-4xl">
            Начнём с разговора
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Выберите удобный способ связи или заполните форму — я отвечу лично и
            предложу время для бесплатной диагностической сессии.
          </p>

          <a
            href={site.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-9 flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-6 py-5 transition-colors hover:border-accent"
          >
            <span>
              <span className="block font-serif text-xl">Telegram</span>
              <span className="mt-1 block text-sm text-muted-foreground">
                @NataliaPaeglis
              </span>
            </span>
            <span aria-hidden className="text-xl text-accent">
              →
            </span>
          </a>

          <dl className="mt-9 grid gap-6 border-t border-border pt-7 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Формат</dt>
              <dd className="mt-1 text-foreground">Онлайн-встречи</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Диагностика</dt>
              <dd className="mt-1 text-foreground">Бесплатно, 20–30 минут</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[2rem] bg-surface p-6 sm:p-9">
          {sent ? (
            <div className="flex min-h-80 flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
                Готово
              </p>
              <h3 className="mt-4 font-serif text-3xl leading-tight">
                Заявка отправлена
              </h3>
              <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                Спасибо, {form.name.trim() || "буду ждать встречи"}! Я свяжусь с
                вами, чтобы согласовать время диагностической сессии.
              </p>
              <Button
                variant="outline"
                className="mt-8 self-start"
                onClick={() => {
                  setForm(emptyForm);
                  setSent(false);
                }}
              >
                Отправить ещё одну заявку
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contactName" className={labelClass}>
                    Ваше имя
                  </label>
                  <input
                    id="contactName"
                    name="name"
                    required
                    autoComplete="given-name"
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    placeholder="Как к вам обращаться"
                    className={`${inputClass} mt-2`}
                  />
                </div>

                <div>
                  <label htmlFor="contactInfo" className={labelClass}>
                    Контакт для связи
                  </label>
                  <input
                    id="contactInfo"
                    name="contact"
                    required
                    value={form.contact}
                    onChange={(event) =>
                      setForm({ ...form, contact: event.target.value })
                    }
                    placeholder="Telegram или телефон"
                    className={`${inputClass} mt-2`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contactService" className={labelClass}>
                  Услуга
                </label>
                <select
                  id="contactService"
                  name="service"
                  value={form.service}
                  onChange={(event) =>
                    setForm({ ...form, service: event.target.value })
                  }
                  className={`${inputClass} mt-2`}
                >
                  {services.map((service) => (
                    <option key={service.value} value={service.value}>
                      {service.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contactMessage" className={labelClass}>
                  Что вас беспокоит
                </label>
                <textarea
                  id="contactMessage"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={(event) =>
                    setForm({ ...form, message: event.target.value })
                  }
                  placeholder="Пара слов о ситуации — если хочется рассказать заранее"
                  className={`${inputClass} mt-2 resize-none`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Демо-режим прототипа: заявка не отправляется на сервер.
                </p>
                <Button type="submit" className="min-w-44">
                  Отправить заявку
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
