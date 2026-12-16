import type { Metadata } from "next";

import { CaseCategoryFilter } from "@/components/cases/CaseCategoryFilter";
import { CasePagination } from "@/components/cases/CasePagination";
import { CasesPageHero } from "@/components/cases/CasesPageHero";
import { CaseStudyList } from "@/components/cases/CaseStudyList";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { Container } from "@/components/ui/Container";
import {
  filterCases,
  getPaginationState,
  parseCaseCategory,
  parsePage,
  sortCasesLatestFirst,
} from "@/lib/cases";
import { getCaseStudies } from "@/lib/content/caseStudies";
import { buildBreadcrumbStructuredData } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "업무 사례 | 법률사무소 정천",
  description:
    "법률사무소 정천의 형사, 민사, 이혼·가사 사건에서 의뢰인의 권익을 보호하고 해결한 업무 사례를 소개합니다.",
  alternates: {
    canonical: "/cases",
  },
};

type CasesPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function getSingleSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CasesPage({ searchParams }: CasesPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const activeCategory = parseCaseCategory(
    getSingleSearchParam(resolvedSearchParams.category),
  );
  const requestedPage = parsePage(getSingleSearchParam(resolvedSearchParams.page));
  const caseStudies = await getCaseStudies();
  const sortedCases = sortCasesLatestFirst(caseStudies);
  const filteredCases = filterCases(sortedCases, activeCategory);
  const { currentPage, totalPages, startIndex, endIndex } = getPaginationState(
    filteredCases.length,
    requestedPage,
  );
  const currentCases = filteredCases.slice(startIndex, endIndex);

  return (
    <main className="bg-[#FAFBFC] text-[#0C1C36]">
      <JsonLdScript
        id="cases-breadcrumb-structured-data"
        data={buildBreadcrumbStructuredData("/cases", [
          { name: "홈", path: "/" },
          { name: "업무 사례", path: "/cases" },
        ])}
      />
      <CasesPageHero />

      <section className="py-8 lg:py-10">
        <Container>
          <CaseCategoryFilter activeCategory={activeCategory} />

          <div className="mt-5">
            <CaseStudyList
              caseStudies={currentCases}
              showResultColumn={activeCategory !== "advisory"}
            />
          </div>

          <CasePagination
            category={activeCategory}
            currentPage={currentPage}
            totalCount={filteredCases.length}
            totalPages={totalPages}
          />
        </Container>
      </section>
    </main>
  );
}
