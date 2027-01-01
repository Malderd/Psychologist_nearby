"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarDays,
  ChartNoAxesColumn,
  CircleUserRound,
  Inbox,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { site } from "@/lib/site";
import { demoClient, type TabId } from "@/lib/account";
import { cn } from "@/lib/utils";
import { OverviewTab } from "@/components/account/overview-tab";
import { ResultsTab } from "@/components/account/results-tab";
import { AppointmentsTab } from "@/components/account/appointments-tab";
import { ProfileTab } from "@/components/account/profile-tab";
import { ScheduleTab } from "@/components/account/schedule-tab";
import { RequestsTab } from "@/components/account/requests-tab";

type Role = "client" | "psychologist";

type TabConfig = {
  id: TabId;
  label: string;
  icon: LucideIcon;
  title: string;
  lead: string;
};

const tabsByRole: Record<Role, TabConfig[]> = {
  client: [
    {
      id: "overview",
      label: "Обзор",
      icon: LayoutDashboard,
      title: `Здравствуйте, ${demoClient.name}`,
      lead: "Этап работы, ближайшая встреча и подсказки, что делать дальше.",
    },
    {
      id: "results",
      label: "Результаты",
      icon: ChartNoAxesColumn,
      title: "Результаты диагностики",
      lead: "PHQ-9 и GAD-7 с расшифровкой — в одном месте.",
    },
    {
      id: "appointments",
      label: "Записи",
      icon: CalendarDays,
      title: "Записи на сессии",
      lead: "Ближайшие и прошедшие встречи, свободные окна для записи.",
    },
    {
      id: "profile",
      label: "Профиль",
      icon: CircleUserRound,
      title: "Профиль",
      lead: "Контактные данные и настройки аккаунта.",
    },
  ],
  psychologist: [
    {
      id: "schedule",
      label: "Расписание",
      icon: CalendarDays,
      title: "Расписание",
      lead: "Ближайшие встречи с клиентками.",
    },
    {
      id: "requests",
      label: "Заявки клиентов",
      icon: Inbox,
      title: "Заявки клиентов",
      lead: "Обращения из формы на сайте.",
    },
    {
      id: "profile",
      label: "Профиль",
      icon: CircleUserRound,
      title: "Профиль",
      lead: "Контактные данные и настройки аккаунта.",
    },
  ],
};

export function AccountView() {
  const [role, setRole] = useState<Role>("client");
  const [tab, setTab] = useState<TabId>("overview");

  const tabs = tabsByRole[role];
  const active = tabs.find((item) => item.id === tab) ?? tabs[0];
  const person = role === "client" ? demoClient : { name: "Наталья", surname: "Паэглис" };

  function switchRole(nextRole: Role) {
    setRole(nextRole);
    setTab(tabsByRole[nextRole][0].id);
  }

  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-[290px_1fr]">
      <aside className="flex flex-col gap-7 bg-primary px-6 py-7 text-primary-foreground lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <Link href="/" className="flex flex-col leading-tight">
          <span className="font-serif text-xl">{site.brand}</span>
          <span className="text-[0.68rem] font-medium uppercase tracking-[0.2em] text-accent-soft">
            {site.tagline}
          </span>
        </Link>

        <div>
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-primary-foreground/50">
            Демо-режим · роль
          </p>
          <div
            role="group"
            aria-label="Роль в демо-режиме"
            className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-primary-foreground/10 p-1 text-xs"
          >
            {(["client", "psychologist"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => switchRole(item)}
                aria-pressed={role === item}
                className={cn(
                  "rounded-full px-3 py-2 font-medium transition-colors",
                  role === item
                    ? "bg-primary-foreground text-primary"
                    : "text-primary-foreground/70 hover:text-primary-foreground",
                )}
              >
                {item === "client" ? "Клиент" : "Психолог"}
              </button>
            ))}
          </div>
        </div>

        <nav aria-label="Разделы личного кабинета">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-1">
            {tabs.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === active.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors",
                      isActive
                        ? "bg-primary-foreground text-primary"
                        : "text-primary-foreground/75 hover:bg-primary-foreground/10 hover:text-primary-foreground",
                    )}
                  >
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto border-t border-primary-foreground/15 pt-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-full bg-accent-soft/25 font-serif text-base text-primary-foreground"
            >
              {person.name.slice(0, 1)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {person.name} {person.surname}
              </p>
              <p className="text-xs text-primary-foreground/60">
                {role === "client" ? "Клиент" : "Психолог"}
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground"
          >
            <LogOut aria-hidden className="size-4" />
            Выйти на сайт
          </Link>
        </div>
      </aside>

      <main className="px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-4xl">
          <header>
            <h1 className="font-serif text-2xl leading-tight text-balance sm:text-4xl">
              {active.title}
            </h1>
            <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
              {active.lead}
            </p>
          </header>

          <div className="mt-8">
            {active.id === "overview" && <OverviewTab onNavigate={setTab} />}
            {active.id === "results" && <ResultsTab />}
            {active.id === "appointments" && <AppointmentsTab />}
            {active.id === "profile" && <ProfileTab role={role} />}
            {active.id === "schedule" && <ScheduleTab />}
            {active.id === "requests" && <RequestsTab />}
          </div>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            Демонстрационные данные прототипа интерфейса. В приложении здесь
            подтягиваются реальные записи из базы данных.
          </p>
        </div>
      </main>
    </div>
  );
}
