"use client";

import { useState, type FormEvent } from "react";
import { Button, ButtonLink, inputClass, labelClass } from "@/components/ui/button";

type Step = "email" | "code" | "done";

export function ResetForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStep("code");
  }

  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (code.trim().length !== 6) {
      setError("Код состоит из 6 цифр — проверьте письмо.");
      return;
    }
    if (password.length < 6) {
      setError("Новый пароль должен быть не короче 6 символов.");
      return;
    }

    setError(null);
    setStep("done");
  }

  if (step === "done") {
    return (
      <div className="flex flex-col">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          Готово
        </p>
        <h2 className="mt-4 font-serif text-3xl leading-tight">Пароль изменён</h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Теперь можно войти с новым паролем.
        </p>
        <ButtonLink href="/login" className="mt-7 self-start">
          Войти
        </ButtonLink>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          Демо-прототип: письмо не отправляется, пароль не меняется.
        </p>
      </div>
    );
  }

  if (step === "code") {
    return (
      <form onSubmit={submitCode} className="flex flex-col gap-5" noValidate>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Мы отправили код на{" "}
          <span className="font-medium break-words text-foreground">{email}</span>. Введите
          его и придумайте новый пароль.
        </p>

        <div>
          <label htmlFor="resetCode" className={labelClass}>
            Код из письма
          </label>
          <input
            id="resetCode"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            placeholder="6 цифр"
            className={`${inputClass} mt-2 tracking-[0.35em]`}
          />
        </div>

        <div>
          <label htmlFor="resetPassword" className={labelClass}>
            Новый пароль
          </label>
          <input
            id="resetPassword"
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

        {error && (
          <p role="alert" className="text-sm text-clay">
            {error}
          </p>
        )}

        <Button type="submit" className="mt-1 w-full">
          Сохранить пароль
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={submitEmail} className="flex flex-col gap-5" noValidate>
      <div>
        <label htmlFor="resetEmail" className={labelClass}>
          Email
        </label>
        <input
          id="resetEmail"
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

      <Button type="submit" className="mt-1 w-full">
        Отправить код
      </Button>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Демо-прототип: письмо не отправляется.
      </p>
    </form>
  );
}
