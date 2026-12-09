// GET /api/events/[id] - Get event details
// PATCH /api/events/[id] - Update event
// DELETE /api/events/[id] - Delete event
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRequestAuth } from '@/lib/auth';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

export const GET = apiHandler(async (request: NextRequest, { params }: { params: { id: string } }) => {
  const user = await requireRequestAuth(request);
  const eventId = (await params).id;
  
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: 'asc' },
      },
      organization: {
        select: {
          id: true,
          name: true,
          email: true,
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
  
  // Check ownership
  if (event.organizationId !== user.userId && user.role !== 'ADMIN') {
    return errorResponse('Access denied', 403);
  }
  
  return successResponse({ event });
});

const updateEventSchema = z.object({
  name: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  category: z.string().optional(),
  eventDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  mode: z.enum(['ONLINE', 'OFFLINE']).optional(),
  venue: z.string().optional(),
  organizerName: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  maxCapacity: z.number().int().min(1).optional(),
  regStartDate: z.string().optional(),
  regEndDate: z.string().optional(),
  bannerUrl: z.string().optional(),
  logoUrl: z.string().optional(),
  promoVideoUrl: z.string().optional(),
  galleryUrls: z.array(z.string()).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED', 'TAKEN_DOWN']).optional(),
  landingConfig: z.any().optional(),
  formSchema: z.any().optional(),
  ticketCategories: z.array(z.object({
    id: z.string().optional(),
    name: z.string(),
    description: z.string().optional(),
    quantity: z.number().int().min(1),
    sortOrder: z.number().int().optional(),
  })).optional(),
});

export const PATCH = apiHandler(async (request: NextRequest, { params }: { params: { id: string } }) => {
  const user = await requireRequestAuth(request);
  const eventId = (await params).id;
  
  // Check event exists and ownership
  const existingEvent = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizationId: true },
  });
  
  if (!existingEvent) {
    return errorResponse('Event not found', 404);
  }
  
  if (existingEvent.organizationId !== user.userId && user.role !== 'ADMIN') {
    return errorResponse('Access denied', 403);
  }
  
  const body = await request.json();
  const validation = updateEventSchema.safeParse(body);
  
  if (!validation.success) {
    return errorResponse(
      'Validation failed',
      400,
      validation.error.flatten().fieldErrors
    );
  }
  
  const data = validation.data;
  
  // Handle ticket categories update separately
  if (data.ticketCategories) {
    // Delete existing categories and create new ones
    await prisma.ticketCategory.deleteMany({
      where: { eventId },
    });
    
    await prisma.ticketCategory.createMany({
      data: data.ticketCategories.map((cat, index) => ({
        eventId,
        name: cat.name,
        description: cat.description || '',
        quantity: cat.quantity,
        registeredCount: 0,
        sortOrder: cat.sortOrder !== undefined ? cat.sortOrder : index,
      })),
    });
    
    delete data.ticketCategories;
  }
  
  // Update event
  const updateData: any = {};
  
  if (data.name) updateData.name = data.name;
  if (data.description) updateData.description = data.description;
  if (data.category) updateData.category = data.category;
  if (data.eventDate) updateData.eventDate = new Date(data.eventDate);
  if (data.startTime) updateData.startTime = data.startTime;
  if (data.endTime) updateData.endTime = data.endTime;
  if (data.mode) updateData.mode = data.mode;
  if (data.venue) updateData.venue = data.venue;
  if (data.organizerName) updateData.organizerName = data.organizerName;
  if (data.contactEmail) updateData.contactEmail = data.contactEmail;
  if (data.contactPhone) updateData.contactPhone = data.contactPhone;
  if (data.maxCapacity) updateData.maxCapacity = data.maxCapacity;
  if (data.regStartDate) updateData.regStartDate = new Date(data.regStartDate);
  if (data.regEndDate) updateData.regEndDate = new Date(data.regEndDate);
  if (data.bannerUrl !== undefined) updateData.bannerUrl = data.bannerUrl;
  if (data.logoUrl !== undefined) updateData.logoUrl = data.logoUrl;
  if (data.promoVideoUrl !== undefined) updateData.promoVideoUrl = data.promoVideoUrl;
  if (data.galleryUrls !== undefined) updateData.galleryUrls = data.galleryUrls;
  if (data.status) updateData.status = data.status;
  if (data.landingConfig !== undefined) updateData.landingConfig = data.landingConfig;
  if (data.formSchema !== undefined) updateData.formSchema = data.formSchema;
  
  const event = await prisma.event.update({
    where: { id: eventId },
    data: updateData,
    include: {
      ticketCategories: {
        orderBy: { sortOrder: 'asc' },
      },
    },
  });
  
  return successResponse({ event }, 'Event updated successfully');
});

export const DELETE = apiHandler(async (request: NextRequest, { params }: { params: { id: string } }) => {
  const user = await requireRequestAuth(request);
  const eventId = (await params).id;
  
  // Check event exists and ownership
  const existingEvent = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizationId: true },
  });
  
  if (!existingEvent) {
    return errorResponse('Event not found', 404);
  }
  
  if (existingEvent.organizationId !== user.userId && user.role !== 'ADMIN') {
    return errorResponse('Access denied', 403);
  }
  
  // Delete event (cascade will delete related ticket categories and registrations)
  await prisma.event.delete({
    where: { id: eventId },
  });
  
  return successResponse(null, 'Event deleted successfully');
});
