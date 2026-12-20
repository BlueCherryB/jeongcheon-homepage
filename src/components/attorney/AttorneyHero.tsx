import Image from "next/image";

import { AttorneyCertificates } from "@/components/attorney/AttorneyCertificates";
import { Container } from "@/components/ui/Container";
import type { AttorneyProfile, AttorneyTimelineItem } from "@/data/attorney";

type AttorneyHeroProps = {
  attorney: AttorneyProfile;
};

function ProfileList({
  title,
  items,
}: {
  title: string;
  items: AttorneyTimelineItem[];
}) {
  return (
    <div>
      <h2 className="font-chosun text-2xl font-normal tracking-[-0.02em] text-[#0C1C36]">
        {title}
      </h2>
      <ul className="mt-4 space-y-2.5 border-t border-[#E3E8EF] pt-4">
        {items.map((item) => (
          <li key={item.label} className="flex gap-3">
            <span
              aria-hidden="true"
              className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#C8A96A]"
            />
            <p className="break-keep text-[15px] leading-6 text-[#0C1C36]">
              {item.label}
              {item.period ? (
                <span className="text-[#3A4A60]"> ({item.period})</span>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// First screen of the attorney page: photo, name, education, career and
// certificates, sized to fit one desktop screen. The story starts below it.
export function AttorneyHero({ attorney }: AttorneyHeroProps) {
  return (
    <section className="border-b border-[#E3E8EF] bg-[#FAFBFC]">
      <Container className="py-10 sm:py-14 lg:flex lg:min-h-[calc(100svh-5.5rem)] lg:items-center lg:py-12">
        <div className="grid w-full gap-12 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16">
          <div>
            <div className="flex items-center gap-5 sm:gap-8 lg:block">
              <div className="relative aspect-[5/6] w-30 shrink-0 overflow-hidden rounded-xl bg-linear-to-b from-[#EEF2F7] to-[#D6DEE8] sm:w-44 lg:w-full lg:rounded-2xl">
                <Image
                  src={attorney.imageSrc}
                  alt={attorney.imageAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 176px, 120px"
                  className="object-contain object-bottom pt-[7%]"
                />
              </div>
              <div className="lg:mt-7">
                <p className="text-sm font-semibold tracking-wide text-[#8C6A2C]">
                  {attorney.role}
                </p>
                <h1 className="font-chosun mt-1.5 text-[30px] font-normal leading-tight tracking-[-0.02em] text-[#0C1C36] sm:text-[38px]">
                  {attorney.name}
                </h1>
              </div>
            </div>

            <blockquote className="mt-7 lg:mt-6">
              <p className="font-chosun relative whitespace-pre-line pl-[0.8em] text-[22px] font-normal leading-[1.5] tracking-[-0.02em] text-[#0C1C36]">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-[0.05em] text-[1.5em] leading-none text-[#C8A96A]"
                >
                  &ldquo;
                </span>
                {attorney.heroStatement}
              </p>
            </blockquote>
          </div>

          <div>
            <div className="grid gap-10 sm:grid-cols-2 sm:gap-10">
              <ProfileList title="학력" items={attorney.education} />
              <ProfileList title="주요 경력" items={attorney.careers} />
            </div>
            <AttorneyCertificates
              certificates={attorney.certificates}
              className="mt-10 lg:mt-9"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
