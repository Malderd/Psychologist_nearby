"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigation, site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const hrefFor = (href: string) => {
    if (!href.startsWith("/#")) return href;
    return pathname === "/" ? href.slice(1) : href;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:gap-6 sm:px-6 sm:py-4">
        <Link href="/" className="group flex min-w-0 flex-col leading-tight">
          <span className="font-serif text-base text-foreground transition-colors group-hover:text-accent sm:text-lg">
            {site.brand}
          </span>
          <span className="text-[0.6rem] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:text-[0.68rem] sm:tracking-[0.2em]">
            {site.tagline}
          </span>
        </Link>

        <nav aria-label="Основная навигация" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={hrefFor(item.href)}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Войти
          </Link>
          <ButtonLink href={hrefFor("/#contacts")} className="px-5 py-2.5">
            Записаться
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground sm:size-11 lg:hidden"
        >
          <span aria-hidden className="relative block h-3 w-5">
            <span
              className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-200 ${open ? "translate-y-1.5 rotate-45" : ""}`}
            />
            <span
              className={`absolute left-0 top-1.5 h-px w-full bg-current transition-opacity duration-200 ${open ? "opacity-0" : ""}`}
            />
            <span
              className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-200 ${open ? "-translate-y-1.5 -rotate-45" : ""}`}
            />
          </span>
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-border bg-background lg:hidden">
          <nav aria-label="Мобильная навигация" className="mx-auto max-w-6xl px-5 py-4 sm:px-6">
            <ul className="flex flex-col">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={hrefFor(item.href)}
                    onClick={() => setOpen(false)}
                    className="block border-b border-border py-3 font-serif text-base text-foreground sm:text-lg"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink
                href={hrefFor("/#contacts")}
                className="w-full sm:flex-1"
                onClick={() => setOpen(false)}
              >
                Записаться на сессию
              </ButtonLink>
              <ButtonLink
                href="/login"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => setOpen(false)}
              >
                Войти
              </ButtonLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
