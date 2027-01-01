import Link from "next/link";
import { navigation, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:gap-10 sm:px-6 sm:py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-serif text-xl sm:text-2xl">{site.brand}</p>
          <p className="mt-2 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-accent-soft sm:text-xs sm:tracking-[0.2em]">
            {site.tagline} для женщин 40+
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-primary-foreground/70">
            {site.description}
          </p>
        </div>

        <nav aria-label="Навигация в подвале">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary-foreground/50">
            Разделы
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-primary-foreground/80 transition-colors hover:text-primary-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary-foreground/50">
            Связаться
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a
                href={site.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-foreground/80 transition-colors hover:text-primary-foreground"
              >
                Telegram — @NataliaPaeglis
              </a>
            </li>
            <li>
              <Link
                href="/#contacts"
                className="text-primary-foreground/80 transition-colors hover:text-primary-foreground"
              >
                Форма записи
              </Link>
            </li>
            <li>
              <Link
                href="/account"
                className="text-primary-foreground/80 transition-colors hover:text-primary-foreground"
              >
                Личный кабинет
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© Наталья Паэглис. Частная практика.</p>
          <p>Прототип обновлённого интерфейса — данные демонстрационные</p>
        </div>
      </div>
    </footer>
  );
}
