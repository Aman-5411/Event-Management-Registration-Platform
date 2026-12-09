// GET /api/auth/me - Get current user
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

export const GET = apiHandler(async () => {
  const session = await getCurrentUser();
  
  if (!session) {
    return errorResponse('Not authenticated', 401);
  }
  
  // Fetch fresh user data
  const user = await prisma.organization.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      logoUrl: true,
      description: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  
  if (!user) {
    return errorResponse('User not found', 404);
  }
  
  if (!user.isActive) {
    return errorResponse('Account is deactivated', 403);
  }
  
  return successResponse({ user });
});
