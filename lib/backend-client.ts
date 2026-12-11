// Backend API client for Server Components
// Forwards requests to Spring Boot backend with cookie authentication

import { cookies } from 'next/headers';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
  message?: string;
}

/**
 * Make authenticated request to Spring Boot backend from Server Component
 * Forwards the auth-token cookie from the incoming Next.js request
 */
export async function backendFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const cookieStore = await cookies();
    const authToken = cookieStore.get('auth-token')?.value;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Add custom headers from options
    if (options.headers) {
      Object.entries(options.headers).forEach(([key, value]) => {
        headers[key] = String(value);
      });
    }
    
    // Forward auth cookie to backend
    if (authToken) {
      headers['Cookie'] = `auth-token=${authToken}`;
    }
    
    const url = `${BACKEND_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers,
      cache: 'no-store', // Disable caching for dynamic data
      credentials: 'include', // Include cookies
    });
    
    // Handle non-JSON responses (e.g., CSV export)
    const contentType = response.headers.get('content-type');
    if (contentType && !contentType.includes('application/json')) {
      if (!response.ok) {
        return {
          success: false,
          error: `Backend error: ${response.status} ${response.statusText}`,
        };
      }
      // Return raw response for non-JSON (caller handles it)
      return {
        success: true,
        data: response as any,
      };
    }
    
    // Read text first to handle empty responses
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || `Request failed: ${response.status}`,
        details: data.details,
      };
    }
    
    return data;
  } catch (error: any) {
    console.error('Backend fetch error:', error);
    return {
      success: false,
      error: error.message || 'Failed to connect to backend',
    };
  }
}

/**
 * Make unauthenticated request to Spring Boot backend (for public pages)
 */
export async function publicBackendFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const url = `${BACKEND_URL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Add custom headers from options
    if (options.headers) {
      Object.entries(options.headers).forEach(([key, value]) => {
        headers[key] = String(value);
      });
    }
    
    const response = await fetch(url, {
      ...options,
      headers,
      cache: 'no-store',
    });
    
    const contentType = response.headers.get('content-type');
    if (contentType && !contentType.includes('application/json')) {
      if (!response.ok) {
        return {
          success: false,
          error: `Backend error: ${response.status}`,
        };
      }
      return {
        success: true,
        data: response as any,
      };
    }
    
    // Read text first to handle empty responses
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || `Request failed: ${response.status}`,
        details: data.details,
      };
    }
    
    return data;
  } catch (error: any) {
    console.error('Public backend fetch error:', error);
    return {
      success: false,
      error: error.message || 'Failed to connect to backend',
    };
  }
}

/**
 * Client-side fetch helper (uses Next.js API proxy)
 * This works because next.config.ts rewrites /api/* to backend
 */
export async function clientFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Add custom headers from options
    if (options.headers) {
      Object.entries(options.headers).forEach(([key, value]) => {
        headers[key] = String(value);
      });
    }
    
    const response = await fetch(endpoint, {
      ...options,
      headers,
      credentials: 'include', // Include cookies
    });
    
    const contentType = response.headers.get('content-type');
    if (contentType && !contentType.includes('application/json')) {
      if (!response.ok) {
        return {
          success: false,
          error: `Request failed: ${response.status}`,
        };
      }
      return {
        success: true,
        data: response as any,
      };
    }
    
    // Read text first to handle empty responses
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || `Request failed: ${response.status}`,
        details: data.details,
      };
    }
    
    return data;
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Request failed',
    };
  }
}
