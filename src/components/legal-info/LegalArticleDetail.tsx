import Image from "next/image";

import {PortableTextContent} from "@/components/cases/PortableTextContent";
import {Container} from "@/components/ui/Container";
import {getSanityImageUrl} from "@/lib/cms/sanityImage";
import type {LegalArticleDetail as LegalArticleDetailType} from "@/types/content/legalArticle";

type LegalArticleDetailProps = {
  article: LegalArticleDetailType;
};

export function LegalArticleDetail({article}: LegalArticleDetailProps) {
  const imageUrl = getSanityImageUrl(article.coverImage, {
    width: 1440,
    quality: 85,
  });

  return (
    <main className="bg-white text-[#0C1C36]">
      <Container className="py-16 sm:py-20 lg:py-24">
        <article className="mx-auto max-w-4xl">
          <header className="border-b border-[#E3E8EF] pb-10 sm:pb-12">
            <div className="text-sm font-semibold text-[#8C6A2C]">
              <span>{article.categoryLabel}</span>
            </div>
            <h1 className="font-chosun mt-5 text-3xl font-normal leading-[1.4] sm:text-4xl lg:text-[44px]">
              {article.title}
            </h1>
          </header>

          {imageUrl ? (
            <figure className="relative mt-10 aspect-[16/9] overflow-hidden rounded-md bg-[#FAFBFC] sm:mt-12">
              <Image
                src={imageUrl}
                alt={article.coverImage?.alt ?? "법률 정보 표지 이미지"}
                fill
                sizes="(min-width: 1024px) 896px, 100vw"
                className="object-cover"
              />
            </figure>
          ) : null}

          <div className="pt-10 sm:pt-12">
            <PortableTextContent value={article.body} variant="article" />
          </div>

          {article.source?.platform || article.source?.url ? (
            <footer className="mt-12 border-t border-[#E3E8EF] pt-6 text-sm leading-6 text-[#0C1C36]/65">
              <span className="font-semibold text-[#0C1C36]">출처</span>
              {article.source.platform ? <span className="ml-2">{article.source.platform}</span> : null}
              {article.source.url ? (
                <a
                  href={article.source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-3 font-semibold text-[#8C6A2C] underline decoration-[#C8A96A]/60 underline-offset-4 hover:text-[#6F5422]"
                >
                  원문 보기
                </a>
              ) : null}
            </footer>
          ) : null}
        </article>
      </Container>
    </main>
  );
}
