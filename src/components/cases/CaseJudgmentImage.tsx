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
 * The case's main image (usually a redacted judgment), shown large at the top
 * of the article in a quiet frame. The result itself is shown in the hero.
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

  if (!image || !asset || !imageSrc) {
    return null;
  }

  return (
    <figure>
      {isDocument ? (
        <div className="flex justify-center rounded-[18px] border border-[#E3E8EF] bg-[#F3F5F8] px-3 py-4 sm:px-8 sm:py-8">
          <Image
            src={imageSrc}
            alt={image.alt}
            width={asset.width}
            height={asset.height}
            sizes="(min-width: 1024px) 810px, calc(100vw - 74px)"
            priority
            className="h-auto w-full border border-[#E3E8EF] bg-white shadow-[0_8px_24px_rgba(12,28,54,0.08)]"
            // Fill the frame, but never beyond the upload's own pixel width,
            // so small scans are not blurred by upscaling.
            style={{ maxWidth: `${asset.width}px` }}
          />
        </div>
      ) : (
        <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] border border-[#E3E8EF] bg-[#D3D9E2]">
          <Image
            src={imageSrc}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 760px, 100vw"
            priority
            className="object-cover"
            style={{ objectPosition: getSanityImageObjectPosition(image) }}
          />
        </div>
      )}

      {image.caption ? (
        <figcaption className="mt-3 text-center text-sm text-[#3A4A60]">
          {image.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
