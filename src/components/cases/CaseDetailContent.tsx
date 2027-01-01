import Link from "next/link";

import { CaseConsultationCta } from "@/components/cases/CaseConsultationCta";
import { CaseDetailSection } from "@/components/cases/CaseDetailSection";
import { CaseInfoPanel } from "@/components/cases/CaseInfoPanel";
import { CaseJudgmentImage } from "@/components/cases/CaseJudgmentImage";
import { CaseKeyPoints } from "@/components/cases/CaseKeyPoints";
import { CaseNeighborNav } from "@/components/cases/CaseNeighborNav";
import {
  PortableTextContent,
  portableTextToPlainText,
} from "@/components/cases/PortableTextContent";
import { Container } from "@/components/ui/Container";
import { buildCasesHref, type CaseStudyNeighbors } from "@/lib/cases";
import { getLegacyCaseStudySections } from "@/lib/content/caseStudyArticle";
import type { CaseStudyDetail } from "@/types/content/caseStudy";

type CaseDetailContentProps = {
  caseStudy: CaseStudyDetail;
  neighbors: CaseStudyNeighbors;
};

export function CaseDetailContent({
  caseStudy,
  neighbors,
}: CaseDetailContentProps) {
  const hasArticleBody = portableTextToPlainText(caseStudy.articleBody).length > 0;
  const legacySections = hasArticleBody ? [] : getLegacyCaseStudySections(caseStudy);
  const categoryHref = buildCasesHref({ category: caseStudy.category, page: 1 });

  return (
    <Container size="article" className="pt-6 pb-10 lg:pt-12 lg:pb-20">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-10">
        <div className="min-w-0 space-y-6 lg:space-y-8">
          <CaseJudgmentImage caseStudy={caseStudy} />
          <CaseKeyPoints keyPoints={caseStudy.keyPoints} />

          <div className="lg:rounded-[22px] lg:border lg:border-[#E3E8EF] lg:bg-white lg:px-10 lg:shadow-[0_18px_54px_rgba(12,28,54,0.05)]">
            {hasArticleBody ? (
              <div className="py-8 max-lg:[&_h3]:text-xl lg:py-12">
                <PortableTextContent
                  value={caseStudy.articleBody}
                  variant="article"
                  tone="caseStudy"
                  useNumberedSectionHeadings={caseStudy.useNumberedSectionHeadings}
                />
              </div>
            ) : (
              legacySections.map((section) => (
                <CaseDetailSection
                  key={section.title}
                  number={section.number}
                  title={section.title}
                  icon={section.icon}
                >
                  <PortableTextContent
                    value={section.value}
                    variant={section.variant}
                    tone="caseStudy"
                  />
                </CaseDetailSection>
              ))
            )}
          </div>
        </div>

        <aside className="hidden lg:sticky lg:top-28 lg:block">
          <CaseInfoPanel caseStudy={caseStudy} headingId="case-info-heading-desktop" />
        </aside>
      </div>

      <div className="mt-8 lg:hidden">
        <CaseInfoPanel
          caseStudy={caseStudy}
          headingId="case-info-heading-mobile"
          showConsultation={false}
        />
      </div>

      <CaseNeighborNav neighbors={neighbors} categoryLabel={caseStudy.categoryLabel} />

      <div className="mt-10 flex justify-end">
        <Link
          href={categoryHref}
          aria-label={`${caseStudy.categoryLabel} 업무 사례 목록으로 이동`}
          className="inline-flex items-center justify-center border border-[#C8A96A] bg-white px-6 py-3 text-sm font-semibold text-[#0C1C36] transition-colors hover:text-[#8C6A2C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A] max-sm:w-full"
        >
          {caseStudy.categoryLabel} 사례 목록
        </Link>
      </div>

      <CaseConsultationCta />
    </Container>
  );
}
