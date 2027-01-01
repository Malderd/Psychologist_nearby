import { requests } from "@/lib/site";

export function Requests() {
  return (
    <section id="requests" className="scroll-mt-24 border-b border-border">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">
            Запросы
          </p>
          <h2 className="mt-5 font-serif text-3xl leading-tight text-balance sm:text-4xl">
            С чем приходят
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            Если узнаёте себя хотя бы в одном пункте — это уже повод поговорить
            со специалистом. Приходить «с готовым запросом» не обязательно.
          </p>
        </div>

        <div className="mt-12 grid gap-x-16 md:grid-cols-2">
          {requests.map((request) => (
            <article
              key={request.title}
              className="border-t border-border py-6 last:border-b md:[&:nth-last-child(2)]:border-b"
            >
              <h3 className="font-serif text-xl leading-snug text-balance">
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
