"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import {
  bookingSlots,
  pastAppointments,
  upcomingAppointment,
} from "@/lib/account";
import { services } from "@/lib/site";
import { Button, inputClass, labelClass } from "@/components/ui/button";
import { Panel, StatusChip } from "@/components/account/panel";
import { cn } from "@/lib/utils";

export function AppointmentsTab() {
  const [service, setService] = useState<string>(services[0].value);
  const [slot, setSlot] = useState<string | null>(null);
  const [booked, setBooked] = useState<{ service: string; slot: string } | null>(
    null,
  );

  const selectedService =
    services.find((item) => item.value === service) ?? services[0];

  function confirm() {
    const selectedSlot = bookingSlots.find((item) => item.id === slot);
    if (!selectedSlot) return;

    setBooked({
      service: selectedService.label,
      slot: `${selectedSlot.day} · ${selectedSlot.time}`,
    });
    setSlot(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <Panel title="Ближайшая встреча">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-serif text-2xl leading-snug">
              {upcomingAppointment.date}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {upcomingAppointment.time} · {upcomingAppointment.format}
            </p>
            <p className="mt-4 text-sm text-foreground">
              {upcomingAppointment.service}
            </p>
          </div>
          <StatusChip tone="sage">{upcomingAppointment.status}</StatusChip>
        </div>
      </Panel>

      <Panel
        title="Записаться на сессию"
        description="Выберите услугу и удобное время. Психолог подтвердит встречу, и она появится в ваших записях."
      >
        {booked ? (
          <div className="rounded-[1.75rem] bg-surface p-6">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
              Заявка отправлена
            </p>
            <p className="mt-3 font-serif text-2xl leading-snug">
              {booked.service}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{booked.slot}</p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Я подтвержу время в Telegram или по телефону. Если планы
              изменятся — напишите мне, и мы перенесём встречу.
            </p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => setBooked(null)}
            >
              Выбрать другое время
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="max-w-sm">
              <label htmlFor="bookingService" className={labelClass}>
                Услуга
              </label>
              <select
                id="bookingService"
                value={service}
                onChange={(event) => setService(event.target.value)}
                className={`${inputClass} mt-2`}
              >
                {services
                  .filter((item) => item.value !== "unsure")
                  .map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
              </select>
            </div>

            <fieldset>
              <legend className={labelClass}>Свободное время</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {bookingSlots.map((item) => {
                  const active = slot === item.id;
                  return (
                    <label
                      key={item.id}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-4 rounded-2xl border px-5 py-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:border-accent",
                      )}
                    >
                      <input
                        type="radio"
                        name="booking-slot"
                        value={item.id}
                        checked={active}
                        onChange={() => setSlot(item.id)}
                        aria-label={`${item.day}, ${item.time}`}
                        className="sr-only"
                      />
                      <span className="text-sm">{item.day}</span>
                      <span
                        className={cn(
                          "text-sm font-medium",
                          active
                            ? "text-primary-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {item.time}
                      </span>
                      {active && (
                        <Check
                          aria-hidden
                          className="size-4 shrink-0 text-primary-foreground"
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center gap-4">
              <Button onClick={confirm} disabled={!slot} className="min-w-44">
                Записаться
              </Button>
              <p className="text-xs text-muted-foreground">
                Демо-режим: запись не отправляется на сервер.
              </p>
            </div>
          </div>
        )}
      </Panel>

      <Panel title="История встреч">
        <ul className="flex flex-col">
          {pastAppointments.map((item) => (
            <li
              key={item.date}
              className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0"
            >
              <div>
                <p className="text-sm text-foreground">{item.service}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.date}</p>
              </div>
              <StatusChip>Завершена</StatusChip>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
