"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { CaseCarouselMoreCardContent } from "@/components/home/CaseCarouselCard";
import { CaseCarouselTrack } from "@/components/home/CaseCarouselTrack";
import type { CaseStudyCardItem } from "@/components/home/CaseStudyCard";
import { LinkActionLabel } from "@/components/home/LinkActionLabel";
import { buildCasesHref, type CaseFilterValue } from "@/lib/cases";

type CaseCarouselProps = {
  caseStudies: CaseStudyCardItem[];
  boardLabel: string;
};

type CategoryTab = {
  value: CaseFilterValue;
  label: string;
};

const categoryTabs: readonly CategoryTab[] = [
  { value: "all", label: "전체" },
  { value: "criminal", label: "형사" },
  { value: "civil", label: "민사" },
  { value: "family", label: "가사" },
  { value: "advisory", label: "기타" },
];

function getMoreCard(tab: CategoryTab): CaseCarouselMoreCardContent {
  if (tab.value === "all") {
    return {
      href: buildCasesHref({ category: "all", page: 1 }),
      titleLines: ["더 많은", "업무 사례"],
      description: "형사·민사·가사 사례를 분야별로 확인해 보세요.",
      actionLabel: "업무 사례 게시판",
    };
  }

  return {
    href: buildCasesHref({ category: tab.value, page: 1 }),
    titleLines: [tab.label, "업무 사례"],
    description: `${tab.label} 사례를 게시판에서 모두 확인해 보세요.`,
    actionLabel: `${tab.label} 사례 더 보기`,
  };
}

/*
 * Home case carousel with category tabs. Choosing a tab filters the cards in
 * place and restarts the rolling from the first card. All featured cases are
 * server-rendered in the default "전체" view, so crawlers see every link.
 */
export function CaseCarousel({ caseStudies, boardLabel }: CaseCarouselProps) {
  const [activeTab, setActiveTab] = useState<CategoryTab>(categoryTabs[0]);
  const [userPaused, setUserPaused] = useState(false);

  const visibleTabs = useMemo(
    () =>
      categoryTabs.filter(
        (tab) =>
          tab.value === "all" ||
          caseStudies.some((caseStudy) => caseStudy.category === tab.value),
      ),
    [caseStudies],
  );

  const filteredCases = useMemo(
    () =>
      activeTab.value === "all"
        ? caseStudies
        : caseStudies.filter(
            (caseStudy) => caseStudy.category === activeTab.value,
          ),
    [activeTab, caseStudies],
  );

  const boardLink = (className: string) => (
    <Link
      href={buildCasesHref({ category: "all", page: 1 })}
      className={[
        "group items-center justify-center rounded-lg bg-[#0C1C36] font-semibold text-white shadow-[0_12px_28px_rgba(12,28,54,0.18)] transition-[background-color,transform] duration-200 hover:bg-[#081428] active:scale-[0.98] active:bg-[#081428] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A]",
        className,
      ].join(" ")}
    >
      <LinkActionLabel label={boardLabel} />
    </Link>
  );

  return (
    <div role="region" aria-roledescription="carousel" aria-label="업무 사례">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6">
        <div
          role="group"
          aria-label="분야 선택"
          className="grid w-full grid-cols-5 gap-2 lg:flex lg:w-auto lg:gap-3"
        >
          {visibleTabs.map((tab) => {
            const isActive = tab.value === activeTab.value;

            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab)}
                className={[
                  "h-11 rounded-lg border text-[15px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A] lg:h-12 lg:min-w-24 lg:px-6",
                  isActive
                    ? "border-[#0C1C36] bg-[#0C1C36] text-white"
                    : "border-[#D3D9E2] bg-white text-[#0C1C36] hover:border-[#0C1C36] active:bg-[#F1F4F8]",
                ].join(" ")}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {boardLink("hidden h-12 shrink-0 px-7 text-[15px] lg:inline-flex")}
      </div>

      <div className="mt-6 lg:mt-8">
        <CaseCarouselTrack
          key={activeTab.value}
          caseStudies={filteredCases}
          moreCard={getMoreCard(activeTab)}
          userPaused={userPaused}
          onTogglePaused={() => setUserPaused((paused) => !paused)}
        />
      </div>

      <div className="mt-10 px-6 lg:hidden">
        {boardLink("flex w-full py-4 text-base")}
      </div>
    </div>
  );
}
