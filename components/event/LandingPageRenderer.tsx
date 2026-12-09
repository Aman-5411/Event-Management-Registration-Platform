import { LandingPageConfig } from '@/lib/builder-types';
import EditorialClassicTemplate from './templates/EditorialClassicTemplate';
import ModernSplitHeroTemplate from './templates/ModernSplitHeroTemplate';

interface LandingPageRendererProps {
  config: LandingPageConfig;
  eventData: {
    name: string;
    description: string;
    eventDate: Date;
    startTime: string;
    endTime: string;
    mode: string;
    venue: string;
    bannerUrl?: string | null;
    logoUrl?: string | null;
  };
  previewMode?: boolean;
}

export default function LandingPageRenderer({
  config,
  eventData,
  previewMode = false,
}: LandingPageRendererProps) {
  // Apply theme colors as CSS variables
  const themeStyles = {
    '--color-primary': config.theme.primaryColor,
    '--color-secondary': config.theme.secondaryColor,
    '--font-heading': config.theme.fontHeading,
    '--font-body': config.theme.fontBody,
  } as React.CSSProperties;
  
  // Merge event data with hero config
  const heroWithDefaults = {
    ...config.hero,
    heading: config.hero.heading || eventData.name,
    customBannerUrl: config.hero.customBannerUrl || eventData.bannerUrl || undefined,
    customLogoUrl: config.hero.customLogoUrl || eventData.logoUrl || undefined,
  };
  
  const enhancedConfig = {
    ...config,
    hero: heroWithDefaults,
  };
  
  return (
    <div style={themeStyles} className="landing-page-container">
      {config.template === 'editorial-classic' ? (
        <EditorialClassicTemplate
          config={enhancedConfig}
          eventData={eventData}
          previewMode={previewMode}
        />
      ) : (
        <ModernSplitHeroTemplate
          config={enhancedConfig}
          eventData={eventData}
          previewMode={previewMode}
        />
      )}
    </div>
  );
}
