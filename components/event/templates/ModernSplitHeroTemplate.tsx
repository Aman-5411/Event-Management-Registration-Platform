import { LandingPageConfig } from '@/lib/builder-types';
import { formatDate } from '@/lib/utils';
import { Calendar, Clock, MapPin } from 'lucide-react';
import LandingSections from '../sections/LandingSections';

interface ModernSplitHeroTemplateProps {
  config: LandingPageConfig;
  eventData: any;
  previewMode?: boolean;
}

export default function ModernSplitHeroTemplate({
  config,
  eventData,
  previewMode,
}: ModernSplitHeroTemplateProps) {
  const visibleSections = config.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);
  
  return (
    <div className="modern-split-hero-template" style={{ fontFamily: `${config.theme.fontBody}, sans-serif` }}>
      {/* Split Hero Section */}
      <section className="min-h-screen grid md:grid-cols-2">
        {/* Left Side - Content */}
        <div
          className="flex items-center justify-center p-12"
          style={{ backgroundColor: config.theme.primaryColor }}
        >
          <div className="max-w-lg text-white">
            {config.hero.customLogoUrl && (
              <img
                src={config.hero.customLogoUrl}
                alt="Event Logo"
                className="h-20 w-auto mb-8"
              />
            )}
            
            <h1
              className="text-5xl font-bold mb-6"
              style={{ fontFamily: `${config.theme.fontHeading}, sans-serif` }}
            >
              {config.hero.heading}
            </h1>
            
            <p className="text-xl mb-8 text-gray-100">
              {config.hero.subtitle}
            </p>
            
            <p className="text-lg mb-8 text-gray-200">
              {config.hero.description}
            </p>
            
            {/* Event Meta */}
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3">
                <Calendar className="flex-shrink-0" size={24} />
                <span className="text-lg">{formatDate(eventData.eventDate)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="flex-shrink-0" size={24} />
                <span className="text-lg">{eventData.startTime} - {eventData.endTime}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="flex-shrink-0" size={24} />
                <span className="text-lg">{eventData.mode === 'ONLINE' ? 'Virtual Event' : eventData.venue}</span>
              </div>
            </div>
            
            {/* Highlights */}
            {config.hero.highlights && config.hero.highlights.length > 0 && (
              <ul className="space-y-3 mb-8">
                {config.hero.highlights.map((highlight, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: config.theme.secondaryColor }}
                    />
                    <span className="text-lg">{highlight}</span>
                  </li>
                ))}
              </ul>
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
          </div>
        </div>
        
        {/* Right Side - Image */}
        <div
          className="relative bg-cover bg-center"
          style={{
            backgroundImage: config.hero.customBannerUrl
              ? `url(${config.hero.customBannerUrl})`
              : `linear-gradient(135deg, ${config.theme.primaryColor} 0%, ${config.theme.secondaryColor} 100%)`,
          }}
        >
          {!config.hero.customBannerUrl && (
            <div className="absolute inset-0 flex items-center justify-center text-white text-6xl font-bold opacity-20">
              {config.hero.heading}
            </div>
          )}
        </div>
      </section>
      
      {/* Sections */}
      <div className="bg-canvas">
        <LandingSections sections={visibleSections} config={config} />
      </div>
    </div>
  );
}
