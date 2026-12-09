import { LandingSection, LandingPageConfig } from '@/lib/builder-types';
import { MapPin } from 'lucide-react';

export default function VenueSection({ section, config }: { section: LandingSection; config: LandingPageConfig }) {
  return (
    <section className="py-20 px-6" id="venue">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold mb-12 text-center" style={{ fontFamily: `${config.theme.fontHeading}, sans-serif`, color: config.theme.primaryColor }}>
          {section.title}
        </h2>
        <div className="bg-white rounded-xl p-8 border-2 border-gray-200">
          <div className="flex items-start gap-4 mb-6">
            <MapPin size={24} className="text-forest-emerald flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Location</h3>
              <p className="text-gray-700">{section.content.address}</p>
            </div>
          </div>
          {section.content.directions && (
            <p className="text-gray-600 mt-4">{section.content.directions}</p>
          )}
          {section.content.mapUrl && (
            <div className="mt-6">
              <iframe
                src={section.content.mapUrl}
                className="w-full h-64 rounded-lg border-2 border-gray-200"
                loading="lazy"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
