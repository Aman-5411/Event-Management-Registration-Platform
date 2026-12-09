// POST /api/auth/login - User login
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { comparePassword, setAuthCookie } from '@/lib/auth';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const POST = apiHandler(async (request: NextRequest) => {
  const body = await request.json();
  
  // Validate input
  const validation = loginSchema.safeParse(body);
  if (!validation.success) {
    return errorResponse(
      'Validation failed',
      400,
      validation.error.flatten().fieldErrors
    );
  }
  
  const { email, password } = validation.data;
  
  // Find user
  const user = await prisma.organization.findUnique({
    where: { email },
  });
  
  if (!user) {
    return errorResponse('Invalid email or password', 401);
  }
  
  // Check if account is active
  if (!user.isActive) {
    return errorResponse('Account is deactivated', 403);
  }
  
  // Verify password
  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    return errorResponse('Invalid email or password', 401);
  }
  
  // Set auth cookie
  await setAuthCookie({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  
  return successResponse(
    {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        logoUrl: user.logoUrl,
        description: user.description,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    },
    'Login successful'
  );
});
