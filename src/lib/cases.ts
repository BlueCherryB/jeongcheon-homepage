import { caseStudies } from "@/data/cases";
import type { CaseStudy } from "@/data/cases";
import {
  caseStudyCategoryLabels,
  type CaseStudyCategory,
  type CaseStudyListItem,
} from "@/types/content/caseStudy";

export const CASES_PER_PAGE = 10;

export type CaseFilterValue = "all" | CaseStudyCategory;

export type CaseCategoryFilter = {
  label: string;
  value: CaseFilterValue;
};

type CaseListItem = {
  categoryId: CaseStudyCategory;
  publishedAt?: string;
  createdAt?: string;
  featured?: boolean;
  sortOrder?: number;
};

type PaginationInput = {
  category: CaseFilterValue;
  page: number;
};

export const caseCategoryFilters: CaseCategoryFilter[] = [
  { label: "전체", value: "all" },
  { label: caseStudyCategoryLabels.criminal, value: "criminal" },
  { label: caseStudyCategoryLabels.civil, value: "civil" },
  { label: "가사", value: "family" },
  { label: caseStudyCategoryLabels.advisory, value: "advisory" },
];

export function sortCasesLatestFirst<T extends CaseListItem>(caseStudies: T[]): T[] {
  return [...caseStudies].sort(
    (first, second) =>
      getCaseStudyDate(second) - getCaseStudyDate(first),
  );
}

function getCaseStudyDate(caseStudy: CaseListItem): number {
  const timestamp = Date.parse(caseStudy.publishedAt ?? caseStudy.createdAt ?? "");

  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function filterCases<T extends CaseListItem>(
  caseStudies: T[],
  category: CaseFilterValue,
): T[] {
  if (category === "all") {
    return caseStudies;
  }

  return caseStudies.filter((caseStudy) => caseStudy.categoryId === category);
}

/**
 * Public URL segment for each category list. "advisory" is shown as "기타"
 * and also holds administrative cases, so its public path is the neutral
 * "other" rather than the internal Sanity value.
 */
export const caseCategoryPathSegments = {
  criminal: "criminal",
  civil: "civil",
  family: "family",
  advisory: "other",
} as const satisfies Record<CaseStudyCategory, string>;

export function buildCasesHref({ category, page }: PaginationInput): string {
  const basePath =
    category === "all" ? "/cases" : `/cases/${caseCategoryPathSegments[category]}`;

  return page > 1 ? `${basePath}/page/${page}` : basePath;
}

/**
 * Parses the [page] route segment. Only canonical positive integers are
 * accepted ("2", not "02" or "2.0"), so each list page has exactly one URL.
 */
export function parsePageSegment(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) ? page : null;
}

export function getTotalPages(totalCount: number): number {
  return Math.max(1, Math.ceil(totalCount / CASES_PER_PAGE));
}

export function getLatestCaseStudies(limit: number): CaseStudy[] {
  return sortCasesLatestFirst(caseStudies).slice(0, limit);
}

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return caseStudies.find((caseStudy) => caseStudy.slug === slug);
}

export function getCaseStudyIndex(slug: string): number {
  return sortCasesLatestFirst(caseStudies).findIndex(
    (caseStudy) => caseStudy.slug === slug,
  );
}

export function getPreviousCaseStudy(slug: string): CaseStudy | undefined {
  const sortedCases = sortCasesLatestFirst(caseStudies);
  const currentIndex = sortedCases.findIndex(
    (caseStudy) => caseStudy.slug === slug,
  );

  return currentIndex > 0 ? sortedCases[currentIndex - 1] : undefined;
}

export function getNextCaseStudy(slug: string): CaseStudy | undefined {
  const sortedCases = sortCasesLatestFirst(caseStudies);
  const currentIndex = sortedCases.findIndex(
    (caseStudy) => caseStudy.slug === slug,
  );

  return currentIndex >= 0 && currentIndex < sortedCases.length - 1
    ? sortedCases[currentIndex + 1]
    : undefined;
}

export function getRelatedCaseStudies(caseStudy: CaseStudy): CaseStudy[] {
  return caseStudy.relatedCaseSlugs
    .map((slug) => getCaseStudyBySlug(slug))
    .filter((relatedCase): relatedCase is CaseStudy => Boolean(relatedCase));
}

export type CaseStudyNeighbors = {
  /** The case listed just before this one on the board (newer). */
  previous?: CaseStudyListItem;
  /** The case listed just after this one on the board (older). */
  next?: CaseStudyListItem;
  /** Other cases in the same category, nearest in board order first. */
  sameCategory: CaseStudyListItem[];
};

export function getCaseStudyNeighbors(
  slug: string,
  caseStudies: CaseStudyListItem[],
  sameCategoryLimit = 3,
): CaseStudyNeighbors {
  const sortedCases = sortCasesLatestFirst(caseStudies);
  const currentIndex = sortedCases.findIndex((caseStudy) => caseStudy.slug === slug);

  if (currentIndex < 0) {
    return { sameCategory: [] };
  }

  const current = sortedCases[currentIndex];
  // Walk the board from the current case outwards (older cases first, then
  // wrapping around), so the suggestions change from page to page.
  const rotatedCases = [
    ...sortedCases.slice(currentIndex + 1),
    ...sortedCases.slice(0, currentIndex),
  ];

  return {
    previous: sortedCases[currentIndex - 1],
    next: sortedCases[currentIndex + 1],
    sameCategory: rotatedCases
      .filter((caseStudy) => caseStudy.categoryId === current.categoryId)
      .slice(0, sameCategoryLimit),
  };
}
