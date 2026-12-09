// Shared TypeScript interfaces for Landing Page Builder & Dynamic Form Builder

// ============================================================================
// LANDING PAGE TYPES
// ============================================================================

export type TemplateType = 'editorial-classic' | 'modern-split-hero';

export type SectionType =
  | 'about'
  | 'schedule'
  | 'speakers'
  | 'sponsors'
  | 'venue'
  | 'faqs'
  | 'contact';

export interface LandingSection {
  id: string;
  type: SectionType;
  title: string;
  visible: boolean;
  order: number;
  content: Record<string, any>; // Section-specific content
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  fontHeading: string;
  fontBody: string;
}

export interface HeroConfig {
  heading: string;
  subtitle: string;
  description: string;
  highlights: string[];
  customBannerUrl?: string | null;
  customLogoUrl?: string | null;
}

export interface LandingPageConfig {
  template: TemplateType;
  theme: ThemeConfig;
  hero: HeroConfig;
  sections: LandingSection[];
}

// ============================================================================
// FORM BUILDER TYPES
// ============================================================================

export type FieldType =
  | 'short_text'
  | 'long_text'
  | 'email'
  | 'phone'
  | 'number'
  | 'dropdown'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'file';

export interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number; // For number fields
  max?: number; // For number fields
  maxSizeMB?: number; // For file fields
  pattern?: string; // Regex pattern
  errorMessage?: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  helperText?: string;
  required: boolean;
  order: number;
  options?: string[]; // For dropdown, radio, checkbox
  validation?: ValidationRules;
}

export interface FormSchema {
  fields: FormField[];
}

// ============================================================================
// SAFE PARSERS FOR PRISMA JSON FIELDS
// ============================================================================

export function parseLandingConfig(json: unknown): LandingPageConfig | null {
  try {
    if (!json || typeof json !== 'object') return null;
    const config = json as any;
    
    // Validate required structure
    if (!config.template || !config.theme || !config.hero || !Array.isArray(config.sections)) {
      return null;
    }
    
    return config as LandingPageConfig;
  } catch (error) {
    console.error('Error parsing landing config:', error);
    return null;
  }
}

export function parseFormSchema(json: unknown): FormField[] | null {
  try {
    if (!json) return null;
    
    // Handle both array and object with fields property
    if (Array.isArray(json)) {
      return json as FormField[];
    }
    
    if (typeof json === 'object' && 'fields' in json && Array.isArray((json as any).fields)) {
      return (json as any).fields as FormField[];
    }
    
    return null;
  } catch (error) {
    console.error('Error parsing form schema:', error);
    return null;
  }
}

// ============================================================================
// DEFAULT CONFIGS
// ============================================================================

export const DEFAULT_LANDING_CONFIG: LandingPageConfig = {
  template: 'editorial-classic',
  theme: {
    primaryColor: '#0F5132',
    secondaryColor: '#C8553D',
    fontHeading: 'Plus Jakarta Sans',
    fontBody: 'Inter',
  },
  hero: {
    heading: 'Your Event Name',
    subtitle: 'Join us for an unforgettable experience',
    description: 'Discover, learn, and connect with industry leaders.',
    highlights: ['Expert Speakers', 'Networking', 'Hands-on Workshops'],
  },
  sections: [
    {
      id: 'about-1',
      type: 'about',
      title: 'About the Event',
      visible: true,
      order: 0,
      content: {
        text: 'Learn more about this amazing event and what makes it special.',
      },
    },
    {
      id: 'schedule-1',
      type: 'schedule',
      title: 'Event Schedule',
      visible: true,
      order: 1,
      content: {
        items: [
          { time: '09:00 AM', title: 'Registration & Breakfast', description: 'Check-in and networking' },
          { time: '10:00 AM', title: 'Opening Keynote', description: 'Welcome address' },
          { time: '12:00 PM', title: 'Lunch Break', description: 'Networking lunch' },
        ],
      },
    },
    {
      id: 'speakers-1',
      type: 'speakers',
      title: 'Speakers & Guests',
      visible: true,
      order: 2,
      content: {
        speakers: [
          { name: 'John Doe', title: 'CEO, Tech Corp', bio: 'Industry expert with 15 years experience', imageUrl: '' },
        ],
      },
    },
    {
      id: 'sponsors-1',
      type: 'sponsors',
      title: 'Our Sponsors',
      visible: false,
      order: 3,
      content: {
        sponsors: [
          { name: 'Sponsor Name', logoUrl: '', website: '' },
        ],
      },
    },
    {
      id: 'venue-1',
      type: 'venue',
      title: 'Venue Details',
      visible: true,
      order: 4,
      content: {
        address: 'Convention Center, City',
        mapUrl: '',
        directions: 'Easily accessible by metro and bus.',
      },
    },
    {
      id: 'faqs-1',
      type: 'faqs',
      title: 'Frequently Asked Questions',
      visible: true,
      order: 5,
      content: {
        faqs: [
          { question: 'What should I bring?', answer: 'Just yourself and enthusiasm!' },
          { question: 'Is parking available?', answer: 'Yes, free parking is provided.' },
        ],
      },
    },
    {
      id: 'contact-1',
      type: 'contact',
      title: 'Contact Information',
      visible: true,
      order: 6,
      content: {
        email: 'contact@event.com',
        phone: '+1 (555) 000-0000',
        socialLinks: {
          twitter: '',
          linkedin: '',
          facebook: '',
        },
      },
    },
  ],
};

export const DEFAULT_FORM_SCHEMA: FormField[] = [
  {
    id: 'name',
    type: 'short_text',
    label: 'Full Name',
    placeholder: 'Enter your full name',
    required: true,
    order: 0,
    validation: { required: true, minLength: 2 },
  },
  {
    id: 'email',
    type: 'email',
    label: 'Email Address',
    placeholder: 'you@example.com',
    required: true,
    order: 1,
    validation: { required: true },
  },
  {
    id: 'phone',
    type: 'phone',
    label: 'Phone Number',
    placeholder: '+1 (555) 000-0000',
    required: true,
    order: 2,
    validation: { required: true },
  },
];

// ============================================================================
// COLOR PRESETS
// ============================================================================

export const COLOR_PRESETS = [
  { name: 'Forest Emerald & Terracotta', primary: '#0F5132', secondary: '#C8553D' },
  { name: 'Deep Navy & Coral', primary: '#1E3A5F', secondary: '#FF6B6B' },
  { name: 'Royal Purple & Gold', primary: '#6B4C9A', secondary: '#F4A261' },
  { name: 'Teal & Orange', primary: '#00897B', secondary: '#FF9800' },
  { name: 'Burgundy & Cream', primary: '#7D1935', secondary: '#F5E6D3' },
];

// ============================================================================
// FONT PAIRINGS
// ============================================================================

export const FONT_PAIRINGS = [
  { name: 'Plus Jakarta Sans + Inter', heading: 'Plus Jakarta Sans', body: 'Inter' },
  { name: 'Playfair Display + Source Sans Pro', heading: 'Playfair Display', body: 'Source Sans Pro' },
  { name: 'Montserrat + Open Sans', heading: 'Montserrat', body: 'Open Sans' },
  { name: 'Poppins + Roboto', heading: 'Poppins', body: 'Roboto' },
];

// ============================================================================
// QUICK ADD FIELD TEMPLATES
// ============================================================================

export const QUICK_ADD_FIELDS: Array<{
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: ValidationRules;
}> = [
  {
    type: 'short_text',
    label: 'College/University',
    placeholder: 'Enter your institution name',
    required: false,
  },
  {
    type: 'short_text',
    label: 'Course/Branch',
    placeholder: 'e.g., Computer Science',
    required: false,
  },
  {
    type: 'dropdown',
    label: 'Year of Study',
    required: false,
    options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'],
  },
  {
    type: 'short_text',
    label: 'Company',
    placeholder: 'Your current employer',
    required: false,
  },
  {
    type: 'short_text',
    label: 'Designation',
    placeholder: 'Your job title',
    required: false,
  },
  {
    type: 'number',
    label: 'Age',
    placeholder: 'Enter your age',
    required: false,
    validation: { min: 13, max: 120 },
  },
  {
    type: 'radio',
    label: 'Gender',
    required: false,
    options: ['Male', 'Female', 'Other', 'Prefer not to say'],
  },
  {
    type: 'long_text',
    label: 'Address',
    placeholder: 'Enter your full address',
    required: false,
  },
];
