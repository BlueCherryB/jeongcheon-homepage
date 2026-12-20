import Image from "next/image";

import type { AttorneyCertificate } from "@/data/attorney";

type AttorneyCertificatesProps = {
  certificates: AttorneyCertificate[];
  className?: string;
};

// Certificate images with captions. A swipeable strip on mobile and a single
// row of five from sm. The images are not enlarged on click.
export function AttorneyCertificates({
  certificates,
  className,
}: AttorneyCertificatesProps) {
  return (
    <div className={className}>
      <h2 className="font-chosun text-2xl font-normal tracking-[-0.02em] text-[#0C1C36]">
        자격·등록
      </h2>
      <ul
        role="list"
        aria-label="자격·등록 증서"
        tabIndex={0}
        className="-mx-6 mt-5 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A] sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {certificates.map((certificate) => (
          <li
            key={certificate.id}
            className="w-[40%] shrink-0 snap-start sm:w-auto"
          >
            <figure>
              <div className="rounded-md border border-[#E3E8EF] bg-white p-1.5 shadow-[0_8px_22px_rgba(12,28,54,0.07)]">
                <Image
                  src={certificate.imageSrc}
                  alt={certificate.imageAlt}
                  width={certificate.imageWidth}
                  height={certificate.imageHeight}
                  sizes="(min-width: 1024px) 140px, (min-width: 640px) 18vw, 40vw"
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="mt-2.5">
                <span className="block break-keep text-sm font-semibold leading-snug text-[#0C1C36]">
                  {certificate.title}
                </span>
                <span className="mt-0.5 block text-xs text-[#3A4A60]">
                  {certificate.issuer} · {certificate.year}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
