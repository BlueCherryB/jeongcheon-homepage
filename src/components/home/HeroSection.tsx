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
      className="relative isolate overflow-hidden bg-[#0C1C36]"
    >
      {/*
        Below sm the photo band is pushed 32px past the bottom edge so less road
        shows; from sm the crop leans to the upper part. From lg it fills the hero
        and starts 10vw in, so the office building sits right of centre.
        A light navy tint keeps the bright photo in tone with the navy panel.
      */}
      <div className="absolute inset-x-0 -bottom-8 -z-20 h-[288px] sm:bottom-0 sm:h-80 lg:inset-y-0 lg:left-[10vw] lg:h-auto">
        <Image
          src={hero.image.src}
          alt={hero.image.alt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-[55%_top] sm:object-[55%_40%] lg:object-[0%_85%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#0C1C36]/10 lg:hidden"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0C1C36] to-transparent lg:hidden"
        />
      </div>
      {/* From lg: solid navy for the left 44%, a fade to 60%, then a 10% tint. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block lg:bg-[linear-gradient(90deg,#0C1C36_0%,#0C1C36_44%,rgba(12,28,54,0.72)_49%,rgba(12,28,54,0.36)_55%,rgba(12,28,54,0.1)_60%,rgba(12,28,54,0.1)_100%)]"
      />

      <Container size="wide" className="flex min-h-[640px] items-start pb-64 pt-14 sm:min-h-[760px] sm:pb-[22rem] sm:pt-20 lg:min-h-[max(640px,calc(100svh-5.5rem))] lg:items-center lg:py-20">
        <div className="w-full">
          <Eyebrow tone="dark">{hero.eyebrow}</Eyebrow>

          <h1
            id="home-hero-title"
            className="font-chosun mt-6 text-[38px] font-normal leading-[1.3] tracking-[-0.02em] text-white sm:mt-8 sm:text-[56px] lg:text-[64px]"
          >
            <span className="block">{hero.title}</span>
            <span className="block text-[#D4B97F]">{hero.titleAccent}</span>
          </h1>

          <p className="mt-6 break-keep text-[15px] leading-[1.8] text-white/80 sm:mt-7 sm:text-lg">
            {hero.descriptionLines.map((line) => (
              <span key={line.join(" ")} className="block">
                {line.map((chunk, index) => (
                  <span key={chunk} className="block sm:inline">
                    {index > 0 ? <span className="hidden sm:inline"> </span> : null}
                    {chunk}
                  </span>
                ))}
              </span>
            ))}
          </p>

          <div className="mt-9 w-full max-w-xl sm:mt-10 lg:w-[calc(38vw_-_max(64px,_(100vw_-_1440px)_/_2))] lg:min-w-[380px] lg:max-w-none">
            <SearchForm variant="hero" />
          </div>
        </div>
      </Container>
    </section>
  );
}
