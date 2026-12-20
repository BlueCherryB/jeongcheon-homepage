import Image from "next/image";

import {
  getSanityImageObjectPosition,
  getSanityImageUrl,
  parseSanityImageAsset,
} from "@/lib/cms/sanityImage";
import type { CaseStudyDetail } from "@/types/content/caseStudy";

type CaseJudgmentImageProps = {
  caseStudy: CaseStudyDetail;
};

/**
 * The case's main image (usually a redacted judgment) shown large at the top
 * of the article, under a navy band that states the result.
 */
export function CaseJudgmentImage({ caseStudy }: CaseJudgmentImageProps) {
  const image = caseStudy.image;
  const asset = image ? parseSanityImageAsset(image.asset.ref) : null;
  const isDocument = image?.displayMode !== "cover";
  const imageSrc = getSanityImageUrl(image, {
    width: Math.min(asset?.width ?? 1520, 1520),
    quality: 82,
    ignoreCrop: isDocument,
  });
  const fullSizeHref = getSanityImageUrl(image, {
    width: Math.min(asset?.width ?? 2400, 2400),
    quality: 90,
    ignoreCrop: isDocument,
  });

  if (!image || !asset || !imageSrc) {
    return null;
  }

  const showResult =
    caseStudy.category !== "advisory" && Boolean(caseStudy.result);

  return (
    <figure className="overflow-hidden rounded-[18px] border border-[#E3E8EF] bg-white shadow-[0_18px_54px_rgba(12,28,54,0.06)]">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 bg-[#0C1C36] px-5 py-4 sm:px-7 sm:py-5">
        <span className="text-sm font-semibold text-[#C8A96A]">
          {showResult ? "사건 결과" : "관련 문서"}
        </span>
        <span className="text-lg font-bold leading-snug text-white sm:text-xl">
          {showResult ? caseStudy.result : caseStudy.categoryLabel}
          {showResult && caseStudy.resultDetail ? (
            <span className="ml-2 text-base font-semibold text-white/75">
              {caseStudy.resultDetail}
            </span>
          ) : null}
        </span>
      </div>

      <a
        href={fullSizeHref ?? imageSrc}
        target="_blank"
        rel="noopener noreferrer"
        className="group block focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#C8A96A]"
      >
        <span className="sr-only">{image.alt} 크게 보기 (새 창)</span>
        {isDocument ? (
          <span className="flex justify-center bg-[#F1F3F6] px-3 py-4 sm:px-8 sm:py-8">
            <Image
              src={imageSrc}
              alt={image.alt}
              width={asset.width}
              height={asset.height}
              sizes="(min-width: 1024px) 680px, calc(100vw - 72px)"
              priority
              className="h-auto max-h-[1000px] w-auto max-w-full bg-white shadow-[0_10px_30px_rgba(12,28,54,0.12)]"
            />
          </span>
        ) : (
          <span className="relative block aspect-[16/10] bg-[#D3D9E2]">
            <Image
              src={imageSrc}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 760px, 100vw"
              priority
              className="object-cover"
              style={{ objectPosition: getSanityImageObjectPosition(image) }}
            />
          </span>
        )}
      </a>

      <figcaption className="flex flex-wrap justify-between gap-2 border-t border-[#E3E8EF] px-5 py-3 text-sm text-[#3A4A60] sm:px-7">
        <span>{image.caption ?? image.alt}</span>
        <span aria-hidden="true" className="text-[#8C6A2C]">
          이미지를 누르면 크게 볼 수 있습니다
        </span>
      </figcaption>
    </figure>
  );
}
