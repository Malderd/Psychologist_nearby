import Image from "next/image";

const highlights = [
  "Выгорание и усталость",
  "Тревожность",
  "Кризис смыслов и возрастной кризис",
  "Ощущение, что потеряла себя",
];

export function About() {
  return (
    <section id="about" className="scroll-mt-24 border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <div className="overflow-hidden rounded-[2rem] bg-surface-strong">
            <Image
              src="/images/workspace.jpg"
              alt="Наталья Паэглис за работой"
              width={632}
              height={479}
              sizes="(min-width: 1024px) 420px, 90vw"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Два высших образования — экономическое и психолого-педагогическое,
            две переподготовки гособразца, частная практика.
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">
            Обо мне
          </p>
          <h2 className="mt-5 max-w-xl font-serif text-3xl leading-tight text-balance sm:text-4xl">
            Жизнь можно менять и после сорока — и не один раз
          </h2>

          <div className="mt-7 flex flex-col gap-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Приветствую! Меня зовут{" "}
              <strong className="font-medium text-foreground">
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

          <div className="mt-10 border-t border-border pt-7">
            <p className="font-serif text-xl">С чем помогаю</p>
            <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-baseline gap-3 text-sm text-foreground"
                >
                  <span aria-hidden className="h-px w-4 shrink-0 bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
