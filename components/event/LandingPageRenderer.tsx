import { LandingPageConfig } from '@/lib/builder-types';
import EditorialClassicTemplate from './templates/EditorialClassicTemplate';
import ModernSplitHeroTemplate from './templates/ModernSplitHeroTemplate';

interface LandingPageRendererProps {
  config: LandingPageConfig | null;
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
  // Normalize config with safe defaults to prevent crashes
  const safeConfig: LandingPageConfig = {
    template: config?.template || 'editorial-classic',
    theme: {
      primaryColor: config?.theme?.primaryColor || '#0F5132',
      secondaryColor: config?.theme?.secondaryColor || '#C8553D',
      fontHeading: config?.theme?.fontHeading || 'Plus Jakarta Sans',
      fontBody: config?.theme?.fontBody || 'Inter',
    },
    hero: {
      heading: config?.hero?.heading || eventData.name,
      subtitle: config?.hero?.subtitle || eventData.description.slice(0, 100),
      description: config?.hero?.description || eventData.description,
      highlights: config?.hero?.highlights || [],
      customBannerUrl: config?.hero?.customBannerUrl || eventData.bannerUrl,
      customLogoUrl: config?.hero?.customLogoUrl || eventData.logoUrl,
    },
    sections: config?.sections || [],
  };
  
  // Apply theme colors as CSS variables
  const themeStyles = {
    '--color-primary': safeConfig.theme.primaryColor,
    '--color-secondary': safeConfig.theme.secondaryColor,
    '--font-heading': safeConfig.theme.fontHeading,
    '--font-body': safeConfig.theme.fontBody,
  } as React.CSSProperties;
  
  return (
    <div style={themeStyles} className="landing-page-container">
      {safeConfig.template === 'editorial-classic' ? (
        <EditorialClassicTemplate
          config={safeConfig}
          eventData={eventData}
          previewMode={previewMode}
        />
      ) : (
        <ModernSplitHeroTemplate
          config={safeConfig}
          eventData={eventData}
          previewMode={previewMode}
        />
      )}
    </div>
  );
}
