import Link from "next/link";

import { CaseCarousel } from "@/components/home/CaseCarousel";
import { LinkActionLabel } from "@/components/home/LinkActionLabel";
import type { CaseStudyCardItem } from "@/components/home/CaseStudyCard";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { homepageContent } from "@/data/homepage";
import { buildCasesHref } from "@/lib/cases";

type CasesSectionProps = {
  caseStudies: CaseStudyCardItem[];
};

const categoryLinks = [
  { label: "형사 사례", category: "criminal" },
  { label: "민사 사례", category: "civil" },
  { label: "이혼·가사 사례", category: "family" },
] as const;

export function CasesSection({ caseStudies }: CasesSectionProps) {
  const { cases } = homepageContent;

  return (
    <section id={cases.id} className="overflow-hidden bg-[#FAFBFC]">
      <div className="py-24 lg:py-32">
        <Container>
          <div className="text-center">
            <Eyebrow align="center">{cases.eyebrow}</Eyebrow>

            <h2 className="font-chosun mx-auto mt-9 max-w-4xl text-[28px] font-normal leading-[1.45] tracking-[-0.02em] text-[#0C1C36] sm:text-[34px] lg:text-[38px]">
              <span className="block sm:inline">정천의 수행 사례를</span>
              <span aria-hidden="true" className="hidden sm:inline">
                {" "}
              </span>
              <span className="block sm:inline">소개합니다.</span>
            </h2>
          </div>
        </Container>

        {caseStudies.length > 0 ? (
          <div className="mt-10 lg:mt-12">
            <CaseCarousel
              caseStudies={caseStudies}
              moreHref={cases.viewAllHref}
            />
          </div>
        ) : null}

        <Container className="mt-12 flex flex-col items-center text-center lg:mt-14">
          <Link
            href={cases.viewAllHref}
            className="group inline-flex w-full max-w-sm items-center justify-center bg-[#0C1C36] px-8 py-4 text-base font-semibold text-white shadow-[0_12px_28px_rgba(12,28,54,0.18)] transition-[background-color,transform] duration-200 hover:bg-[#081428] active:scale-[0.98] active:bg-[#081428] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A] sm:w-auto sm:min-w-80"
          >
            <LinkActionLabel label={cases.viewAllLabel} />
          </Link>

          <nav aria-label="분야별 수행 사례" className="mt-6">
            <ul className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2 text-sm font-medium text-[#3A4A60]">
              {categoryLinks.map((link, index) => (
                <li key={link.category} className="flex items-center">
                  {index > 0 ? (
                    <span aria-hidden="true" className="mx-2 text-[#C8A96A]">
                      ·
                    </span>
                  ) : null}
                  <Link
                    href={buildCasesHref({ category: link.category, page: 1 })}
                    className="underline-offset-4 transition-colors hover:text-[#8C6A2C] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-8 text-xs leading-5 text-zinc-500 sm:text-sm">
            {cases.disclaimer}
          </p>
        </Container>
      </div>
    </section>
  );
}
