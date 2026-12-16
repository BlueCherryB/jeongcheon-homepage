import { AttorneySection } from "@/components/home/AttorneySection";
import { CasesSection } from "@/components/home/CasesSection";
import { ConsultationSection } from "@/components/home/ConsultationSection";
import { HeroSection } from "@/components/home/HeroSection";
import { PracticeSection } from "@/components/home/PracticeSection";
import { getDailyFeaturedCaseStudies } from "@/lib/content/featuredCaseStudies";

export const revalidate = 3600;

export default async function Home() {
  const caseStudies = await getDailyFeaturedCaseStudies();

  return (
    <main className="flex flex-1 flex-col bg-white text-zinc-950">
      <HeroSection />
      <CasesSection caseStudies={caseStudies} />
      <AttorneySection />
      <PracticeSection />
      <ConsultationSection />
    </main>
  );
}
