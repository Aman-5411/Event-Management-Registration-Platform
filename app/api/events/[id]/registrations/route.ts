// GET /api/events/[id]/registrations - Get all registrations for an event (paginated)
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRequestAuth } from '@/lib/auth';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

export const GET = apiHandler(async (request: NextRequest, { params }: { params: { id: string } }) => {
  const user = await requireRequestAuth(request);
  const eventId = (await params).id;
  
  // Check event exists and ownership
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizationId: true },
  });
  
  if (!event) {
    return errorResponse('Event not found', 404);
  }
  
  if (event.organizationId !== user.userId && user.role !== 'ADMIN') {
    return errorResponse('Access denied', 403);
  }
  
  // Fetch all registrations with related data
  const registrations = await prisma.registration.findMany({
    where: { eventId },
    include: {
      ticketCategory: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  
  return successResponse({ registrations });
});
