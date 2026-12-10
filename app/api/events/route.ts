// POST /api/events - Create new event
// GET /api/events - List events
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRequestAuth } from '@/lib/auth';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';
import { slugify } from '@/lib/utils';

const ticketCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
});

const eventSchema = z.object({
  name: z.string().min(3, 'Event name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  eventDate: z.string().min(1, 'Event date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  mode: z.enum(['ONLINE', 'OFFLINE']),
  venue: z.string().min(1, 'Venue/Platform is required'),
  organizerName: z.string().min(1, 'Organizer name is required'),
  contactEmail: z.string().email('Invalid email'),
  contactPhone: z.string().min(10, 'Phone must be at least 10 characters'),
  maxCapacity: z.number().int().min(1, 'Capacity must be at least 1'),
  regStartDate: z.string().min(1, 'Registration start date is required'),
  regEndDate: z.string().min(1, 'Registration end date is required'),
  bannerUrl: z.string().optional().refine(
    (val) => !val || val === '' || val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:image/'),
    { message: 'Banner URL must be empty, a relative path, data URI, or valid http/https URL' }
  ),
  logoUrl: z.string().optional().refine(
    (val) => !val || val === '' || val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:image/'),
    { message: 'Logo URL must be empty, a relative path, data URI, or valid http/https URL' }
  ),
  promoVideoUrl: z.string().optional().refine(
    (val) => !val || val === '' || val.startsWith('http://') || val.startsWith('https://'),
    { message: 'Promo video URL must be empty or a valid http/https URL' }
  ),
  galleryUrls: z.array(z.string()).optional().refine(
    (val) => !val || val.every(url => url === '' || url.startsWith('/') || url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image/')),
    { message: 'Gallery URLs must be empty, relative paths, data URIs, or valid http/https URLs' }
  ),
  ticketCategories: z.array(ticketCategorySchema).min(1, 'At least one ticket category is required'),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
});

export const POST = apiHandler(async (request: NextRequest) => {
  const user = await requireRequestAuth(request);
  
  if (user.role !== 'ORG' && user.role !== 'ADMIN') {
    return errorResponse('Only organizations can create events', 403);
  }
  
  const body = await request.json();
  
  // Validate input
  const validation = eventSchema.safeParse(body);
  if (!validation.success) {
    return errorResponse(
      'Validation failed',
      400,
      validation.error.flatten().fieldErrors
    );
  }
  
  const data = validation.data;
  
  // Generate unique slug
  let slug = slugify(data.name);
  const existingSlug = await prisma.event.findUnique({ where: { slug } });
  if (existingSlug) {
    slug = `${slug}-${Date.now()}`;
  }
  
  // Auto-initialize default landing page config
  const defaultLandingConfig: any = {
    template: 'editorial-classic',
    theme: {
      primaryColor: '#0F5132',
      secondaryColor: '#C8553D',
      fontHeading: 'Plus Jakarta Sans',
      fontBody: 'Inter',
    },
    hero: {
      heading: data.name,
      subtitle: data.description.slice(0, 100),
      description: data.description,
      highlights: [],
      customBannerUrl: data.bannerUrl || null,
      customLogoUrl: data.logoUrl || null,
    },
    sections: [
      {
        id: 'about',
        type: 'about',
        title: 'About the Event',
        visible: true,
        order: 0,
        content: {
          text: data.description,
        },
      },
      {
        id: 'venue',
        type: 'venue',
        title: 'Venue Details',
        visible: true,
        order: 1,
        content: {
          address: data.venue,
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
          email: data.contactEmail,
          phone: data.contactPhone,
          organizerName: data.organizerName,
        },
      },
    ],
  };
  
  // Auto-initialize default registration form schema
  const defaultFormSchema: any = [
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
  
  // Validate ticket capacity doesn't exceed max capacity
  const totalTicketCapacity = data.ticketCategories.reduce(
    (sum, cat) => sum + cat.quantity,
    0
  );
  if (totalTicketCapacity > data.maxCapacity) {
    return errorResponse(
      'Total ticket capacity cannot exceed max event capacity',
      400
    );
  }
  
  // Create event with ticket categories and auto-initialized configs
  const event = await prisma.event.create({
    data: {
      slug,
      name: data.name,
      description: data.description,
      category: data.category,
      eventDate: new Date(data.eventDate),
      startTime: data.startTime,
      endTime: data.endTime,
      mode: data.mode,
      venue: data.venue,
      organizerName: data.organizerName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      maxCapacity: data.maxCapacity,
      regStartDate: new Date(data.regStartDate),
      regEndDate: new Date(data.regEndDate),
      bannerUrl: data.bannerUrl,
      logoUrl: data.logoUrl,
      promoVideoUrl: data.promoVideoUrl || '',
      galleryUrls: data.galleryUrls || [],
      status: data.status || 'DRAFT',
      landingConfig: defaultLandingConfig,
      formSchema: defaultFormSchema,
      organizationId: user.userId,
      ticketCategories: {
        create: data.ticketCategories.map((cat, index) => ({
          name: cat.name,
          description: cat.description || '',
          quantity: cat.quantity,
          registeredCount: 0,
          sortOrder: index,
        })),
      },
    },
    include: {
      ticketCategories: true,
    },
  });
  
  return successResponse(
    { event },
    `Event ${data.status === 'PUBLISHED' ? 'published' : 'saved as draft'} successfully`,
    201
  );
});

export const GET = apiHandler(async (request: NextRequest) => {
  const user = await requireRequestAuth(request);
  
  const events = await prisma.event.findMany({
    where: { organizationId: user.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      ticketCategories: true,
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });
  
  return successResponse({ events });
});
