import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { buildCasesHref } from "@/lib/cases";
import type { CaseStudyDetail } from "@/types/content/caseStudy";

type CaseDetailHeroProps = {
  caseStudy: CaseStudyDetail;
};

const linkClassName =
  "hover:text-[#8C6A2C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]";

export function CaseDetailHero({ caseStudy }: CaseDetailHeroProps) {
  const categoryHref = buildCasesHref({ category: caseStudy.category, page: 1 });
  // With a judgment image, the result is shown in the band above the image,
  // so the hero badge is only needed when there is no image.
  const showResult =
    !caseStudy.image &&
    caseStudy.category !== "advisory" &&
    Boolean(caseStudy.result);

  return (
    <section className="border-b border-[#E3E8EF] bg-[#FAFBFC]">
      <Container className="pt-10 pb-8 lg:pt-14 lg:pb-12">
        <nav aria-label="Breadcrumb" className="text-sm text-[#0C1C36]/70">
          <ol className="flex flex-wrap items-center gap-3">
            <li>
              <Link href="/" className={linkClassName}>
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-[#8C6A2C]">
              /
            </li>
            <li>
              <Link href="/cases" className={linkClassName}>
                업무 사례
              </Link>
            </li>
            <li aria-hidden="true" className="text-[#8C6A2C]">
              /
            </li>
            <li>
              <Link href={categoryHref} className={linkClassName}>
                {caseStudy.categoryLabel}
              </Link>
            </li>
          </ol>
        </nav>

        <div className="mt-8 max-w-4xl">
          <p className="font-semibold text-[#8C6A2C]">
            {caseStudy.categoryLabel}
            {caseStudy.caseType ? (
              <>
                <span aria-hidden="true" className="mx-2 text-[#C8A96A]">
                  ·
                </span>
                {caseStudy.caseType}
              </>
            ) : null}
          </p>

          <h1 className="font-chosun mt-4 text-[29px] font-normal leading-[1.45] tracking-[-0.02em] break-keep text-balance text-[#0C1C36] sm:text-[36px] lg:text-[40px]">
            {caseStudy.title}
          </h1>

          {showResult ? (
            <div className="mt-6 inline-flex max-w-full items-center rounded-full border border-[#D9C89E] bg-white px-5 py-2.5 text-base font-bold text-[#0C1C36] shadow-[0_14px_34px_rgba(12,28,54,0.07)] sm:px-6 sm:py-3 sm:text-[17px]">
              <span className="shrink-0 text-sm text-[#8C6A2C] sm:text-base">
                결과
              </span>
              <span aria-hidden="true" className="mx-3 h-4 w-px bg-[#D9C89E]" />
              <span className="min-w-0">
                <span className="block truncate">{caseStudy.result}</span>
                {caseStudy.resultDetail ? (
                  <span className="mt-0.5 block truncate text-xs font-semibold text-[#0C1C36]/72 sm:text-sm">
                    {caseStudy.resultDetail}
                  </span>
                ) : null}
              </span>
            </div>
          ) : null}

          {caseStudy.keywords.length > 0 ? (
            <ul aria-label="사건 키워드" className="mt-6 flex flex-wrap gap-2">
              {caseStudy.keywords.map((keyword) => (
                <li
                  key={keyword}
                  className="rounded-md border border-[#E3E8EF] bg-white px-3 py-1.5 text-sm font-medium text-[#3A4A60]"
                >
                  #{keyword}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
