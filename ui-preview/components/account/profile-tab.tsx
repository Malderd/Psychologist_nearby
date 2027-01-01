"use client";

import { useState, type FormEvent } from "react";
import { demoClient, psychologistProfile } from "@/lib/account";
import { Button, inputClass, labelClass } from "@/components/ui/button";
import { Panel } from "@/components/account/panel";

export function ProfileTab({ role }: { role: "client" | "psychologist" }) {
  const source = role === "client" ? demoClient : psychologistProfile;

  const [form, setForm] = useState({
    name: source.name,
    surname: source.surname,
    phone: source.phone,
  });
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteNote, setDeleteNote] = useState<string | null>(null);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <Panel title="Личные данные">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div>
            <label htmlFor="profileEmail" className={labelClass}>
              Email
            </label>
            <input
              id="profileEmail"
              type="email"
              value={source.email}
              readOnly
              aria-readonly="true"
              className={`${inputClass} mt-2 cursor-not-allowed bg-surface text-muted-foreground`}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Email используется для входа и не меняется.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profileName" className={labelClass}>
                Имя
              </label>
              <input
                id="profileName"
                autoComplete="given-name"
                maxLength={150}
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                className={`${inputClass} mt-2`}
              />
            </div>

            <div>
              <label htmlFor="profileSurname" className={labelClass}>
                Фамилия
              </label>
              <input
                id="profileSurname"
                autoComplete="family-name"
                maxLength={150}
                value={form.surname}
                onChange={(event) =>
                  setForm({ ...form, surname: event.target.value })
                }
                className={`${inputClass} mt-2`}
              />
            </div>
          </div>

          <div className="max-w-sm">
            <label htmlFor="profilePhone" className={labelClass}>
              Телефон
            </label>
            <input
              id="profilePhone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={16}
              value={form.phone}
              onChange={(event) =>
                setForm({ ...form, phone: event.target.value })
              }
              className={`${inputClass} mt-2`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button type="submit" className="min-w-40">
              Сохранить
            </Button>
            {saved && (
              <p role="status" className="text-sm text-accent">
                Изменения сохранены (демо-режим)
              </p>
            )}
          </div>
        </form>
      </Panel>

      <Panel
        title="Удаление аккаунта"
        description="Аккаунт, результаты тестов и записи будут удалены без возможности восстановления."
      >
        {confirming ? (
          <div className="rounded-[1.75rem] bg-surface p-6">
            <p className="font-serif text-xl">Удалить аккаунт навсегда?</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Подтвердите паролем — это защита от случайного удаления.
            </p>

            <div className="mt-5 max-w-sm">
              <label htmlFor="deletePassword" className={labelClass}>
                Пароль
              </label>
              <input
                id="deletePassword"
                type="password"
                autoComplete="current-password"
                value={deletePassword}
                onChange={(event) => setDeletePassword(event.target.value)}
                className={`${inputClass} mt-2`}
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                disabled={deletePassword.length < 6}
                onClick={() => {
                  setConfirming(false);
                  setDeletePassword("");
                  setDeleteNote(
                    "В прототипе аккаунт не удаляется — это демонстрация сценария.",
                  );
                }}
              >
                Удалить навсегда
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setConfirming(false);
                  setDeletePassword("");
                }}
              >
                Отмена
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <Button
              variant="outline"
              className="border-clay/50 text-clay hover:border-clay hover:bg-clay/10"
              onClick={() => {
                setDeleteNote(null);
                setConfirming(true);
              }}
            >
              Удалить аккаунт
            </Button>
            {deleteNote && (
              <p role="status" className="text-sm text-muted-foreground">
                {deleteNote}
              </p>
            )}
          </div>
        )}
      </Panel>
    </div>
  );
}
