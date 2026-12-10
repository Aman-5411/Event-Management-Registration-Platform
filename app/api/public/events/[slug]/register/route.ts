// POST /api/public/events/[slug]/register - Transactional registration endpoint (unauthenticated)
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';
import { sendConfirmationEmail } from '@/lib/email';
import { FormField } from '@/lib/builder-types';

// Generate unique registration code
function generateRegistrationCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding similar chars
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `EVT-${year}-${code}`;
}

// Dynamic validation based on form schema
function validateFormField(field: FormField, value: any): string | null {
  // Check required
  if (field.required && (value === undefined || value === null || value === '')) {
    return `${field.label} is required`;
  }
  
  // Skip validation if not required and empty
  if (!field.required && (value === undefined || value === null || value === '')) {
    return null;
  }
  
  // Type-specific validation
  switch (field.type) {
    case 'email':
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return `${field.label} must be a valid email address`;
      }
      break;
      
    case 'phone':
      const phoneRegex = /^[\d\s\(\)\-\+]+$/;
      if (!phoneRegex.test(value) || value.replace(/\D/g, '').length < 10) {
        return `${field.label} must be a valid phone number`;
      }
      break;
      
    case 'short_text':
    case 'long_text':
      if (field.validation?.minLength && value.length < field.validation.minLength) {
        return `${field.label} must be at least ${field.validation.minLength} characters`;
      }
      if (field.validation?.maxLength && value.length > field.validation.maxLength) {
        return `${field.label} must not exceed ${field.validation.maxLength} characters`;
      }
      break;
      
    case 'number':
      const num = Number(value);
      if (isNaN(num)) {
        return `${field.label} must be a valid number`;
      }
      if (field.validation?.min !== undefined && num < field.validation.min) {
        return `${field.label} must be at least ${field.validation.min}`;
      }
      if (field.validation?.max !== undefined && num > field.validation.max) {
        return `${field.label} must not exceed ${field.validation.max}`;
      }
      break;
      
    case 'dropdown':
    case 'radio':
      if (field.options && !field.options.includes(value)) {
        return `${field.label} must be one of the provided options`;
      }
      break;
      
    case 'checkbox':
      if (!Array.isArray(value)) {
        return `${field.label} must be an array`;
      }
      if (field.options) {
        const invalidOptions = value.filter((v: string) => !field.options!.includes(v));
        if (invalidOptions.length > 0) {
          return `${field.label} contains invalid options`;
        }
      }
      break;
      
    case 'date':
      if (isNaN(Date.parse(value))) {
        return `${field.label} must be a valid date`;
      }
      break;
      
    case 'file':
      // File validation happens on the client before upload
      if (typeof value !== 'string' || !value.startsWith('http')) {
        return `${field.label} must be a valid file URL`;
      }
      break;
  }
  
  // Custom pattern validation
  if (field.validation?.pattern && typeof value === 'string') {
    const regex = new RegExp(field.validation.pattern);
    if (!regex.test(value)) {
      return field.validation.errorMessage || `${field.label} format is invalid`;
    }
  }
  
  return null;
}

const registrationSchema = z.object({
  ticketCategoryId: z.string().min(1, 'Ticket category is required'),
  participantName: z.string().min(2, 'Name must be at least 2 characters'),
  participantEmail: z.string().email('Invalid email address'),
  participantPhone: z.string().min(10, 'Phone number must be at least 10 digits'),
  responses: z.record(z.string(), z.any()),
});

export const POST = apiHandler(async (request: NextRequest, { params }: { params: { slug: string } }) => {
  const slug = (await params).slug;
  
  // Parse and validate basic request body
  const body = await request.json();
  const validation = registrationSchema.safeParse(body);
  
  if (!validation.success) {
    return errorResponse(
      'Validation failed',
      400,
      validation.error.flatten().fieldErrors
    );
  }
  
  const { ticketCategoryId, participantName, participantEmail, participantPhone, responses } = validation.data;
  
  try {
    // Execute registration in transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Fetch event with organization and form schema
      const event = await tx.event.findUnique({
        where: { slug },
        include: {
          organization: {
            select: { id: true, name: true, isActive: true },
          },
          ticketCategories: true,
          _count: {
            select: { registrations: true },
          },
        },
      });
      
      if (!event) {
        throw new Error('EVENT_NOT_FOUND');
      }
      
      // 2. Verify event is PUBLISHED
      if (event.status !== 'PUBLISHED') {
        throw new Error('EVENT_NOT_PUBLISHED');
      }
      
      // 3. Verify organization is active
      if (!event.organization.isActive) {
        throw new Error('ORGANIZATION_INACTIVE');
      }
      
      // 4. Verify registration window
      const now = new Date();
      if (now < new Date(event.regStartDate)) {
        throw new Error('REGISTRATION_NOT_STARTED');
      }
      
      // If regEndDate is at 00:00:00, treat it as valid through 23:59:59 of that day
      const regEndDate = new Date(event.regEndDate);
      const regEndDateEndOfDay = new Date(regEndDate);
      if (regEndDate.getHours() === 0 && regEndDate.getMinutes() === 0 && regEndDate.getSeconds() === 0) {
        regEndDateEndOfDay.setHours(23, 59, 59, 999);
      }
      
      if (now > regEndDateEndOfDay) {
        throw new Error('REGISTRATION_ENDED');
      }
      
      // 5. Verify event capacity
      if (event._count.registrations >= event.maxCapacity) {
        throw new Error('EVENT_FULL');
      }
      
      // 6. Verify ticket category exists and has capacity
      const ticketCategory = event.ticketCategories.find((cat) => cat.id === ticketCategoryId);
      if (!ticketCategory) {
        throw new Error('INVALID_TICKET_CATEGORY');
      }
      
      if (ticketCategory.registeredCount >= ticketCategory.quantity) {
        throw new Error('TICKET_CATEGORY_FULL');
      }
      
      // 7. Validate dynamic form fields
      const formSchema = (event.formSchema as unknown as FormField[]) || [];
      const fieldErrors: Record<string, string> = {};
      
      for (const field of formSchema) {
        const value = responses[field.id];
        const error = validateFormField(field, value);
        if (error) {
          fieldErrors[field.id] = error;
        }
      }
      
      if (Object.keys(fieldErrors).length > 0) {
        throw new Error('FIELD_VALIDATION_FAILED:' + JSON.stringify(fieldErrors));
      }
      
      // 8. Generate unique registration code
      let registrationCode = generateRegistrationCode();
      let attempts = 0;
      while (attempts < 10) {
        const existing = await tx.registration.findUnique({
          where: { registrationCode },
        });
        if (!existing) break;
        registrationCode = generateRegistrationCode();
        attempts++;
      }
      
      if (attempts === 10) {
        throw new Error('FAILED_TO_GENERATE_CODE');
      }
      
      // 9. Atomically increment ticket category count and create registration
      await tx.ticketCategory.update({
        where: { id: ticketCategoryId },
        data: { registeredCount: { increment: 1 } },
      });
      
      const registration = await tx.registration.create({
        data: {
          registrationCode,
          participantName,
          participantEmail,
          participantPhone,
          responses: responses as any,
          eventId: event.id,
          ticketCategoryId,
        },
        include: {
          ticketCategory: true,
        },
      });
      
      return { event, registration };
    });
    
    // 10. Send confirmation email (async, don't block response)
    const { event, registration } = result;
    
    // Fire and forget email send (errors are logged internally)
    sendConfirmationEmail({
      to: participantEmail,
      participantName,
      eventName: event.name,
      eventDate: event.eventDate,
      eventTime: `${event.startTime} - ${event.endTime}`,
      venue: event.venue || event.mode,
      mode: event.mode,
      ticketCategory: registration.ticketCategory.name,
      registrationCode: registration.registrationCode,
      confirmationUrl: `${process.env.NEXT_PUBLIC_APP_URL}/event/${slug}/confirmation/${registration.registrationCode}`,
    }).catch((error) => {
      console.error('Failed to send confirmation email:', error);
    });
    
    // 11. Return success with confirmation URL
    return successResponse(
      {
        registrationId: registration.id,
        registrationCode: registration.registrationCode,
        confirmationUrl: `/event/${slug}/confirmation/${registration.registrationCode}`,
      },
      'Registration successful! Check your email for confirmation.'
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    
    // Handle specific transaction errors
    if (error.message === 'EVENT_NOT_FOUND') {
      return errorResponse('Event not found', 404);
    }
    if (error.message === 'EVENT_NOT_PUBLISHED') {
      return errorResponse('Event is not accepting registrations', 400);
    }
    if (error.message === 'ORGANIZATION_INACTIVE') {
      return errorResponse('This event is no longer available', 403);
    }
    if (error.message === 'REGISTRATION_NOT_STARTED') {
      return errorResponse('Registration has not started yet', 400);
    }
    if (error.message === 'REGISTRATION_ENDED') {
      return errorResponse('Registration period has ended', 400);
    }
    if (error.message === 'EVENT_FULL') {
      return errorResponse('Event is fully booked', 400);
    }
    if (error.message === 'INVALID_TICKET_CATEGORY') {
      return errorResponse('Invalid ticket category', 400);
    }
    if (error.message === 'TICKET_CATEGORY_FULL') {
      return errorResponse('Selected ticket category is sold out', 400);
    }
    if (error.message.startsWith('FIELD_VALIDATION_FAILED:')) {
      const fieldErrors = JSON.parse(error.message.split(':')[1]);
      return errorResponse('Form validation failed', 400, fieldErrors);
    }
    if (error.message === 'FAILED_TO_GENERATE_CODE') {
      return errorResponse('System error. Please try again.', 500);
    }
    
    return errorResponse('Registration failed. Please try again.', 500);
  }
});
