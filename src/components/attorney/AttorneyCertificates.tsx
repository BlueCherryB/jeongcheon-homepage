"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import type { AttorneyCertificate } from "@/data/attorney";

type AttorneyCertificatesProps = {
  certificates: AttorneyCertificate[];
  className?: string;
};

const navButtonClassName =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-xl text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]";

// Certificate thumbnails with captions. A swipeable strip on mobile and a row
// of six on desktop (three per row on tablets). Clicking a thumbnail opens it large in a native <dialog>
// (Esc, the close button or a click on the backdrop closes it).
export function AttorneyCertificates({
  certificates,
  className,
}: AttorneyCertificatesProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const active = certificates[activeIndex];

  const open = (index: number) => {
    setActiveIndex(index);
    dialogRef.current?.showModal();
  };

  const close = () => dialogRef.current?.close();

  const step = (delta: number) =>
    setActiveIndex(
      (index) => (index + delta + certificates.length) % certificates.length,
    );

  return (
    <div className={className}>
      <h2 className="font-chosun text-2xl font-normal tracking-[-0.02em] text-[#0C1C36]">
        자격·등록
      </h2>
      <ul
        role="list"
        aria-label="자격·등록 증서"
        className="-mx-6 mt-5 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pt-1 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {certificates.map((certificate, index) => (
          <li
            key={certificate.id}
            className="w-[40%] shrink-0 snap-start sm:w-auto"
          >
            <figure>
              <button
                type="button"
                onClick={() => open(index)}
                aria-label={`${certificate.title} 증서 크게 보기`}
                aria-haspopup="dialog"
                className="block w-full cursor-zoom-in rounded-md border border-[#E3E8EF] bg-white p-1.5 shadow-[0_8px_22px_rgba(12,28,54,0.07)] transition hover:-translate-y-0.5 hover:border-[#C8A96A] hover:shadow-[0_12px_28px_rgba(12,28,54,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]"
              >
                <Image
                  src={certificate.imageSrc}
                  alt={certificate.imageAlt}
                  width={certificate.imageWidth}
                  height={certificate.imageHeight}
                  sizes="(min-width: 1024px) 120px, (min-width: 640px) 30vw, 40vw"
                  className="h-auto w-full"
                />
              </button>
              <figcaption className="mt-2.5">
                <span className="block break-keep text-sm font-semibold leading-snug text-[#0C1C36]">
                  {certificate.title}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-[#3A4A60]">
                  {certificate.issuer}
                  <br />
                  {certificate.year}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={active ? `${active.title} 증서` : "증서"}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-[#0C1C36]/92"
      >
        {active ? (
          // Clicks on the empty area around the image close the dialog.
          // Keyboard users close it with Esc or the close button.
          <div
            onClick={(event) => {
              if (event.target === event.currentTarget) close();
            }}
            className="flex h-full w-full flex-col items-center justify-center gap-4 px-4 py-6"
          >
            <div className="flex w-full max-w-[640px] items-center justify-between gap-4 text-white">
              <p className="break-keep text-sm">
                <span className="font-semibold">{active.title}</span>
                <span className="ml-2 text-white/70">
                  {active.issuer} · {active.year}
                </span>
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="닫기"
                className={`${navButtonClassName} shrink-0`}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>

            <Image
              key={active.id}
              src={active.imageSrc}
              alt={active.imageAlt}
              width={active.imageWidth}
              height={active.imageHeight}
              sizes="(min-width: 768px) 640px, 92vw"
              className="h-auto max-h-[calc(100svh-10rem)] w-auto max-w-full rounded-sm bg-white shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
            />

            <div className="flex items-center gap-5 text-white">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="이전 증서"
                className={navButtonClassName}
              >
                <span aria-hidden="true">←</span>
              </button>
              <p className="min-w-14 text-center text-sm tabular-nums text-white/80">
                {activeIndex + 1} / {certificates.length}
              </p>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="다음 증서"
                className={navButtonClassName}
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
