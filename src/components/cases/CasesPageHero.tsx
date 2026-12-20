import Link from "next/link";

import { Container } from "@/components/ui/Container";

type CasesPageHeroProps = {
  title: string;
  /** Set on a category list; adds the category as the last breadcrumb. */
  categoryLabel?: string;
};

const breadcrumbLinkClassName =
  "hover:text-[#8C6A2C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]";

export function CasesPageHero({ title, categoryLabel }: CasesPageHeroProps) {
  return (
    <section className="overflow-hidden border-b border-[#E3E8EF] bg-[#FAFBFC]">
      <Container className="relative py-16 lg:py-20">
        <div className="relative z-10 max-w-2xl">
          <nav aria-label="Breadcrumb" className="text-sm text-[#0C1C36]/70">
            <ol className="flex items-center gap-3">
              <li>
                <Link href="/" className={breadcrumbLinkClassName}>
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#8C6A2C]">
                ›
              </li>
              {categoryLabel ? (
                <>
                  <li>
                    <Link href="/cases" className={breadcrumbLinkClassName}>
                      업무 사례
                    </Link>
                  </li>
                  <li aria-hidden="true" className="text-[#8C6A2C]">
                    ›
                  </li>
                  <li aria-current="page" className="font-medium text-[#0C1C36]">
                    {categoryLabel}
                  </li>
                </>
              ) : (
                <li aria-current="page" className="font-medium text-[#0C1C36]">
                  업무 사례
                </li>
              )}
            </ol>
          </nav>

          <h1 className="font-chosun mt-7 text-[44px] font-normal leading-tight tracking-[-0.02em] text-[#0C1C36] sm:text-[56px]">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-[#0C1C36]/80 sm:text-lg">
            정천이 의뢰인의 권익을 지키고 최선의 결과를 이끌어낸 사례를 소개합니다.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 hidden h-52 w-[42%] -translate-y-1/2 lg:block"
        >
          <div className="absolute inset-y-0 right-0 w-full bg-[linear-gradient(90deg,rgba(250,251,252,0)_0%,rgba(255,255,255,0.72)_38%,rgba(250,251,252,0)_100%)]" />
          <div className="absolute bottom-9 right-12 h-px w-72 bg-[#C8A96A]/40" />
          <div className="absolute bottom-16 right-20 h-px w-56 bg-[#0C1C36]/10" />
          <div className="absolute bottom-[5.75rem] right-28 h-px w-64 bg-[#0C1C36]/10" />
          <div className="absolute right-8 top-4 h-36 w-36 rounded-full border border-[#C8A96A]/45" />
          <div className="absolute right-20 top-12 h-16 w-16 rounded-full border border-[#C8A96A]/35" />
        </div>
      </Container>
    </section>
  );
}
