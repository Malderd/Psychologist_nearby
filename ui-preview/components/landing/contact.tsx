"use client";

import { useState, type FormEvent } from "react";
import { services, site } from "@/lib/site";
import { Button, inputClass, labelClass } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";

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
    <section
      id="contacts"
      className="bg-aurora grain relative isolate scroll-mt-24 overflow-hidden text-primary-foreground"
    >
      <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10 lg:gap-20 lg:py-32">
        <div className="reveal">
          <SectionLabel tone="onDark">Контакты</SectionLabel>
          <h2 className="mt-5 font-serif text-[clamp(2.3rem,5vw,4.2rem)] leading-[1.02] font-medium tracking-[-0.015em] text-balance">
            Начнём с{" "}
            <em className="text-gradient pr-1.5 italic">разговора</em>
          </h2>
          <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-primary-foreground/70 sm:text-[1.05rem]">
            Выберите удобный способ связи или заполните форму — я отвечу лично и
            предложу время для бесплатной диагностической сессии.
          </p>

          <a
            href={site.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="glass group mt-9 flex items-center justify-between gap-4 rounded-[1.5rem] px-5 py-4 transition-colors hover:border-accent-soft/50 hover:bg-primary-foreground/10 sm:px-6 sm:py-5"
          >
            <span>
              <span className="block font-serif text-2xl">Telegram</span>
              <span className="mt-0.5 block text-sm text-primary-foreground/60">
                @NataliaPaeglis
              </span>
            </span>
            <span
              aria-hidden
              className="grid size-11 place-items-center rounded-full border border-primary-foreground/20 text-lg text-accent-soft transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </a>

          <dl className="mt-9 grid gap-5 border-t border-primary-foreground/12 pt-7 text-sm sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 lg:gap-6">
            <div>
              <dt className="text-[0.68rem] font-semibold tracking-[0.2em] text-primary-foreground/45 uppercase">
                Формат
              </dt>
              <dd className="mt-1.5 text-base text-primary-foreground">
                Онлайн-встречи
              </dd>
            </div>
            <div>
              <dt className="text-[0.68rem] font-semibold tracking-[0.2em] text-primary-foreground/45 uppercase">
                Диагностика
              </dt>
              <dd className="mt-1.5 text-base text-primary-foreground">
                Бесплатно, 20–30 минут
              </dd>
            </div>
          </dl>
        </div>

        <div className="reveal bg-paper text-foreground shadow-[var(--shadow-soft)] rounded-[2.25rem] p-6 sm:p-7 lg:p-9">
          {sent ? (
            <div className="flex min-h-80 flex-col justify-center">
              <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-accent uppercase">
                Готово
              </p>
              <h3 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">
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
              <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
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

              <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between md:flex-col md:items-stretch lg:flex-row lg:items-center lg:justify-between">
                <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Демо-режим прототипа: заявка не отправляется на сервер.
                </p>
                <Button type="submit" className="w-full sm:w-auto sm:min-w-48 md:w-full lg:w-auto">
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
