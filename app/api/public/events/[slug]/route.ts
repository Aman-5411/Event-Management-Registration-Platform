// GET /api/public/events/[slug] - Public event details (unauthenticated)
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

export const GET = apiHandler(async (request: NextRequest, { params }: { params: { slug: string } }) => {
  const slug = (await params).slug;
  
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      organization: {
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
        },
      },
      ticketCategories: {
        orderBy: { sortOrder: 'asc' },
        select: {
          id: true,
          name: true,
          description: true,
          quantity: true,
          registeredCount: true,
          sortOrder: true,
        },
      },
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });
  
  if (!event) {
    return errorResponse('Event not found', 404);
  }
  
  // Block access if organization is inactive
  if (!event.organization.isActive) {
    return errorResponse('This event is no longer available', 403);
  }
  
  // Block access for DRAFT, CANCELLED, or TAKEN_DOWN events
  // (unless the request has proper auth - will be handled in the page component)
  if (['DRAFT', 'CANCELLED', 'TAKEN_DOWN'].includes(event.status)) {
    return errorResponse('This event is not publicly available', 403);
  }
  
  // Calculate remaining seats
  const totalRegistrations = event._count.registrations;
  const remainingCapacity = event.maxCapacity - totalRegistrations;
  
  const ticketCategoriesWithRemaining = event.ticketCategories.map((cat) => ({
    ...cat,
    remainingSeats: cat.quantity - cat.registeredCount,
  }));
  
  // Check if registration is open
  const now = new Date();
  
  // If regEndDate is at 00:00:00, treat it as valid through 23:59:59 of that day
  const regEndDate = new Date(event.regEndDate);
  const regEndDateEndOfDay = new Date(regEndDate);
  if (regEndDate.getHours() === 0 && regEndDate.getMinutes() === 0 && regEndDate.getSeconds() === 0) {
    regEndDateEndOfDay.setHours(23, 59, 59, 999);
  }
  
  const regOpen = now >= new Date(event.regStartDate) && now <= regEndDateEndOfDay;
  const hasAvailableSeats = remainingCapacity > 0 && ticketCategoriesWithRemaining.some(cat => cat.remainingSeats > 0);
  const registrationOpen = event.status === 'PUBLISHED' && regOpen && hasAvailableSeats;
  
  return successResponse({
    event: {
      ...event,
      remainingCapacity,
      totalRegistrations,
      ticketCategories: ticketCategoriesWithRemaining,
      registrationOpen,
    },
  });
});
