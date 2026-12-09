import { LandingSection, LandingPageConfig } from '@/lib/builder-types';
import { User } from 'lucide-react';

export default function SpeakersSection({ section, config }: { section: LandingSection; config: LandingPageConfig }) {
  const speakers = section.content.speakers || [];
  
  return (
    <section className="py-20 px-6" id="speakers">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold mb-12 text-center" style={{ fontFamily: `${config.theme.fontHeading}, sans-serif`, color: config.theme.primaryColor }}>
          {section.title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {speakers.map((speaker: any, index: number) => (
            <div key={index} className="text-center">
              {speaker.imageUrl ? (
                <img src={speaker.imageUrl} alt={speaker.name} className="w-32 h-32 rounded-full mx-auto mb-4 object-cover" />
              ) : (
                <div className="w-32 h-32 rounded-full mx-auto mb-4 bg-forest-emerald-soft flex items-center justify-center">
                  <User size={48} className="text-forest-emerald" />
                </div>
              )}
              <h3 className="text-xl font-semibold text-gray-900 mb-1">{speaker.name}</h3>
              <p className="text-sm text-terracotta font-medium mb-2">{speaker.title}</p>
              <p className="text-gray-600 text-sm">{speaker.bio}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
