import Link from "next/link";

import type { CaseStudyCardItem } from "@/components/home/CaseStudyCard";
import { LinkActionLabel } from "@/components/home/LinkActionLabel";

type CaseCarouselCardProps = {
  caseStudy: CaseStudyCardItem;
  // Loop copies stay clickable but are skipped by keyboard focus.
  isLoopCopy?: boolean;
};

// Fixed-width card for the home case carousel. Dates and the attorney name are
// intentionally left out (no dates on cases; single-attorney office).
export function CaseCarouselCard({
  caseStudy,
  isLoopCopy = false,
}: CaseCarouselCardProps) {
  const showResult =
    caseStudy.category !== "advisory" && Boolean(caseStudy.result);

  return (
    <Link
      href={`/cases/${caseStudy.slug}`}
      aria-label={`${caseStudy.title} 사례 자세히 보기`}
      prefetch
      draggable={false}
      tabIndex={isLoopCopy ? -1 : undefined}
      className="group flex h-full w-[82vw] max-w-[340px] shrink-0 select-none flex-col rounded-xl border border-[#E3E8EF] bg-white p-6 shadow-[0_16px_40px_rgba(12,28,54,0.06)] transition-[border-color,box-shadow,transform] duration-200 hover:border-[#C8A96A] active:scale-[0.985] active:border-[#C8A96A] data-[pressed=true]:scale-[0.985] data-[pressed=true]:border-[#C8A96A] hover:shadow-[0_24px_56px_rgba(12,28,54,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A] sm:w-[340px] sm:p-7 lg:w-[380px] lg:max-w-none lg:p-8"
    >
      <article className="flex h-full flex-col">
        <p>
          <span className="inline-flex rounded-full bg-[#0C1C36] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white">
            {caseStudy.categoryLabel}
          </span>
        </p>

        <h3 className="mt-5 line-clamp-2 min-h-[3.25rem] break-keep text-lg font-semibold leading-[1.45] tracking-[-0.01em] text-[#0C1C36] transition-colors group-hover:text-[#8C6A2C] lg:min-h-[3.6rem] lg:text-xl">
          {caseStudy.title}
        </h3>

        <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-zinc-600">
          {caseStudy.summary}
        </p>

        <div className="mt-auto pt-6">
          <div className="flex min-h-[4.25rem] items-center justify-between gap-4 border-t border-[#E3E8EF] pt-5">
            {showResult ? (
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rotate-45 border border-[#C8A96A] bg-[#C8A96A]/25"
                />
                <p className="min-w-0 break-keep">
                  <span className="block text-base font-bold leading-snug text-[#8C6A2C]">
                    {caseStudy.result}
                  </span>
                  {caseStudy.resultDetail ? (
                    <span className="mt-0.5 block text-xs font-medium leading-5 text-[#3A4A60]">
                      {caseStudy.resultDetail}
                    </span>
                  ) : null}
                </p>
              </div>
            ) : (
              <span />
            )}
            <LinkActionLabel
              label="자세히 보기"
              className="text-sm font-semibold text-[#0C1C36] transition-colors group-hover:text-[#8C6A2C]"
            />
          </div>
        </div>
      </article>
    </Link>
  );
}

export type CaseCarouselMoreCardContent = {
  href: string;
  titleLines: [string, string];
  description: string;
  actionLabel: string;
};

type CaseCarouselMoreCardProps = CaseCarouselMoreCardContent & {
  isLoopCopy?: boolean;
};

// Closing card of the carousel loop that sends visitors to the case board.
export function CaseCarouselMoreCard({
  href,
  titleLines,
  description,
  actionLabel,
  isLoopCopy = false,
}: CaseCarouselMoreCardProps) {
  return (
    <Link
      href={href}
      prefetch
      draggable={false}
      tabIndex={isLoopCopy ? -1 : undefined}
      className="group flex h-full w-[82vw] max-w-[340px] shrink-0 select-none flex-col justify-between rounded-xl bg-[#0C1C36] p-6 text-white shadow-[0_16px_40px_rgba(12,28,54,0.18)] transition-[box-shadow,transform] duration-200 active:scale-[0.985] data-[pressed=true]:scale-[0.985] hover:shadow-[0_24px_56px_rgba(12,28,54,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A] sm:w-[340px] sm:p-7 lg:w-[380px] lg:max-w-none lg:p-8"
    >
      <div>
        <span aria-hidden="true" className="block h-px w-12 bg-[#C8A96A]" />
        <p className="font-chosun mt-6 text-[26px] leading-[1.35] tracking-[-0.02em] lg:text-[30px]">
          {titleLines[0]}
          <br />
          {titleLines[1]}
        </p>
        <p className="mt-4 break-keep text-sm leading-6 text-white/75">
          {description}
        </p>
      </div>
      <LinkActionLabel
        label={actionLabel}
        className="mt-8 text-base font-semibold text-[#C8A96A]"
      />
    </Link>
  );
}
