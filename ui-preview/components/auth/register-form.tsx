"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink, inputClass, labelClass } from "@/components/ui/button";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < 6) {
      setError("Пароль должен быть не короче 6 символов.");
      return;
    }
    if (password !== repeat) {
      setError("Пароли не совпадают.");
      return;
    }
    if (!agreed) {
      setError("Нужно согласие на обработку персональных данных.");
      return;
    }

    setError(null);
    setCreated(true);
  }

  if (created) {
    return (
      <div className="flex flex-col">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          Готово
        </p>
        <h2 className="mt-4 font-serif text-3xl leading-tight">Аккаунт создан</h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {name.trim() ? `${name.trim()}, добро` : "Добро"} пожаловать! Следующий
          шаг — диагностика: 15 коротких вопросов займут около 10 минут.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/testing">Пройти диагностику</ButtonLink>
          <ButtonLink href="/account" variant="outline">
            В личный кабинет
          </ButtonLink>
        </div>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          Демо-прототип: аккаунт не создаётся на сервере.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div>
        <label htmlFor="registerName" className={labelClass}>
          Имя
        </label>
        <input
          id="registerName"
          name="name"
          autoComplete="given-name"
          maxLength={150}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Как к вам обращаться"
          className={`${inputClass} mt-2`}
        />
      </div>

      <div>
        <label htmlFor="registerEmail" className={labelClass}>
          Email
        </label>
        <input
          id="registerEmail"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          className={`${inputClass} mt-2`}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="registerPassword" className={labelClass}>
            Пароль
          </label>
          <input
            id="registerPassword"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="От 6 символов"
            className={`${inputClass} mt-2`}
          />
        </div>

        <div>
          <label htmlFor="registerRepeat" className={labelClass}>
            Ещё раз
          </label>
          <input
            id="registerRepeat"
            name="repeat"
            type="password"
            autoComplete="new-password"
            required
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
            placeholder="Повторите пароль"
            className={`${inputClass} mt-2`}
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        Согласна на обработку персональных данных
      </label>

      {error && (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      )}

      <Button type="submit" className="mt-1 w-full">
        Создать аккаунт
      </Button>

      <p className="border-t border-border pt-5 text-sm text-muted-foreground">
        Уже есть аккаунт?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:text-accent hover:underline"
        >
          Войти
        </Link>
      </p>
    </form>
  );
}
