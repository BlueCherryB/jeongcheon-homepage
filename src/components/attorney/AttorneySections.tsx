import Link from "next/link";

import { AttorneyIntroductionSection } from "@/components/attorney/AttorneyIntroductionSection";
import { CaseStudyCard } from "@/components/home/CaseStudyCard";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { AttorneyProfile } from "@/data/attorney";
import type { CaseStudyListItem } from "@/types/content/caseStudy";

type AttorneySectionsProps = {
  attorney: AttorneyProfile;
  representativeCases: CaseStudyListItem[];
};

function SmallIcon() {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E3E8EF] bg-[#FAFBFC] text-[#8C6A2C]"
    >
      ✓
    </span>
  );
}

export function AttorneySections({
  attorney,
  representativeCases,
}: AttorneySectionsProps) {
  return (
    <>
      {/*
      <section className="bg-[#FAFBFC]">
        <Container className="py-20">
          <h2 className="font-chosun text-[36px] font-normal tracking-[-0.02em] text-[#0C1C36]">
            {attorney.greetingTitle}
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {attorney.greetingParagraphs.map((paragraph, index) => (
              <div
                key={paragraph}
                className="rounded-[18px] border border-[#E3E8EF] bg-white p-6"
              >
                <p className="text-sm font-semibold text-[#8C6A2C]">
                  0{index + 1}
                </p>
                <p className="mt-4 break-keep leading-8 text-[#0C1C36]/78">
                  {paragraph}
                </p>
              </div>
            ))}
          </div>
          <blockquote className="mt-8 rounded-[22px] border border-[#E3E8EF] bg-white px-8 py-7 text-center">
            <p className="font-chosun text-[28px] font-normal leading-[1.45] tracking-[-0.02em] text-[#0C1C36]">
              구조와 맥락부터 이해하고, 결과를 함께 만들어가는 말을
              전합니다.
            </p>
          </blockquote>
        </Container>
      </section>
      */}

      <AttorneyIntroductionSection introduction={attorney.introduction} />

      {representativeCases.length > 0 ? (
        <section className="bg-[#FAFBFC]">
          <Container className="py-20">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <h2 className="font-chosun text-[36px] font-normal tracking-[-0.02em] text-[#0C1C36]">
                대표 업무 사례
              </h2>
              <Link
                href="/cases"
                className="text-sm font-semibold text-[#0C1C36] hover:text-[#8C6A2C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A]"
              >
                더 많은 업무 사례 보기 →
              </Link>
            </div>
            <div className="mt-8 flex flex-col gap-3">
              {representativeCases.map((caseStudy) => (
                <CaseStudyCard key={caseStudy.slug} caseStudy={caseStudy} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <section className="bg-white">
        <Container className="py-20">
          <h2 className="font-chosun text-[36px] font-normal tracking-[-0.02em] text-[#0C1C36]">
            업무 원칙
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {attorney.principles.map((principle) => (
              <div key={principle.title} className="border-t border-[#E3E8EF] pt-6">
                <SmallIcon />
                <h3 className="mt-4 font-semibold text-[#0C1C36]">
                  {principle.title}
                </h3>
                <p className="mt-3 break-keep text-sm leading-7 text-[#0C1C36]/68">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-[#0C1C36]">
        <Container className="py-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-chosun text-[32px] font-normal tracking-[-0.02em] text-white">
                지금, 당신의 문제를 함께 해결하겠습니다.
              </h2>
              <p className="mt-4 max-w-2xl break-keep text-base leading-8 text-white/72">
                정천은 의뢰인의 상황에 맞는 최선의 해결책을 제시합니다.
              </p>
            </div>
            <Button href="/#consultation" className="h-14 border-[#C8A96A] px-7">
              상담 문의하기
              <span aria-hidden="true" className="ml-2 text-[#C8A96A]">
                →
              </span>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
