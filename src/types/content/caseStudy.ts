export type CaseStudyCategory =
  | "criminal"
  | "civil"
  | "family"
  | "advisory";

export type CaseStudyCategoryLabel =
  | "형사"
  | "민사"
  | "이혼·가사"
  | "기타";

export const caseStudyCategoryLabels = {
  criminal: "형사",
  civil: "민사",
  family: "이혼·가사",
  advisory: "기타",
} as const satisfies Record<CaseStudyCategory, CaseStudyCategoryLabel>;

export type CaseStudyImageAssetReference = {
  ref: string;
  type: "reference";
};

export type CaseStudyImageCrop = {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
};

export type CaseStudyImageHotspot = {
  x?: number;
  y?: number;
  height?: number;
  width?: number;
};

export type CaseStudyImage = {
  asset: CaseStudyImageAssetReference;
  alt: string;
  displayMode?: "cover" | "contain";
  caption?: string;
  crop?: CaseStudyImageCrop;
  hotspot?: CaseStudyImageHotspot;
};

export type CaseStudyPortableTextBlock = {
  _key: string;
  _type: string;
  [key: string]: unknown;
};

export type CaseStudyPortableText = CaseStudyPortableTextBlock[];

export type CaseStudySeo = {
  title?: string;
  description?: string;
  keywords: string[];
  noIndex: boolean;
};

export type CaseStudyListItem = {
  id: string;
  createdAt?: string;
  title: string;
  slug: string;
  category: CaseStudyCategory;
  categoryId: CaseStudyCategory;
  categoryLabel: CaseStudyCategoryLabel;
  result?: string;
  resultDetail?: string;
  summary: string;
  publishedAt?: string;
  displayDate?: string;
  featured: boolean;
  sortOrder?: number;
  image?: CaseStudyImage;
};

export type CaseStudyDetail = CaseStudyListItem & {
  /** Case type from Sanity, e.g. "사기", "손해배상". */
  caseType?: string;
  /**
   * Short lines shown first on the detail page. Falls back to the
   * editor-written list summary; empty when neither was written.
   */
  keyPoints: string[];
  articleBody: CaseStudyPortableText;
  useNumberedSectionHeadings: boolean;
  overview: CaseStudyPortableText;
  issues: CaseStudyPortableText;
  legalIssuesUseBullets: boolean;
  response: CaseStudyPortableText;
  outcome: CaseStudyPortableText;
  keywords: string[];
  relatedPracticeIds: string[];
  relatedCaseSlugs: string[];
  seo: CaseStudySeo;
};
