import Link from "next/link";

import type { SearchResult } from "@/types/content/search";

type SearchResultListProps = {
  results: SearchResult[];
};

export function SearchResultList({ results }: SearchResultListProps) {
  return (
    <div className="border-t border-[#D3D9E2]">
      {results.map((result) => (
        <article key={`${result.contentType}-${result.id}`} className="border-b border-[#E3E8EF]">
          <Link
            href={result.href}
            className="group block py-7 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A] sm:py-9"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
              <span className="text-[#8C6A2C]">[{result.contentTypeLabel}]</span>
              <span className="text-[#0C1C36]/65">{result.categoryLabel}</span>
            </div>
            <h2 className="mt-3 text-xl font-semibold leading-snug text-[#0C1C36] transition-colors group-hover:text-[#8C6A2C] sm:text-2xl">
              {result.title}
            </h2>
            {result.excerpt ? (
              <p className="mt-3 line-clamp-2 max-w-4xl text-[15px] leading-7 text-zinc-600 sm:text-base">
                {result.excerpt}
              </p>
            ) : null}
            <span className="mt-4 inline-flex items-center text-sm font-semibold text-[#0C1C36] transition-colors group-hover:text-[#6F5422]">
              자세히 보기
              <span aria-hidden="true" className="ml-2 text-xl leading-none">
                →
              </span>
            </span>
          </Link>
        </article>
      ))}
    </div>
  );
}
