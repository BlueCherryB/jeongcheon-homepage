import Link from "next/link";

import { CaseCarousel } from "@/components/home/CaseCarousel";
import type { CaseStudyCardItem } from "@/components/home/CaseStudyCard";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { homepageContent } from "@/data/homepage";

type CasesSectionProps = {
  caseStudies: CaseStudyCardItem[];
};

export function CasesSection({ caseStudies }: CasesSectionProps) {
  const { cases } = homepageContent;

  return (
    <section id={cases.id} className="overflow-hidden bg-[#FAFBFC]">
      <div className="py-24 lg:py-32">
        <Container>
          <div className="text-center">
            <Eyebrow align="center">{cases.eyebrow}</Eyebrow>

            <h2 className="font-chosun mx-auto mt-9 max-w-4xl text-[28px] font-normal leading-[1.45] tracking-[-0.02em] text-[#0C1C36] sm:text-[34px] lg:text-[38px]">
              <span className="block sm:inline">정천의 업무 사례를</span>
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
              boardLabel={cases.viewAllLabel}
            />
          </div>
        ) : (
          <Container className="mt-12 flex justify-center">
            <Link
              href={cases.viewAllHref}
              className="inline-flex items-center bg-[#0C1C36] px-8 py-4 font-semibold text-white"
            >
              {cases.viewAllLabel} →
            </Link>
          </Container>
        )}

        <Container className="text-center">
          <p className="mt-6 text-xs leading-5 text-zinc-500 sm:text-sm">
            {cases.disclaimer}
          </p>
        </Container>
      </div>
    </section>
  );
}
