import {
  Hero,
  TrustSection,
  ProgramsShowcase,
  MethodologySection,
  FacilitiesShowcase,
  TrainersPreview,
  MembershipPreview,
  ClassesPreview,
  ExperienceSection,
  TestimonialsCarousel,
  ContactLocationStrip,
  CTASection,
  NewsletterSection,
} from '@/components/sections';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Hero />
      <TrustSection />
      <ProgramsShowcase />
      <MethodologySection />
      <FacilitiesShowcase />
      <TrainersPreview />
      <MembershipPreview />
      <ClassesPreview />
      <ExperienceSection />
      <TestimonialsCarousel />
      <ContactLocationStrip />
      <CTASection />
      <NewsletterSection />
    </div>
  );
}