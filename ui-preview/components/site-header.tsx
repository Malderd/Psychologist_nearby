"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation, site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const hrefFor = (href: string) => {
    if (!href.startsWith("/#")) return href;
    return pathname === "/" ? href.slice(1) : href;
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-5">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 py-2.5 transition-all duration-500 sm:px-6 sm:py-3 ${
          scrolled || open
            ? "border border-primary-foreground/10 bg-forest-deep/80 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            : "border border-transparent bg-transparent"
        }`}
      >
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-full border border-accent-soft/40 bg-gradient-to-br from-accent-soft/25 to-clay/15 font-serif text-lg italic leading-none text-accent-soft sm:size-10"
          >
            Н
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="font-serif text-base tracking-wide whitespace-nowrap text-primary-foreground transition-colors group-hover:text-accent-soft sm:text-lg">
              {site.brand}
            </span>
            <span className="mt-1 hidden text-[0.55rem] font-semibold tracking-[0.16em] whitespace-nowrap text-primary-foreground/55 uppercase min-[360px]:block sm:text-[0.62rem] sm:tracking-[0.22em] lg:hidden xl:block">
              {site.tagline}
            </span>
          </span>
        </Link>

        <nav aria-label="Основная навигация" className="hidden lg:block">
          <ul className="flex items-center gap-4 xl:gap-7">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={hrefFor(item.href)}
                  className="group relative text-[0.78rem] font-medium whitespace-nowrap text-primary-foreground/70 transition-colors hover:text-primary-foreground xl:text-[0.82rem]"
                >
                  {item.label}
                  <span
                    aria-hidden
                    className="absolute -bottom-1.5 left-0 h-px w-0 bg-accent-soft transition-all duration-300 group-hover:w-full"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-4 md:flex lg:ml-0 lg:gap-5">
          <Link
            href="/login"
            className="hidden text-[0.82rem] font-medium whitespace-nowrap text-primary-foreground/70 transition-colors hover:text-primary-foreground xl:inline"
          >
            Войти
          </Link>
          <ButtonLink
            href={hrefFor("/#contacts")}
            variant="light"
            className="shrink-0 px-5 py-2.5 text-[0.8rem] whitespace-nowrap"
          >
            Записаться
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground transition-colors hover:border-accent-soft/60 lg:hidden"
        >
          <span aria-hidden className="relative block h-3 w-5">
            <span
              className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-300 ${open ? "translate-y-1.5 rotate-45" : ""}`}
            />
            <span
              className={`absolute left-0 top-1.5 h-px w-full bg-current transition-opacity duration-200 ${open ? "opacity-0" : ""}`}
            />
            <span
              className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-300 ${open ? "-translate-y-1.5 -rotate-45" : ""}`}
            />
          </span>
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="bg-aurora grain fixed inset-0 -z-10 flex flex-col overflow-y-auto px-6 pt-28 pb-10 lg:hidden"
        >
          <nav aria-label="Мобильная навигация" className="relative z-10">
            <ul className="flex flex-col">
              {navigation.map((item, index) => (
                <li key={item.href} className="border-b border-primary-foreground/10">
                  <Link
                    href={hrefFor(item.href)}
                    onClick={() => setOpen(false)}
                    className="rise flex items-baseline gap-4 py-4 font-serif text-3xl text-primary-foreground"
                    style={{ animationDelay: `${60 + index * 40}ms` }}
                  >
                    <span className="text-xs font-sans font-semibold tracking-[0.2em] text-accent-soft/70">
                      0{index + 1}
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="rise relative z-10 mt-auto flex flex-col gap-3 pt-10">
            <ButtonLink
              href={hrefFor("/#contacts")}
              variant="light"
              className="w-full"
              onClick={() => setOpen(false)}
            >
              Записаться на сессию
            </ButtonLink>
            <ButtonLink
              href="/login"
              variant="glass"
              className="w-full"
              onClick={() => setOpen(false)}
            >
              Войти в кабинет
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
