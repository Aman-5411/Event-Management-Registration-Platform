// Authentication utilities for JWT and password management
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback-secret-for-development-only'
);

const TOKEN_NAME = 'auth-token';
const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'ORG' | 'ADMIN';
}

/**
 * Sign a JWT token with user payload
 */
export async function signToken(payload: JWTPayload): Promise<string> {
  const token = await new SignJWT(payload as any)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
  
  return token;
}

/**
 * Verify and decode a JWT token
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

/**
 * Compare password with hash
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Set auth token in HTTP-only cookie
 */
export async function setAuthCookie(payload: JWTPayload): Promise<void> {
  const token = await signToken(payload);
  const cookieStore = await cookies();
  
  cookieStore.set(TOKEN_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: TOKEN_MAX_AGE,
    path: '/',
  });
}

/**
 * Clear auth token cookie
 */
export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(TOKEN_NAME);
}

/**
 * Get current user from cookie token
 */
export async function getCurrentUser(): Promise<JWTPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(TOKEN_NAME)?.value;
    
    if (!token) return null;
    
    return await verifyToken(token);
  } catch (error) {
    return null;
  }
}

/**
 * Server-side auth guard: Require authenticated organization or admin
 */
export async function requireAuth(): Promise<JWTPayload> {
  const user = await getCurrentUser();
  
  if (!user) {
    throw new Error('Unauthorized: Authentication required');
  }
  
  return user;
}

/**
 * Server-side auth guard: Require organization role
 */
export async function requireOrgAuth(): Promise<JWTPayload> {
  const user = await requireAuth();
  
  if (user.role !== 'ORG' && user.role !== 'ADMIN') {
    throw new Error('Forbidden: Organization access required');
  }
  
  return user;
}

/**
 * Server-side auth guard: Require admin role
 */
export async function requireAdminAuth(): Promise<JWTPayload> {
  const user = await requireAuth();
  
  if (user.role !== 'ADMIN') {
    throw new Error('Forbidden: Admin access required');
  }
  
  return user;
}

/**
 * API Route helper: Get current user from request
 */
export async function getRequestUser(
  request: NextRequest
): Promise<JWTPayload | null> {
  try {
    const token = request.cookies.get(TOKEN_NAME)?.value;
    
    if (!token) return null;
    
    return await verifyToken(token);
  } catch (error) {
    return null;
  }
}

/**
 * API Route helper: Require authenticated user
 */
export async function requireRequestAuth(
  request: NextRequest
): Promise<JWTPayload> {
  const user = await getRequestUser(request);
  
  if (!user) {
    throw new Error('Unauthorized');
  }
  
  return user;
}
