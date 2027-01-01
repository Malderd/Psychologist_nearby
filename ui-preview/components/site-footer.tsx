import Link from "next/link";
import { navigation, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-deep grain relative isolate overflow-hidden text-primary-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
          <div>
            <p className="font-serif text-[clamp(2rem,3.6vw,2.9rem)] leading-none tracking-[-0.01em]">
              {site.brand}
            </p>
            <p className="mt-3 text-[0.68rem] font-semibold tracking-[0.24em] text-accent-soft uppercase">
              {site.tagline} · женщины 40+
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-primary-foreground/65">
              {site.description}
            </p>
            <Link
              href="/#contacts"
              className="mt-8 inline-flex items-center gap-2 border-b border-accent-soft/50 pb-1 font-serif text-xl text-primary-foreground transition-colors hover:border-accent-soft hover:text-accent-soft"
            >
              Записаться на бесплатную сессию
              <span aria-hidden>↗</span>
            </Link>
          </div>

          <nav aria-label="Навигация в подвале">
            <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-primary-foreground/45 uppercase">
              Разделы
            </p>
            <ul className="mt-5 flex flex-col gap-3 text-[0.95rem]">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-primary-foreground/75 transition-colors hover:text-accent-soft"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-primary-foreground/45 uppercase">
              Связаться
            </p>
            <ul className="mt-5 flex flex-col gap-3 text-[0.95rem]">
              <li>
                <a
                  href={site.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-foreground/75 transition-colors hover:text-accent-soft"
                >
                  Telegram — @NataliaPaeglis
                </a>
              </li>
              <li>
                <Link
                  href="/#contacts"
                  className="text-primary-foreground/75 transition-colors hover:text-accent-soft"
                >
                  Форма записи
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="text-primary-foreground/75 transition-colors hover:text-accent-soft"
                >
                  Личный кабинет
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="hairline mt-14 h-px" />

        <div className="mt-6 flex flex-col gap-2 text-xs text-primary-foreground/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© Наталья Паэглис. Частная практика.</p>
          <p>Прототип обновлённого интерфейса — данные демонстрационные</p>
        </div>
      </div>
    </footer>
  );
}
