import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

export function AuthLayout({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex xl:p-14">
        <Link href="/" className="flex flex-col leading-tight">
          <span className="font-serif text-xl whitespace-nowrap">{site.brand}</span>
          <span className="text-[0.68rem] font-medium tracking-[0.2em] uppercase whitespace-nowrap text-accent-soft">
            {site.tagline}
          </span>
        </Link>

        <div className="max-w-md">
          <span aria-hidden className="block h-px w-16 bg-accent-soft/60" />
          <blockquote className="mt-6 font-serif text-3xl leading-snug xl:text-4xl">
            <span className="block">Сначала снимаем тревогу.</span>
            <span className="block">
              Потом строим <em className="italic text-accent-soft">опору</em>.
            </span>
          </blockquote>
          <p className="mt-5 text-sm leading-relaxed text-primary-foreground/70">
            Личный кабинет — это диагностика, результаты и записи на сессии в
            одном месте.
          </p>
        </div>

        <p className="text-xs text-primary-foreground/50">
          Прототип обновлённого интерфейса
        </p>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between gap-4 lg:hidden">
          <Link href="/" className="flex min-w-0 flex-col leading-tight">
            <span className="font-serif text-lg whitespace-nowrap">{site.brand}</span>
            <span className="hidden text-[0.58rem] font-medium tracking-[0.14em] whitespace-nowrap text-muted-foreground uppercase min-[360px]:block">
              {site.tagline}
            </span>
          </Link>
          <Link
            href="/"
            className="shrink-0 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
          >
            На главную
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">
            <h1 className="font-serif text-3xl leading-tight text-balance sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {lead}
            </p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
