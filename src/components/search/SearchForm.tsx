"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

import { buildSearchHref, normalizeSearchQuery } from "@/lib/search";

type SearchFormProps = {
  defaultValue?: string;
  variant?: "hero" | "results";
};

export function SearchForm({
  defaultValue = "",
  variant = "results",
}: SearchFormProps) {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = normalizeSearchQuery(formData.get("q"));

    if (!query) {
      return;
    }

    router.push(buildSearchHref(query));
  }

  const isHero = variant === "hero";

  return (
    <form
      action="/search"
      method="get"
      role="search"
      onSubmit={handleSubmit}
      className={[
        "flex w-full items-stretch border bg-white focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C8A96A]",
        isHero
          ? "w-full border-[#D3D9E2] shadow-[0_10px_28px_rgba(16,43,82,0.08)] focus-within:border-[#102B52]"
          : "max-w-3xl border-[#D3D9E2] focus-within:border-[#102B52]",
      ].join(" ")}
    >
      <label htmlFor={`site-search-${variant}`} className="sr-only">
        사이트 검색
      </label>
      <input
        id={`site-search-${variant}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        maxLength={80}
        placeholder={
          isHero
            ? "궁금한 내용을 검색해 보세요."
            : "사건명, 혐의명 또는 궁금한 내용을 검색해보세요."
        }
        className={[
          "min-w-0 flex-1 bg-transparent px-4 text-[#102B52] outline-none placeholder:text-zinc-400 sm:px-5",
          isHero ? "h-11 text-[15px] sm:h-13 sm:text-base" : "h-13 text-sm sm:text-base",
        ].join(" ")}
      />
      <button
        type="submit"
        aria-label="검색"
        className={[
          "shrink-0 px-5 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
          isHero
            ? "min-w-20 bg-[#102B52] text-white hover:bg-[#0B2142] focus-visible:outline-[#102B52] sm:w-28"
            : "min-w-16 bg-[#102B52] text-white hover:bg-[#0B2142] focus-visible:outline-[#102B52]",
        ].join(" ")}
      >
        검색
      </button>
    </form>
  );
}
