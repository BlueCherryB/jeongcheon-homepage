import { Button } from "@/components/ui/Button";
import { officeContact } from "@/data/contact";
import type { CaseStudyDetail } from "@/types/content/caseStudy";

type CaseInfoPanelProps = {
  caseStudy: CaseStudyDetail;
  headingId: string;
  /** Off on mobile, where the consultation box follows right after. */
  showConsultation?: boolean;
};

function ConsultationBlock() {
  return (
    <div className="bg-[#0C1C36] px-6 py-6 text-white">
      <p className="font-semibold">비슷한 상황이신가요?</p>
      <p className="mt-2 text-sm leading-6 text-white/75">
        변호사가 직접 듣고, 직접 답합니다.
      </p>
      <a
        href={officeContact.phoneHref}
        className="mt-4 block text-xl font-bold tracking-[0.01em] text-[#D4B97F] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]"
      >
        {officeContact.phoneDisplay}
      </a>
      <Button href="/#consultation" className="mt-4 w-full border-[#C8A96A] py-3.5">
        상담 예약하기
      </Button>
    </div>
  );
}

/**
 * Case facts (field, type, result) with a consultation link. Sticky beside
 * the article on desktop; shown after the article on mobile, without the
 * consultation part.
 */
export function CaseInfoPanel({
  caseStudy,
  headingId,
  showConsultation = true,
}: CaseInfoPanelProps) {
  const showResult =
    caseStudy.category !== "advisory" && Boolean(caseStudy.result);
  const facts = [
    { term: "분야", detail: caseStudy.categoryLabel },
    { term: "사건 유형", detail: caseStudy.caseType },
    { term: "결과", detail: showResult ? caseStudy.result : undefined },
    {
      term: "세부 결과",
      detail: showResult ? caseStudy.resultDetail : undefined,
    },
  ].filter((fact): fact is { term: string; detail: string } => Boolean(fact.detail));

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-[18px] border border-[#E3E8EF] bg-white shadow-[0_18px_54px_rgba(12,28,54,0.05)]"
    >
      <div className="px-6 py-6">
        <h2 id={headingId} className="text-base font-bold text-[#0C1C36]">
          사건 정보
        </h2>
        <dl className="mt-4 divide-y divide-[#E3E8EF] border-y border-[#E3E8EF]">
          {facts.map((fact) => (
            <div key={fact.term} className="grid grid-cols-[76px_1fr] gap-3 py-3 text-sm">
              <dt className="text-[#3A4A60]">{fact.term}</dt>
              <dd
                className={
                  fact.term === "결과"
                    ? "font-bold text-[#8C6A2C]"
                    : "font-semibold text-[#0C1C36]"
                }
              >
                {fact.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {showConsultation ? <ConsultationBlock /> : null}
    </section>
  );
}
