import { ArrowUpRight, Check } from "lucide-react";
import { clientStages } from "@/lib/site";
import { demoClient, upcomingAppointment, type TabId } from "@/lib/account";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel, StatusChip } from "@/components/account/panel";
import { cn } from "@/lib/utils";

export function OverviewTab({
  onNavigate,
}: {
  onNavigate: (tab: TabId) => void;
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Panel
        title="Ваш этап работы"
        description="Путь, который проходит каждая клиентка. Сейчас вы на втором шаге."
      >
        <ol className="flex flex-col">
          {clientStages.map((stage, index) => {
            const done = index < demoClient.stageIndex;
            const current = index === demoClient.stageIndex;

            return (
              <li
                key={stage}
                className="flex items-start gap-4 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                    done && "bg-accent text-background",
                    current && "border-2 border-primary font-medium text-primary",
                    !done && !current && "border border-border text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3.5" /> : index + 1}
                </span>

                <div>
                  <p
                    className={cn(
                      "text-sm",
                      current ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {stage}
                  </p>
                  {current && (
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      Результаты уже в разделе «Результаты». Следующий шаг —
                      пробная встреча с психологом.
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <Button
          variant="outline"
          className="mt-7"
          onClick={() => onNavigate("results")}
        >
          Открыть результаты
        </Button>
      </Panel>

      <div className="flex flex-col gap-6">
        <Panel title="Ближайшая встреча">
          <p className="font-serif text-2xl leading-snug">
            {upcomingAppointment.date}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {upcomingAppointment.time} · {upcomingAppointment.format}
          </p>
          <p className="mt-5 text-sm text-foreground">
            {upcomingAppointment.service}
          </p>
          <div className="mt-4">
            <StatusChip tone="sage">{upcomingAppointment.status}</StatusChip>
          </div>
          <Button
            variant="outline"
            className="mt-6 w-full"
            onClick={() => onNavigate("appointments")}
          >
            Все записи
          </Button>
        </Panel>

        <Panel title="Что дальше">
          <div className="flex flex-col gap-3">
            <ButtonLink href="/#contacts" className="w-full justify-between">
              Записаться на сессию
              <ArrowUpRight aria-hidden className="size-4" />
            </ButtonLink>
            <ButtonLink
              href="/testing"
              variant="outline"
              className="w-full justify-between"
            >
              Пройти диагностику заново
              <ArrowUpRight aria-hidden className="size-4" />
            </ButtonLink>
          </div>
        </Panel>
      </div>
    </div>
  );
}
