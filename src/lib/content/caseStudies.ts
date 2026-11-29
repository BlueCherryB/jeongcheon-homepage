import { cache } from "react";

import {
  mapNullableSanityCaseStudyDetail,
  mapSanityCaseStudyListItems,
  mapSanityCaseStudySlugs,
} from "@/lib/content/caseStudyMappers";
import type {
  CaseStudyDetail,
  CaseStudyListItem,
} from "@/types/content/caseStudy";

async function getCmsCaseStudyApi() {
  return import("@/lib/cms/caseStudies");
}

// Sanity is the only source of published case studies. CMS errors are not
// swallowed: a failed build keeps the previous deployment live, and a failed
// ISR regeneration keeps serving the last good page. The local draft data in
// src/data/cases.ts must never be served, because it duplicates real cases.

export const getCaseStudies = cache(async (): Promise<CaseStudyListItem[]> => {
  const { getPublishedCaseStudies } = await getCmsCaseStudyApi();

  return mapSanityCaseStudyListItems(await getPublishedCaseStudies());
});

export const getFeaturedCaseStudies = cache(async (): Promise<CaseStudyListItem[]> => {
  const { getFeaturedCaseStudies: getFeaturedSanityCaseStudies } =
    await getCmsCaseStudyApi();

  return mapSanityCaseStudyListItems(await getFeaturedSanityCaseStudies());
});

export const getCaseStudyBySlug = cache(async (
  slug: string,
): Promise<CaseStudyDetail | null> => {
  const { getPublishedCaseStudyBySlug, isValidCaseStudySlug } =
    await getCmsCaseStudyApi();

  // A malformed slug (e.g. "/cases/rss.xml") cannot exist in Sanity: treat it
  // as not found instead of letting the slug assertion surface as a 500.
  if (!isValidCaseStudySlug(slug)) {
    return null;
  }

  return mapNullableSanityCaseStudyDetail(await getPublishedCaseStudyBySlug(slug));
});

export const getCaseStudySlugs = cache(async (): Promise<string[]> => {
  const { getPublishedCaseStudySlugs } = await getCmsCaseStudyApi();

  return mapSanityCaseStudySlugs(await getPublishedCaseStudySlugs());
});
