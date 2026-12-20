import type { MetadataRoute } from "next";

import { practiceAreas } from "@/data/practice";
import { buildCasesHref, caseCategoryPathSegments } from "@/lib/cases";
import { getCaseStudySlugs } from "@/lib/content/caseStudies";
import { getLegalArticleSlugs } from "@/lib/content/legalArticles";
import { getProductionSiteUrl } from "@/lib/site";
import type { CaseStudyCategory } from "@/types/content/caseStudy";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getProductionSiteUrl();
  const caseStudySlugs = await getCaseStudySlugs();
  const legalArticleSlugs = await getLegalArticleSlugs();
  const staticRoutes = ["", "/attorney", "/practice", "/cases", "/legal-info"];
  const caseCategoryRoutes = (
    Object.keys(caseCategoryPathSegments) as CaseStudyCategory[]
  ).map((category) => buildCasesHref({ category, page: 1 }));
  const practiceRoutes = practiceAreas.map((area) => area.href);
  const caseRoutes = caseStudySlugs.map((slug) => `/cases/${slug}`);
  const legalArticleRoutes = legalArticleSlugs.map((slug) => `/legal-info/${slug}`);

  return [
    ...staticRoutes,
    ...caseCategoryRoutes,
    ...practiceRoutes,
    ...caseRoutes,
    ...legalArticleRoutes,
  ].map((route) => ({
    url: `${siteUrl}${route}`,
  }));
}
