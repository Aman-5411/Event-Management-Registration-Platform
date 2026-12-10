// PATCH /api/admin/events/[id] - Take down or restore event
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
  const { status } = body;
  
  if (!['TAKEN_DOWN', 'PUBLISHED'].includes(status)) {
    return errorResponse('Invalid status. Use TAKEN_DOWN or PUBLISHED', 400);
  }
  
  const event = await prisma.event.update({
    where: { id },
    data: { status },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
    },
  });
  
  return successResponse(
    { event },
    `Event ${status === 'TAKEN_DOWN' ? 'taken down' : 'restored'} successfully`
  );
});
