const caseStudySummaryProjection = `coalesce(summary, pt::text(articleBody[_type == "block" && length(pt::text([@])) > 0][0...1]), pt::text(overview[0...1]), pt::text(outcome[0...1]))`;

const caseStudyListProjection = `{
  _id,
  _createdAt,
  title,
  "slug": slug.current,
  category,
  result,
  resultDetail,
  "summary": ${caseStudySummaryProjection},
  publishedAt,
  featured,
  sortOrder,
  mainImage {
    displayMode,
    image {
      asset,
      crop,
      hotspot
    },
    alt,
    caption
  }
}`;

const caseStudyOrdering = `order(
  coalesce(publishedAt, _createdAt) desc,
  _createdAt desc
)`;

const featuredCaseStudyOrdering = `order(
  sortOrder asc,
  publishedAt desc
)`;

export const publishedCaseStudiesQuery = `*[
  _type == "caseStudy" &&
  defined(slug.current)
] | ${caseStudyOrdering} ${caseStudyListProjection}`;

export const homepageCaseStudiesQuery = `*[
  _type == "caseStudy" &&
  defined(slug.current)
] | order(slug.current asc) {
  _id,
  _createdAt,
  title,
  "slug": slug.current,
  category,
  result,
  resultDetail,
  "summary": ${caseStudySummaryProjection},
  publishedAt
}`;

export const featuredCaseStudiesQuery = `*[
  _type == "caseStudy" &&
  defined(slug.current) &&
  featured == true &&
  sortOrder >= 1 &&
  sortOrder <= 5
] | ${featuredCaseStudyOrdering} [0...5] ${caseStudyListProjection}`;

export const publishedCaseStudyBySlugQuery = `*[
  _type == "caseStudy" &&
  slug.current == $slug
] | ${caseStudyOrdering} [0] {
  _id,
  _createdAt,
  title,
  "slug": slug.current,
  category,
  result,
  resultDetail,
  "caseTypeTitle": caseType->title,
  tags,
  keyPoints,
  "explicitSummary": summary,
  "summary": ${caseStudySummaryProjection},
  mainImage {
    displayMode,
    image {
      asset,
      crop,
      hotspot
    },
    alt,
    caption
  },
  articleBody,
  useNumberedSectionHeadings,
  overview,
  legalIssues,
  legalIssuesUseBullets,
  response,
  outcome,
  publishedAt,
  featured,
  sortOrder,
  seo {
    seoTitle,
    seoDescription,
    keywords,
    noIndex
  }
}`;

export const publishedCaseStudySlugsQuery = `*[
  _type == "caseStudy" &&
  defined(slug.current)
] | order(slug.current asc) {
  "slug": slug.current
}`;
