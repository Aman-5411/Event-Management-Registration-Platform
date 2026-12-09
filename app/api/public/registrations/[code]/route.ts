// GET /api/public/registrations/[code] - Public registration details (unauthenticated)
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

export const GET = apiHandler(async (request: NextRequest, { params }: { params: { code: string } }) => {
  const code = (await params).code;
  
  const registration = await prisma.registration.findUnique({
    where: { registrationCode: code },
    include: {
      event: {
        select: {
          id: true,
          slug: true,
          name: true,
          description: true,
          eventDate: true,
          startTime: true,
          endTime: true,
          mode: true,
          venue: true,
          bannerUrl: true,
          logoUrl: true,
          organizerName: true,
          contactEmail: true,
          contactPhone: true,
          formSchema: true,
        },
      },
      ticketCategory: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
    },
  });
  
  if (!registration) {
    return errorResponse('Registration not found', 404);
  }
  
  return successResponse({ registration });
});
