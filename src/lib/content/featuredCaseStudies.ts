import { unstable_cache } from "next/cache";

import { cmsCacheTags } from "@/lib/cms/cacheTags";
import { getHomepageCaseStudies } from "@/lib/cms/caseStudies";
import {
  mapSanityCaseStudyListItems,
} from "@/lib/content/caseStudyMappers";
import type {
  CaseStudyCategory,
  CaseStudyListItem,
} from "@/types/content/caseStudy";

// Up to this many cases per category are featured on the home page.
const featuredPerCategory = 6;

// Order of the mixed "전체" view: criminal cases come up most often.
const interleavePattern: readonly CaseStudyCategory[] = [
  "criminal",
  "civil",
  "criminal",
  "family",
  "civil",
  "advisory",
];

const koreanDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function getRotationDateKey(date: Date): string {
  return koreanDateFormatter.format(date);
}

function hashSeed(value: string): number {
  let hash = 2166136261;

  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function createSeededRandom(seed: string): () => number {
  let state = hashSeed(seed);

  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const shuffled = [...items];
  const random = createSeededRandom(seed);

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function uniqueCaseStudies(
  caseStudies: readonly CaseStudyListItem[],
): CaseStudyListItem[] {
  const uniqueById = new Map<string, CaseStudyListItem>();

  for (const caseStudy of caseStudies) {
    uniqueById.set(caseStudy.id, caseStudy);
  }

  return [...uniqueById.values()];
}

function interleaveByCategory(
  groups: ReadonlyMap<CaseStudyCategory, CaseStudyListItem[]>,
): CaseStudyListItem[] {
  const queues = new Map(
    [...groups].map(([category, items]) => [category, [...items]]),
  );
  const ordered: CaseStudyListItem[] = [];
  const total = [...queues.values()].reduce(
    (sum, items) => sum + items.length,
    0,
  );

  while (ordered.length < total) {
    for (const category of interleavePattern) {
      const next = queues.get(category)?.shift();
      if (next) ordered.push(next);
    }
  }

  return ordered;
}

// Up to six cases per category (a daily shuffle within each), mixed so the
// "전체" view alternates categories. Categories with fewer cases show all.
function selectFeaturedCaseStudies(
  caseStudies: readonly CaseStudyListItem[],
  rotationDateKey: string,
): CaseStudyListItem[] {
  const shuffledCaseStudies = seededShuffle(
    uniqueCaseStudies(caseStudies),
    rotationDateKey,
  );
  const groups = new Map<CaseStudyCategory, CaseStudyListItem[]>();

  for (const category of new Set(interleavePattern)) {
    groups.set(
      category,
      shuffledCaseStudies
        .filter((caseStudy) => caseStudy.category === category)
        .slice(0, featuredPerCategory),
    );
  }

  return interleaveByCategory(groups);
}

export function selectDailyFeaturedCaseStudies(
  caseStudies: readonly CaseStudyListItem[],
  date: Date = new Date(),
): CaseStudyListItem[] {
  return selectFeaturedCaseStudies(caseStudies, getRotationDateKey(date));
}

function getCachedDailyFeaturedCaseStudies(rotationDateKey: string) {
  return unstable_cache(
    async () => {
      // CMS errors propagate so a failed fetch is never cached for a day.
      const caseStudies = mapSanityCaseStudyListItems(
        await getHomepageCaseStudies(),
      );

      return selectFeaturedCaseStudies(caseStudies, rotationDateKey);
    },
    ["daily-featured-case-studies", rotationDateKey],
    {
      revalidate: 86400,
      tags: [cmsCacheTags.caseStudies],
    },
  )();
}

export function getDailyFeaturedCaseStudies(): Promise<CaseStudyListItem[]> {
  return getCachedDailyFeaturedCaseStudies(getRotationDateKey(new Date()));
}
