import { LandingSection, LandingPageConfig } from '@/lib/builder-types';
import { Clock } from 'lucide-react';

export default function ScheduleSection({ section, config }: { section: LandingSection; config: LandingPageConfig }) {
  const items = section.content.items || [];
  
  return (
    <section className="py-20 px-6 bg-white" id="schedule">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold mb-12 text-center" style={{ fontFamily: `${config.theme.fontHeading}, sans-serif`, color: config.theme.primaryColor }}>
          {section.title}
        </h2>
        <div className="space-y-6">
          {items.map((item: any, index: number) => (
            <div key={index} className="flex gap-6 p-6 rounded-lg border-2 border-gray-200 hover:border-forest-emerald transition-colors">
              <div className="flex items-center gap-2 text-forest-emerald font-semibold min-w-[120px]">
                <Clock size={20} />
                <span>{item.time}</span>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
