// Authentication utilities for Server Components
// Communicates with Spring Boot backend for auth operations

import { backendFetch } from './backend-client';
import { redirect } from 'next/navigation';

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'ORG' | 'ADMIN';
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  logoUrl?: string;
  description?: string;
  role: 'ORG' | 'ADMIN';
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Get current user from backend /api/auth/me
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await backendFetch<{ user: User }>('/api/auth/me');
    
    if (!response.success || !response.data) {
      return null;
    }
    
    return response.data.user;
  } catch (error) {
    return null;
  }
}

/**
 * Server-side auth guard: Require authenticated user
 */
export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }
  
  return user;
}

/**
 * Server-side auth guard: Require organization role
 */
export async function requireOrgAuth(): Promise<User> {
  const user = await requireAuth();
  
  if (user.role !== 'ORG' && user.role !== 'ADMIN') {
    redirect('/login');
  }
  
  return user;
}

/**
 * Server-side auth guard: Require admin role
 */
export async function requireAdminAuth(): Promise<User> {
  const user = await requireAuth();
  
  if (user.role !== 'ADMIN') {
    redirect('/admin/login');
  }
  
  return user;
}
