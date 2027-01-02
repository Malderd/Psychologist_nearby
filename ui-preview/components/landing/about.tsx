import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";

const highlights = [
  "Выгорание и усталость",
  "Тревожность",
  "Кризис смыслов и возрастной кризис",
  "Ощущение, что потеряла себя",
];

export function About() {
  return (
    <section id="about" className="bg-paper scroll-mt-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-10 lg:gap-20 lg:py-32">
        <div className="reveal">
          <div className="relative mx-auto w-full max-w-[18rem] md:mx-0 lg:max-w-[19rem]">
            <div
              aria-hidden
              className="absolute -inset-3 -z-10 rounded-[2.75rem] border border-accent/25 sm:-inset-4"
            />
            <div className="overflow-hidden rounded-[2.25rem] bg-surface-strong shadow-[var(--shadow-soft)]">
              <Image
                src="/images/third.jpg"
                alt="Наталья Паэглис за рабочим столом при тёплом свете лампы"
                width={230}
                height={230}
                sizes="288px"
                className="aspect-square w-full object-cover"
              />
            </div>
          </div>
          <p className="mx-auto mt-6 flex max-w-[18rem] items-start gap-3 text-sm leading-relaxed text-muted-foreground md:mx-0 md:mt-7 md:max-w-none">
            <span aria-hidden className="mt-2 h-px w-6 shrink-0 bg-clay" />
            Два высших образования — экономическое и психолого-педагогическое,
            две переподготовки гособразца, частная практика.
          </p>
        </div>

        <div className="reveal">
          <SectionLabel>Обо мне</SectionLabel>
          <h2 className="mt-5 font-serif text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.05] font-medium tracking-[-0.015em] text-balance">
            Жизнь можно менять и{" "}
            <em className="text-accent italic whitespace-nowrap">после сорока</em>
            {" — "}и не один раз
          </h2>

          <div className="mt-7 flex flex-col gap-4 text-[0.98rem] leading-relaxed text-muted-foreground sm:mt-8 sm:gap-5 sm:text-[1.05rem]">
            <p>
              Приветствую! Меня зовут{" "}
              <strong className="font-semibold whitespace-nowrap text-foreground">
                Наталья Паэглис
              </strong>
              , я психолог-консультант и нейротренер, веду частную практику.
              Работаю с женщинами, которые живут «правильную» жизнь, но потеряли
              в ней себя.
            </p>
            <p>
              Использую КПТ и методы нейроинтеграции: сначала снимаем тревогу и
              напряжение, потом выстраиваем новую опору.
            </p>
            <p>
              Сама прошла путь, который знаком многим моим клиенткам: была
              администратором в отеле, работала в энергетической компании, затем
              12 лет в школе — учитель, руководитель методического объединения,
              классный руководитель. В какой-то момент поняла, что хочу помогать
              людям иначе.
            </p>
            <p>
              Хорошо знаю, как возвращать себе ресурс и радость в обычной жизни,
              а не только на кушетке.
            </p>
          </div>

          <div className="mt-10 rounded-[1.75rem] border border-foreground/8 bg-paper/70 p-6 shadow-[var(--shadow-card)] sm:p-8">
            <p className="font-serif text-2xl">С чем помогаю</p>
            <ul className="mt-5 grid gap-2.5 lg:grid-cols-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 rounded-2xl border border-accent/20 bg-gradient-to-r from-accent/12 to-transparent px-4 py-2.5 text-sm font-medium text-foreground"
                >
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-clay" />
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink
              href="/testing"
              variant="ghost"
              className="mt-6 text-sm font-semibold text-primary hover:text-accent"
            >
              Пройти экспресс-диагностику PHQ-9 и GAD-7
              <span aria-hidden className="text-base leading-none">→</span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
