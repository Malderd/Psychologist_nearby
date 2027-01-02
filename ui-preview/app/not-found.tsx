import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-primary px-6 text-center text-primary-foreground">
      <p className="text-xs font-medium uppercase tracking-[0.24em] text-accent-soft">
        Ошибка 404
      </p>
      <h1 className="mt-5 max-w-xl font-serif text-4xl leading-tight text-balance sm:text-5xl">
        Такой страницы нет — но выход есть
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-primary-foreground/75">
        Возможно, ссылка устарела. Вернитесь на главную или посмотрите
        тестирование.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="light">
          На главную
        </ButtonLink>
        <ButtonLink
          href="/testing"
          variant="ghost"
          className="text-primary-foreground hover:text-accent-soft"
        >
          Пройти диагностику <span aria-hidden>→</span>
        </ButtonLink>
      </div>
    </main>
  );
}
