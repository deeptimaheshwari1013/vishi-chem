import { SiteHeader } from "@/components/landing/site-header";
import { LandingHero } from "@/components/landing/landing-hero";
import {
  CreatorSection,
  ExaminationsSection,
  FeaturesSection,
  MethodologySection,
  SiteFooter,
} from "@/components/landing/sections";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main>
        <LandingHero />
        <CreatorSection />
        <MethodologySection />
        <ExaminationsSection />
        <FeaturesSection />
      </main>
      <SiteFooter />
    </div>
  );
}
