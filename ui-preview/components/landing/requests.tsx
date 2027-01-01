import { requests } from "@/lib/site";

export function Requests() {
  return (
    <section id="requests" className="scroll-mt-24 border-b border-border">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 md:py-28">
        <div className="max-w-2xl">
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.22em]">
            Запросы
          </p>
          <h2 className="mt-4 font-serif text-[1.65rem] leading-[1.15] text-balance sm:mt-5 sm:text-4xl sm:leading-tight">
            С чем приходят
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted-foreground sm:mt-5 sm:text-base">
            Если узнаёте себя хотя бы в одном пункте — это уже повод поговорить
            со специалистом. Приходить «с готовым запросом» не обязательно.
          </p>
        </div>

        <div className="mt-9 grid gap-x-16 sm:mt-12 md:grid-cols-2">
          {requests.map((request) => (
            <article
              key={request.title}
              className="border-t border-border py-5 last:border-b sm:py-6 md:[&:nth-last-child(2)]:border-b"
            >
              <h3 className="font-serif text-lg leading-snug text-balance sm:text-xl">
                {request.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {request.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
