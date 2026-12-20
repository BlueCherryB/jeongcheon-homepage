export type SanityCaseCategory =
  | "criminal"
  | "civil"
  | "family"
  | "advisory";

export type SanityImageAssetReference = {
  _ref: string;
  _type: "reference";
};

export type SanityImageCrop = {
  _type?: "sanity.imageCrop";
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
};

export type SanityImageHotspot = {
  _type?: "sanity.imageHotspot";
  x?: number;
  y?: number;
  height?: number;
  width?: number;
};

export type SanityContentImage = {
  displayMode?: "cover" | "contain";
  image?: {
    asset?: SanityImageAssetReference;
    crop?: SanityImageCrop;
    hotspot?: SanityImageHotspot;
  };
  /**
   * Kept optional for compatibility with existing image objects created before
   * the Studio form was simplified.
   */
  alt?: string;
  caption?: string;
};

export type SanityPortableTextBlock = {
  _key: string;
  _type: string;
  [key: string]: unknown;
};

export type SanitySeoFields = {
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  noIndex?: boolean;
};

export type SanityCaseStudyListItem = {
  _id: string;
  _createdAt?: string;
  title?: string;
  slug?: string;
  category?: SanityCaseCategory;
  result?: string;
  resultDetail?: string;
  summary?: string;
  publishedAt?: string;
  featured?: boolean;
  sortOrder?: number;
  mainImage?: SanityContentImage;
};

export type SanityCaseStudyDetail = SanityCaseStudyListItem & {
  caseTypeTitle?: string | null;
  keyPoints?: string[] | null;
  /** The editor-written list summary only (no fallback to the body). */
  explicitSummary?: string | null;
  articleBody?: SanityPortableTextBlock[];
  useNumberedSectionHeadings?: boolean | null;
  overview?: SanityPortableTextBlock[];
  tags?: string[];
  legalIssues?: SanityPortableTextBlock[];
  legalIssuesUseBullets?: boolean;
  response?: SanityPortableTextBlock[];
  outcome?: SanityPortableTextBlock[];
  seo?: SanitySeoFields;
};

export type SanityCaseStudySlug = {
  slug?: string;
};
