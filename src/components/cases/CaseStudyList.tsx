import {
  CaseStudyCard,
  type CaseStudyCardItem,
} from "@/components/home/CaseStudyCard";

type CaseStudyListProps = {
  caseStudies: CaseStudyCardItem[];
};

// Board rows always keep the result column, even when a case (e.g. legal
// advice) has no result, so every row lines up with the header below.
export function CaseStudyList({ caseStudies }: CaseStudyListProps) {
  return (
    <div>
      <div
        aria-hidden="true"
        className="mb-1 hidden rounded-md border border-[#E3E8EF] bg-white/45 px-10 py-3 text-sm font-semibold text-[#0C1C36] lg:grid lg:grid-cols-[120px_minmax(0,1fr)_150px_168px] lg:gap-8"
      >
        <div>분야</div>
        <div>사건명</div>
        <div className="text-center">결과</div>
        <div />
      </div>

      {caseStudies.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {caseStudies.map((caseStudy) => (
            <CaseStudyCard
              key={caseStudy.slug}
              caseStudy={caseStudy}
              variant="board"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-[#E3E8EF] bg-white px-6 py-12 text-center text-[#0C1C36]/70 shadow-[0_16px_40px_rgba(12,28,54,0.04)] sm:px-8">
          조건에 맞는 업무 사례가 없습니다.
        </div>
      )}
    </div>
  );
}
