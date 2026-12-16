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

  const viewAllLink = (
    <Link
      href={cases.viewAllHref}
      className="inline-flex items-center justify-center border border-[#C8A96A] bg-transparent px-5 py-2.5 text-sm font-semibold text-[#0C1C36] transition-colors hover:text-[#8C6A2C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A] sm:px-7 sm:py-3"
    >
      <span>{cases.viewAllLabel}</span>
      <span aria-hidden="true" className="ml-3 text-[#8C6A2C] sm:ml-5">
        →
      </span>
    </Link>
  );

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
          <div className="mt-14">
            <CaseCarousel caseStudies={caseStudies} trailing={viewAllLink} />
          </div>
        ) : (
          <Container className="mt-12 flex justify-center">
            {viewAllLink}
          </Container>
        )}

        <Container>
          <p className="mt-6 text-center text-xs leading-5 text-zinc-500 sm:text-sm">
            {cases.disclaimer}
          </p>
        </Container>
      </div>
    </section>
  );
}
