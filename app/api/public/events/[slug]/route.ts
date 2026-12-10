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
  
  // Auto-generate default configs if null
  let landingConfig = event.landingConfig;
  if (!landingConfig) {
    landingConfig = {
      template: 'editorial-classic',
      theme: {
        primaryColor: '#0F5132',
        secondaryColor: '#C8553D',
        fontHeading: 'Plus Jakarta Sans',
        fontBody: 'Inter',
      },
      hero: {
        heading: event.name,
        subtitle: event.description.slice(0, 100),
        description: event.description,
        highlights: [],
        customBannerUrl: event.bannerUrl || null,
        customLogoUrl: event.logoUrl || null,
      },
      sections: [
        {
          id: 'about',
          type: 'about',
          title: 'About the Event',
          visible: true,
          order: 0,
          content: {
            text: event.description,
          },
        },
        {
          id: 'venue',
          type: 'venue',
          title: 'Venue Details',
          visible: true,
          order: 1,
          content: {
            address: event.venue || '',
            mapUrl: '',
            directions: '',
          },
        },
        {
          id: 'contact',
          type: 'contact',
          title: 'Contact Us',
          visible: true,
          order: 2,
          content: {
            email: event.contactEmail,
            phone: event.contactPhone,
            organizerName: event.organizerName,
          },
        },
      ],
    };
  }
  
  let formSchema = event.formSchema;
  if (!formSchema) {
    formSchema = [
      {
        id: 'name',
        type: 'short_text',
        label: 'Full Name',
        placeholder: 'Enter your full name',
        required: true,
        order: 0,
        validation: { required: true, minLength: 2 },
      },
      {
        id: 'email',
        type: 'email',
        label: 'Email Address',
        placeholder: 'your.email@example.com',
        required: true,
        order: 1,
        validation: { required: true },
      },
      {
        id: 'phone',
        type: 'phone',
        label: 'Phone Number',
        placeholder: '+1-555-0000',
        required: true,
        order: 2,
        validation: { required: true },
      },
    ];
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
      landingConfig: landingConfig as any,
      formSchema: formSchema as any,
      remainingCapacity,
      totalRegistrations,
      ticketCategories: ticketCategoriesWithRemaining,
      registrationOpen,
    },
  });
});
