import { LandingSection, LandingPageConfig } from '@/lib/builder-types';
import AboutSection from './AboutSection';
import ScheduleSection from './ScheduleSection';
import SpeakersSection from './SpeakersSection';
import SponsorsSection from './SponsorsSection';
import VenueSection from './VenueSection';
import FAQsSection from './FAQsSection';
import ContactSection from './ContactSection';

interface LandingSectionsProps {
  sections: LandingSection[];
  config: LandingPageConfig;
}

export default function LandingSections({ sections, config }: LandingSectionsProps) {
  return (
    <>
      {sections.map((section) => {
        switch (section.type) {
          case 'about':
            return <AboutSection key={section.id} section={section} config={config} />;
          case 'schedule':
            return <ScheduleSection key={section.id} section={section} config={config} />;
          case 'speakers':
            return <SpeakersSection key={section.id} section={section} config={config} />;
          case 'sponsors':
            return <SponsorsSection key={section.id} section={section} config={config} />;
          case 'venue':
            return <VenueSection key={section.id} section={section} config={config} />;
          case 'faqs':
            return <FAQsSection key={section.id} section={section} config={config} />;
          case 'contact':
            return <ContactSection key={section.id} section={section} config={config} />;
          default:
            return null;
        }
      })}
    </>
  );
}
