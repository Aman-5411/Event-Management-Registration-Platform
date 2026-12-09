import { LandingSection, LandingPageConfig } from '@/lib/builder-types';

export default function SponsorsSection({ section, config }: { section: LandingSection; config: LandingPageConfig }) {
  const sponsors = section.content.sponsors || [];
  
  return (
    <section className="py-20 px-6 bg-white" id="sponsors">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold mb-12 text-center" style={{ fontFamily: `${config.theme.fontHeading}, sans-serif`, color: config.theme.primaryColor }}>
          {section.title}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {sponsors.map((sponsor: any, index: number) => (
            <a
              key={index}
              href={sponsor.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center p-6 border-2 border-gray-200 rounded-lg hover:border-forest-emerald transition-colors"
            >
              {sponsor.logoUrl ? (
                <img src={sponsor.logoUrl} alt={sponsor.name} className="max-h-16 w-auto" />
              ) : (
                <span className="text-gray-600 font-medium">{sponsor.name}</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
