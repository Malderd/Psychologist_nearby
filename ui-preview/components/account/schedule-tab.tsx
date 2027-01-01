"use client";

import { useState } from "react";
import { psychologistSchedule } from "@/lib/account";
import { Button } from "@/components/ui/button";
import { Panel, StatusChip } from "@/components/account/panel";

export function ScheduleTab() {
  const [items, setItems] = useState(psychologistSchedule);

  function complete(id: number) {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, status: "Завершена", finished: true }
          : item,
      ),
    );
  }

  const upcoming = items.filter((item) => !item.finished);
  const history = items.filter((item) => item.finished);

  return (
    <div className="flex flex-col gap-6">
      <Panel
        title="Ближайшие встречи"
        description="После встречи отметьте её проведённой — запись переместится в историю."
      >
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Запланированных встреч пока нет.
          </p>
        ) : (
          <ul className="flex flex-col">
            {upcoming.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {item.client}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.service} · {item.when}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusChip tone="sage">{item.status}</StatusChip>
                  <Button
                    variant="outline"
                    className="px-4 py-2"
                    onClick={() => complete(item.id)}
                  >
                    Подтвердить проведение
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="История">
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">Проведённых встреч пока нет.</p>
        ) : (
          <ul className="flex flex-col">
            {history.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm text-foreground">{item.client}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.service} · {item.when}
                  </p>
                </div>
                <StatusChip>{item.status}</StatusChip>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
