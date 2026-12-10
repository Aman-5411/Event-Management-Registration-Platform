// PATCH /api/admin/organizations/[id] - Activate/Deactivate organization
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRequestAuth } from '@/lib/auth';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

export const PATCH = apiHandler(async (request: NextRequest, { params }: { params: { id: string } }) => {
  const user = await requireRequestAuth(request);
  
  if (user.role !== 'ADMIN') {
    return errorResponse('Admin access required', 403);
  }
  
  const { id } = params;
  const body = await request.json();
  const { isActive } = body;
  
  if (typeof isActive !== 'boolean') {
    return errorResponse('isActive must be a boolean', 400);
  }
  
  const organization = await prisma.organization.update({
    where: { id },
    data: { isActive },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      _count: {
        select: { events: true },
      },
    },
  });
  
  return successResponse(
    { organization },
    `Organization ${isActive ? 'activated' : 'deactivated'} successfully`
  );
});
