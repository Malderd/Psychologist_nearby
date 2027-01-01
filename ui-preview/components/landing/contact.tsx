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
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:gap-12 sm:px-6 sm:py-20 md:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.22em]">
            Контакты
          </p>
          <h2 className="mt-4 font-serif text-[1.65rem] leading-[1.15] text-balance sm:mt-5 sm:text-4xl sm:leading-tight">
            Начнём с разговора
          </h2>
          <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted-foreground sm:mt-5 sm:text-base">
            Выберите удобный способ связи или заполните форму — я отвечу лично и
            предложу время для бесплатной диагностической сессии.
          </p>

          <a
            href={site.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-4 transition-colors hover:border-accent sm:mt-9 sm:px-6 sm:py-5"
          >
            <span>
              <span className="block font-serif text-lg sm:text-xl">Telegram</span>
              <span className="mt-1 block text-sm text-muted-foreground">
                @NataliaPaeglis
              </span>
            </span>
            <span aria-hidden className="text-xl text-accent">
              →
            </span>
          </a>

          <dl className="mt-8 grid gap-5 border-t border-border pt-6 text-sm sm:mt-9 sm:grid-cols-2 sm:gap-6 sm:pt-7">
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

        <div className="rounded-[1.5rem] bg-surface p-5 sm:rounded-[2rem] sm:p-9">
          {sent ? (
            <div className="flex min-h-80 flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
                Готово
              </p>
              <h3 className="mt-4 font-serif text-2xl leading-tight sm:text-3xl">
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

              <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Демо-режим прототипа: заявка не отправляется на сервер.
                </p>
                <Button type="submit" className="w-full sm:w-auto sm:min-w-44">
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
