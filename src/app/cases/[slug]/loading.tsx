import { Container } from "@/components/ui/Container";

// Shown instantly while a case page loads, so a tap never looks ignored.
export default function CaseDetailLoading() {
  const bar = "rounded bg-[#E3E8EF] motion-safe:animate-pulse";

  return (
    <main className="bg-white" aria-busy="true">
      <p className="sr-only" role="status">
        사례를 불러오는 중입니다.
      </p>
      <section className="border-b border-[#E3E8EF] bg-[#FAFBFC]">
        <Container size="article" className="pt-10 pb-8 lg:py-14">
          <div aria-hidden="true">
            <div className={`${bar} h-4 w-32`} />
            <div className={`${bar} mt-8 h-4 w-12`} />
            <div className="mt-5 max-w-3xl space-y-3">
              <div className={`${bar} h-8 w-full sm:h-10`} />
              <div className={`${bar} h-8 w-4/5 sm:h-10`} />
              <div className={`${bar} h-8 w-2/5 sm:h-10`} />
            </div>
            <div className={`${bar} mt-7 h-11 w-40 rounded-full`} />
          </div>
        </Container>
      </section>
      <Container size="article" className="py-12 lg:py-16">
        <div aria-hidden="true" className="max-w-3xl">
          <div className={`${bar} h-6 w-40`} />
          <div className="mt-6 space-y-3">
            <div className={`${bar} h-4 w-full`} />
            <div className={`${bar} h-4 w-full`} />
            <div className={`${bar} h-4 w-11/12`} />
            <div className={`${bar} h-4 w-3/5`} />
          </div>
        </div>
      </Container>
    </main>
  );
}
