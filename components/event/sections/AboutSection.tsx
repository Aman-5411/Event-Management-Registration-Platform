import { LandingSection, LandingPageConfig } from '@/lib/builder-types';

export default function AboutSection({ section, config }: { section: LandingSection; config: LandingPageConfig }) {
  return (
    <section className="py-20 px-6" id="about">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold mb-8 text-center" style={{ fontFamily: `${config.theme.fontHeading}, sans-serif`, color: config.theme.primaryColor }}>
          {section.title}
        </h2>
        <div className="prose prose-lg max-w-none text-gray-700">
          <p>{section.content.text || 'Learn more about this amazing event and what makes it special.'}</p>
        </div>
      </div>
    </section>
  );
}
