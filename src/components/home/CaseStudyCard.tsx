import Link from "next/link";

import type {
  CaseStudyCategory,
  CaseStudyImage,
} from "@/types/content/caseStudy";

export type CaseStudyCardItem = {
  slug: string;
  category: CaseStudyCategory;
  categoryLabel: string;
  title: string;
  summary: string;
  result?: string;
  resultDetail?: string;
  publishedAt?: string;
  displayDate?: string;
  image?: CaseStudyImage;
};

type CaseStudyCardProps = {
  caseStudy: CaseStudyCardItem;
  variant?: "preview" | "board";
};

export function CaseStudyCard({
  caseStudy,
  variant = "preview",
}: CaseStudyCardProps) {
  const isBoard = variant === "board";
  const showResult =
    caseStudy.category !== "advisory" && Boolean(caseStudy.result);
  // On the board every row keeps the result column; a case without a result
  // leaves it as blank space so the rows stay aligned.
  const hasResultColumn = isBoard || showResult;

  return (
    <Link
      href={`/cases/${caseStudy.slug}`}
      aria-label={`${caseStudy.title} 사례 자세히 보기`}
      className={[
        "group block rounded-lg border border-[#E3E8EF] bg-white px-6 shadow-[0_16px_40px_rgba(12,28,54,0.06)] transition duration-300 ease-out hover:-translate-y-1 hover:border-[#C8A96A] hover:shadow-[0_24px_64px_rgba(12,28,54,0.14)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A] sm:px-8 lg:px-10",
        isBoard ? "py-6" : "py-7",
      ].join(" ")}
    >
      <article
        className={[
          "grid gap-6 lg:items-center lg:gap-8",
          hasResultColumn
            ? isBoard
              ? "lg:grid-cols-[120px_minmax(0,1fr)_150px_168px]"
              : "lg:grid-cols-[120px_minmax(0,1fr)_150px_174px]"
            : isBoard
              ? "lg:grid-cols-[120px_minmax(0,1fr)_168px]"
              : "lg:grid-cols-[120px_minmax(0,1fr)_174px]",
        ].join(" ")}
      >
        <div className="flex items-center lg:min-h-20 lg:border-r lg:border-[#E3E8EF]">
          <div>
            <p className="text-base font-bold text-[#0C1C36]">
              {caseStudy.categoryLabel}
            </p>
            <span
              aria-hidden="true"
              className="mt-3 block h-px w-16 bg-[#C8A96A]"
            />
          </div>
        </div>

        <div className="min-w-0 lg:pr-4">
          <h3 className="line-clamp-2 break-keep text-xl font-semibold leading-snug tracking-[-0.01em] text-[#0C1C36] transition-colors group-hover:text-[#8C6A2C]">
            {caseStudy.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-zinc-600 sm:line-clamp-2 sm:text-base">
            {caseStudy.summary}
          </p>
        </div>

        {showResult ? (
          <div className="flex justify-start lg:justify-center lg:border-l lg:border-[#E3E8EF] lg:pl-8">
            <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border border-[#C8A96A] text-center text-[#0C1C36]">
              <p className="max-w-[88px] break-keep text-balance text-xl font-bold leading-snug text-[#8C6A2C]">
                {caseStudy.result}
              </p>
              {caseStudy.resultDetail ? (
                <p className="mt-1 max-w-[88px] break-keep text-balance text-xs font-semibold leading-5 text-[#0C1C36]">
                  {caseStudy.resultDetail}
                </p>
              ) : null}
            </div>
          </div>
        ) : hasResultColumn ? (
          <div
            aria-hidden="true"
            className="hidden lg:block lg:h-28 lg:border-l lg:border-[#E3E8EF]"
          />
        ) : null}

        <div className="flex items-center justify-between gap-4 border-t border-[#E3E8EF] pt-5 text-sm font-medium text-[#0C1C36] lg:border-l lg:border-t-0 lg:py-4 lg:pl-8">
          <time dateTime={caseStudy.publishedAt}>
            {caseStudy.displayDate ?? caseStudy.publishedAt}
          </time>
          <span className="inline-flex items-center justify-end whitespace-nowrap text-right text-sm font-semibold text-[#0C1C36] transition-colors group-hover:text-[#8C6A2C]">
            사례 자세히 보기
            <span
              aria-hidden="true"
              className="ml-2 text-2xl leading-none transition-transform group-hover:translate-x-1.5"
            >
              →
            </span>
          </span>
        </div>
      </article>
    </Link>
  );
}
