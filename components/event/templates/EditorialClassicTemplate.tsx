import { LandingPageConfig } from '@/lib/builder-types';
import { formatDate } from '@/lib/utils';
import { Calendar, Clock, MapPin, ChevronDown } from 'lucide-react';
import LandingSections from '../sections/LandingSections';

interface EditorialClassicTemplateProps {
  config: LandingPageConfig;
  eventData: any;
  previewMode?: boolean;
}

export default function EditorialClassicTemplate({
  config,
  eventData,
  previewMode,
}: EditorialClassicTemplateProps) {
  const visibleSections = config.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);
  
  return (
    <div className="editorial-classic-template" style={{ fontFamily: `${config.theme.fontBody}, sans-serif` }}>
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background */}
        {config.hero.customBannerUrl ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${config.hero.customBannerUrl})`,
              filter: 'brightness(0.4)',
            }}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ backgroundColor: config.theme.primaryColor, opacity: 0.9 }}
          />
        )}
        
        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center text-white">
          {config.hero.customLogoUrl && (
            <img
              src={config.hero.customLogoUrl}
              alt="Event Logo"
              className="h-24 w-auto mx-auto mb-6"
            />
          )}
          
          <h1
            className="text-5xl md:text-6xl font-bold mb-6"
            style={{ fontFamily: `${config.theme.fontHeading}, sans-serif` }}
          >
            {config.hero.heading}
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 text-gray-100">
            {config.hero.subtitle}
          </p>
          
          {/* Event Details */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-8 text-gray-100">
            <div className="flex items-center gap-2">
              <Calendar size={20} />
              <span>{formatDate(eventData.eventDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={20} />
              <span>{eventData.startTime} - {eventData.endTime}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={20} />
              <span>{eventData.mode}</span>
            </div>
          </div>
          
          {/* Highlights */}
          {config.hero.highlights && config.hero.highlights.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
              {config.hero.highlights.map((highlight, index) => (
                <span
                  key={index}
                  className="px-4 py-2 rounded-full text-sm font-medium"
                  style={{
                    backgroundColor: config.theme.secondaryColor,
                    color: 'white',
                  }}
                >
                  {highlight}
                </span>
              ))}
            </div>
          )}
          
          <a
            href="#register"
            className="inline-block px-8 py-4 rounded-lg text-lg font-semibold transition-transform hover:scale-105"
            style={{
              backgroundColor: config.theme.secondaryColor,
              color: 'white',
            }}
          >
            Register Now
          </a>
          
          {/* Scroll indicator */}
          <div className="mt-12 animate-bounce">
            <ChevronDown size={32} className="mx-auto" />
          </div>
        </div>
      </section>
      
      {/* Sections */}
      <div className="bg-canvas">
        <LandingSections sections={visibleSections} config={config} />
      </div>
    </div>
  );
}
