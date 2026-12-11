import { FormField } from './builder-types';

/**
 * Safely normalizes formSchema from various formats to FormField[]
 * Handles: plain array, { fields: [...] }, JSON string, null/undefined
 */
export function normalizeFormSchema(raw: any): FormField[] {
  // Handle null/undefined
  if (!raw) {
    return [];
  }

  // Handle JSON string (double-encoded)
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      console.error('Failed to parse formSchema string:', raw);
      return [];
    }
  }

  // Handle { fields: [...] } wrapper
  if (raw && typeof raw === 'object' && 'fields' in raw && Array.isArray(raw.fields)) {
    return raw.fields as FormField[];
  }

  // Handle plain array
  if (Array.isArray(raw)) {
    return raw as FormField[];
  }

  // Unexpected format
  console.error('Unexpected formSchema format:', raw);
  return [];
}

/**
 * Safely normalizes landingConfig
 */
export function normalizeLandingConfig(raw: any): Record<string, any> | null {
  if (!raw) {
    return null;
  }

  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      console.error('Failed to parse landingConfig string:', raw);
      return null;
    }
  }

  if (typeof raw === 'object') {
    return raw;
  }

  return null;
}

/**
 * Safely normalizes galleryUrls
 */
export function normalizeGalleryUrls(raw: any): string[] {
  if (!raw) {
    return [];
  }

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  if (Array.isArray(raw)) {
    return raw;
  }

  return [];
}
