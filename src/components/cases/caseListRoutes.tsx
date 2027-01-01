import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { CaseCategoryFilter } from "@/components/cases/CaseCategoryFilter";
import { CasePagination } from "@/components/cases/CasePagination";
import { CasesPageHero } from "@/components/cases/CasesPageHero";
import { CaseStudyList } from "@/components/cases/CaseStudyList";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { Container } from "@/components/ui/Container";
import {
  buildCasesHref,
  CASES_PER_PAGE,
  filterCases,
  getTotalPages,
  parsePageSegment,
  sortCasesLatestFirst,
  type CaseFilterValue,
} from "@/lib/cases";
import { getCaseStudies } from "@/lib/content/caseStudies";
import { buildBreadcrumbStructuredData } from "@/lib/structuredData";
import { caseStudyCategoryLabels } from "@/types/content/caseStudy";

// Every case list URL (/cases, /cases/criminal, /cases/criminal/page/2, ...)
// is a static route built from these factories, so the list pages can be
// cached like the detail pages instead of rendering on every request.

type PagedRouteProps = {
  params: Promise<{
    page: string;
  }>;
};

const siteName = "법률사무소 정천";

const listDescriptions: Record<CaseFilterValue, string> = {
  all: "법률사무소 정천의 형사, 민사, 이혼·가사 사건에서 의뢰인의 권익을 보호하고 해결한 업무 사례를 소개합니다.",
  criminal:
    "고소·수사 대응, 불송치·불기소, 무죄, 집행유예 등 법률사무소 정천이 수행한 형사 사건 업무 사례를 소개합니다.",
  civil:
    "손해배상, 대여금, 용역비, 청구이의, 가압류·가처분 등 법률사무소 정천이 수행한 민사 사건 업무 사례를 소개합니다.",
  family:
    "이혼, 친권·양육권, 재산분할, 상속 등 법률사무소 정천이 수행한 이혼·가사 사건 업무 사례를 소개합니다.",
  advisory:
    "행정소송, 징계 불복, 법률자문 등 법률사무소 정천이 수행한 기타 업무 사례를 소개합니다.",
};

function getListName(category: CaseFilterValue): string {
  return category === "all"
    ? "업무 사례"
    : `${caseStudyCategoryLabels[category]} 업무 사례`;
}

function buildListMetadata(category: CaseFilterValue, page: number): Metadata {
  const path = buildCasesHref({ category, page });
  const pageSuffix = page > 1 ? ` (${page}페이지)` : "";
  const title = `${getListName(category)}${pageSuffix} | ${siteName}`;
  const description = listDescriptions[category];

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
    },
  };
}

async function getListState(category: CaseFilterValue) {
  const caseStudies = await getCaseStudies();
  const filteredCases = filterCases(sortCasesLatestFirst(caseStudies), category);

  return {
    filteredCases,
    totalPages: getTotalPages(filteredCases.length),
  };
}

async function CaseListPage({
  category,
  page,
}: {
  category: CaseFilterValue;
  page: number;
}) {
  const { filteredCases, totalPages } = await getListState(category);

  if (page > totalPages) {
    notFound();
  }

  const startIndex = (page - 1) * CASES_PER_PAGE;
  const currentCases = filteredCases.slice(startIndex, startIndex + CASES_PER_PAGE);
  const listPath = buildCasesHref({ category, page: 1 });
  const breadcrumbs = [
    { name: "홈", path: "/" },
    { name: "업무 사례", path: "/cases" },
    ...(category === "all"
      ? []
      : [{ name: caseStudyCategoryLabels[category], path: listPath }]),
  ];

  return (
    <main className="bg-[#FAFBFC] text-[#0C1C36]">
      <JsonLdScript
        id="cases-breadcrumb-structured-data"
        data={buildBreadcrumbStructuredData(listPath, breadcrumbs)}
      />
      <CasesPageHero
        title={getListName(category)}
        categoryLabel={
          category === "all" ? undefined : caseStudyCategoryLabels[category]
        }
      />

      <section className="py-8 lg:py-10">
        <Container>
          <CaseCategoryFilter activeCategory={category} />

          <div className="mt-5">
            <CaseStudyList caseStudies={currentCases} />
          </div>

          <CasePagination
            category={category}
            currentPage={page}
            totalCount={filteredCases.length}
            totalPages={totalPages}
          />
        </Container>
      </section>
    </main>
  );
}

/** First page of a list: /cases or /cases/<category>. */
export function createCaseListIndexRoute(category: CaseFilterValue) {
  function CaseListIndexPage() {
    return <CaseListPage category={category} page={1} />;
  }

  return {
    metadata: buildListMetadata(category, 1),
    Page: CaseListIndexPage,
  };
}

/** Later pages of a list: /cases/page/<n> or /cases/<category>/page/<n>. */
export function createCaseListPagedRoute(category: CaseFilterValue) {
  async function resolvePage(params: PagedRouteProps["params"]): Promise<number> {
    const { page: pageSegment } = await params;
    const page = parsePageSegment(pageSegment);

    if (page === null) {
      notFound();
    }

    if (page === 1) {
      permanentRedirect(buildCasesHref({ category, page: 1 }));
    }

    return page;
  }

  async function generateStaticParams() {
    const { totalPages } = await getListState(category);

    return Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({
      page: String(index + 2),
    }));
  }

  async function generateMetadata({ params }: PagedRouteProps): Promise<Metadata> {
    return buildListMetadata(category, await resolvePage(params));
  }

  async function CaseListPagedPage({ params }: PagedRouteProps) {
    return <CaseListPage category={category} page={await resolvePage(params)} />;
  }

  return {
    generateStaticParams,
    generateMetadata,
    Page: CaseListPagedPage,
  };
}
