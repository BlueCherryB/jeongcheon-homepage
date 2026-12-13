import Link from "next/link";

import {
  CaseStudyCard,
  type CaseStudyCardItem,
} from "@/components/home/CaseStudyCard";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { homepageContent } from "@/data/homepage";
import { buildCasesHref, type CaseFilterValue } from "@/lib/cases";

type CasesSectionProps = {
  caseStudies: CaseStudyCardItem[];
};

export function CasesSection({ caseStudies }: CasesSectionProps) {
  const { cases } = homepageContent;
  const filterHrefs: CaseFilterValue[] = [
    "all",
    "criminal",
    "civil",
    "family",
    "advisory",
  ];

  return (
    <section id={cases.id} className="bg-[#FAFBFC]">
      <Container className="py-24 lg:py-32">
        <div className="text-center">
          <Eyebrow align="center">{cases.eyebrow}</Eyebrow>

          <h2 className="font-chosun mx-auto mt-9 max-w-4xl text-[28px] font-normal leading-[1.45] tracking-[-0.02em] text-[#102B52] sm:text-[34px] lg:text-[38px]">
            <span className="block sm:inline">정천의 수행 사례를</span>
            <span aria-hidden="true" className="hidden sm:inline">
              {" "}
            </span>
            <span className="block sm:inline">
              소개합니다.
            </span>
          </h2>
        </div>

        <div className="mt-16 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div
            aria-label="사례 카테고리"
            className="flex flex-wrap gap-3"
            role="group"
          >
            {cases.filters.map((filter, index) => {
              const isSelected = index === 0;
              const category = filterHrefs[index] ?? "all";

              return (
                <Link
                  key={filter}
                  href={buildCasesHref({ category, page: 1 })}
                  className={[
                    "inline-flex min-w-24 items-center justify-center rounded-full border px-7 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]",
                    isSelected
                      ? "border-[#102B52] bg-[#102B52] text-white"
                      : "border-[#D3D9E2] bg-white/70 text-[#102B52] hover:border-[#C8A96A] hover:text-[#8C6A2C]",
                  ].join(" ")}
                >
                  {filter}
                </Link>
              );
            })}
          </div>

          <Link
            href={cases.viewAllHref}
            className="inline-flex items-center justify-center border border-[#C8A96A] bg-transparent px-8 py-3 text-sm font-semibold text-[#102B52] transition-colors hover:text-[#8C6A2C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A] md:min-w-44"
          >
            <span>{cases.viewAllLabel}</span>
            <span aria-hidden="true" className="ml-5 text-[#8C6A2C]">
              →
            </span>
          </Link>
        </div>

        {caseStudies.length > 0 ? (
          <div className="mt-8 flex flex-col gap-3">
            {caseStudies.map((caseStudy) => (
              <CaseStudyCard key={caseStudy.slug} caseStudy={caseStudy} />
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
