// POST /api/auth/signup - Organization signup
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword, setAuthCookie } from '@/lib/auth';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  description: z.string().optional(),
  logoUrl: z.string().optional(),
});

export const POST = apiHandler(async (request: NextRequest) => {
  const body = await request.json();
  
  // Validate input
  const validation = signupSchema.safeParse(body);
  if (!validation.success) {
    return errorResponse(
      'Validation failed',
      400,
      validation.error.flatten().fieldErrors
    );
  }
  
  const { name, email, phone, password, description, logoUrl } = validation.data;
  
  // Check if email already exists
  const existing = await prisma.organization.findUnique({
    where: { email },
  });
  
  if (existing) {
    return errorResponse('Email already registered', 400);
  }
  
  // Hash password
  const passwordHash = await hashPassword(password);
  
  // Create organization
  const organization = await prisma.organization.create({
    data: {
      name,
      email,
      phone,
      passwordHash,
      description,
      logoUrl,
      role: 'ORG',
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      description: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  
  // Set auth cookie
  await setAuthCookie({
    userId: organization.id,
    email: organization.email,
    role: organization.role,
  });
  
  return successResponse(
    {
      user: organization,
    },
    'Account created successfully',
    201
  );
});
