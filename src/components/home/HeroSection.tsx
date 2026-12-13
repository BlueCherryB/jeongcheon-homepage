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
      className="relative isolate overflow-hidden bg-white"
    >
      {/*
        Below lg the photo is a band under the copy; from lg it fills the hero
        and starts 10vw in, so the office building sits right of centre.
      */}
      <div className="absolute inset-x-0 bottom-0 -z-20 h-64 sm:h-80 lg:inset-y-0 lg:left-[10vw] lg:h-auto">
        <Image
          src={hero.image.src}
          alt={hero.image.alt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-[55%_60%] lg:object-[0%_85%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white to-transparent lg:hidden"
        />
      </div>
      {/* From lg: solid white for the left 40%, then a soft fade until 66%. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block lg:bg-[linear-gradient(90deg,#ffffff_0%,#ffffff_40%,rgba(255,255,255,0.65)_50%,rgba(255,255,255,0.32)_58%,rgba(255,255,255,0)_66%)]"
      />

      <Container size="wide" className="flex min-h-[640px] items-start pb-64 pt-14 sm:min-h-[760px] sm:pb-[22rem] sm:pt-20 lg:min-h-[max(640px,calc(100svh-5.5rem))] lg:items-center lg:py-20">
        <div className="w-full">
          <Eyebrow>{hero.eyebrow}</Eyebrow>

          <h1
            id="home-hero-title"
            className="font-chosun mt-6 text-[38px] font-normal leading-[1.3] tracking-[-0.02em] text-[#102B52] sm:mt-8 sm:text-[56px] lg:text-[64px]"
          >
            <span className="block">{hero.title}</span>
            <span className="block text-[#8C6A2C]">{hero.titleAccent}</span>
          </h1>

          <p className="mt-6 whitespace-pre-line break-keep text-[15px] leading-[1.8] text-[#3A4A60] sm:mt-7 sm:text-lg">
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
