"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, inputClass, labelClass } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < 6) {
      setError("Пароль должен быть не короче 6 символов.");
      return;
    }

    setError(null);
    router.push("/account");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div>
        <label htmlFor="loginEmail" className={labelClass}>
          Email
        </label>
        <input
          id="loginEmail"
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

      <div>
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="loginPassword" className={labelClass}>
            Пароль
          </label>
          <Link
            href="/reset-password"
            className="shrink-0 text-xs whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
          >
            Забыли пароль?
          </Link>
        </div>
        <input
          id="loginPassword"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Не короче 6 символов"
          className={`${inputClass} mt-2`}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
          className="size-4 accent-primary"
        />
        Запомнить меня
      </label>

      {error && (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      )}

      <Button type="submit" className="mt-1 w-full">
        Войти
      </Button>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Демо-прототип: вход открывает личный кабинет с демонстрационными
        данными, авторизация не выполняется.
      </p>

      <p className="border-t border-border pt-5 text-sm text-muted-foreground">
        Нет аккаунта?{" "}
        <Link
          href="/register"
          className="font-medium whitespace-nowrap text-foreground underline-offset-4 hover:text-accent hover:underline"
        >
          Зарегистрироваться
        </Link>
      </p>
    </form>
  );
}
