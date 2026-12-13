import Image from "next/image";

import { SearchForm } from "@/components/search/SearchForm";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { homepageContent } from "@/data/homepage";

export function HeroSection() {
  const { hero } = homepageContent;

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate overflow-hidden bg-[#0F172A]"
    >
      <Image
        src={hero.image.src}
        alt={hero.image.alt}
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover object-[67%_center] lg:object-[center_85%]"
      />
      {/*
        Below lg the copy spans most of the width, so the whole image is dimmed.
        From lg the left 40% is near-solid navy and the photo shows on the right.
      */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,23,42,0.84)_0%,rgba(15,23,42,0.9)_50%,rgba(15,23,42,0.62)_100%)] lg:bg-[linear-gradient(90deg,rgba(15,23,42,0.96)_0%,rgba(15,23,42,0.96)_40%,rgba(15,23,42,0.58)_55%,rgba(15,23,42,0.12)_78%,rgba(15,23,42,0.1)_100%)]"
      />

      <Container size="wide" className="flex min-h-[520px] items-center py-16 sm:min-h-[580px] sm:py-20 lg:min-h-[max(640px,calc(100svh-5.5rem))]">
        <div className="w-full">
          <Eyebrow>{hero.eyebrow}</Eyebrow>

          <h1
            id="home-hero-title"
            className="font-chosun mt-6 text-[38px] font-normal leading-[1.3] tracking-[-0.02em] text-white sm:mt-8 sm:text-[56px] lg:text-[64px]"
          >
            <span className="block">{hero.title}</span>
            <span className="block text-[#C8A96A]">{hero.titleAccent}</span>
          </h1>

          <p className="mt-6 whitespace-pre-line break-keep text-[15px] leading-[1.8] text-white/85 sm:mt-7 sm:text-lg">
            {hero.description}
          </p>

          <div className="mt-9 w-full max-w-xl sm:mt-10 lg:w-[40vw] lg:min-w-[440px] lg:max-w-[640px]">
            <SearchForm variant="hero" />
          </div>
        </div>
      </Container>
    </section>
  );
}
