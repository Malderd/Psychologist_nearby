"use client";

import { useState } from "react";
import { clientRequests } from "@/lib/account";
import { Panel, StatusChip } from "@/components/account/panel";
import { cn } from "@/lib/utils";

const filters = ["Все", "Новая", "В работе"] as const;

export function RequestsTab() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Все");

  const visible = clientRequests.filter(
    (request) => filter === "Все" || request.status === filter,
  );

  return (
    <Panel
      title="Обращения с сайта"
      description="Заявки из формы на главной странице: имя, способ связи и запрос."
      action={
        <div
          role="group"
          aria-label="Фильтр заявок по статусу"
          className="flex flex-wrap gap-2"
        >
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-medium transition-colors",
                filter === item
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface text-muted-foreground hover:text-foreground",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      }
    >
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Заявок с этим статусом нет.</p>
      ) : (
        <ul className="flex flex-col">
          {visible.map((request) => (
            <li
              key={request.id}
              className="border-t border-border py-5 first:border-t-0 first:pt-0 last:pb-0"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="font-serif text-xl">{request.name}</p>
                <p className="text-xs text-muted-foreground">{request.date}</p>
              </div>

              <p className="mt-1 text-sm text-muted-foreground">
                {request.contact} · {request.service}
              </p>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground">
                «{request.message}»
              </p>

              <div className="mt-4">
                <StatusChip tone={request.status === "Новая" ? "clay" : "sage"}>
                  {request.status}
                </StatusChip>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
