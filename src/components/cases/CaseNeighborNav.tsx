import Link from "next/link";

import type { CaseStudyNeighbors } from "@/lib/cases";
import type { CaseStudyListItem } from "@/types/content/caseStudy";

type CaseNeighborNavProps = {
  neighbors: CaseStudyNeighbors;
  categoryLabel: string;
};

const cardClassName =
  "group block rounded-lg border border-[#E3E8EF] bg-white px-5 py-4 transition-colors hover:border-[#C8A96A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A]";

function NeighborLink({
  label,
  caseStudy,
}: {
  label: string;
  caseStudy: CaseStudyListItem;
}) {
  return (
    <Link href={`/cases/${caseStudy.slug}`} className={cardClassName}>
      <span className="text-xs font-semibold text-[#8C6A2C]">{label}</span>
      <span className="mt-1.5 line-clamp-2 block break-keep font-semibold leading-6 text-[#0C1C36] group-hover:text-[#8C6A2C]">
        {caseStudy.title}
      </span>
    </Link>
  );
}

/** Previous/next case on the board and more cases from the same field. */
export function CaseNeighborNav({ neighbors, categoryLabel }: CaseNeighborNavProps) {
  const { previous, next, sameCategory } = neighbors;

  return (
    <>
      {previous || next ? (
        <nav aria-label="이전·다음 업무 사례" className="mt-10 grid gap-3 sm:grid-cols-2">
          {previous ? <NeighborLink label="← 이전 사례" caseStudy={previous} /> : <span />}
          {next ? (
            <div className="sm:text-right">
              <NeighborLink label="다음 사례 →" caseStudy={next} />
            </div>
          ) : null}
        </nav>
      ) : null}

      {sameCategory.length > 0 ? (
        <section aria-labelledby="same-category-cases-heading" className="mt-12">
          <h2
            id="same-category-cases-heading"
            className="text-lg font-bold text-[#0C1C36]"
          >
            {categoryLabel} 분야의 다른 업무 사례
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {sameCategory.map((caseStudy) => (
              <li key={caseStudy.slug}>
                <Link
                  href={`/cases/${caseStudy.slug}`}
                  className={`${cardClassName} h-full`}
                >
                  {caseStudy.result && caseStudy.category !== "advisory" ? (
                    <span className="text-xs font-bold text-[#8C6A2C]">
                      {caseStudy.result}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-[#8C6A2C]">
                      {caseStudy.categoryLabel}
                    </span>
                  )}
                  <span className="mt-1.5 line-clamp-3 block break-keep font-semibold leading-6 text-[#0C1C36] group-hover:text-[#8C6A2C]">
                    {caseStudy.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
