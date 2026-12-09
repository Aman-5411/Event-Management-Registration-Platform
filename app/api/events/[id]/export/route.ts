// GET /api/events/[id]/export - Export registrations as CSV
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRequestAuth } from '@/lib/auth';
import { FormField } from '@/lib/builder-types';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRequestAuth(request);
    const params = await context.params;
    const eventId = params.id;
    
    // Check event exists and ownership
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { 
        id: true,
        slug: true,
        organizationId: true,
        formSchema: true,
      },
    });
    
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }
    
    if (event.organizationId !== user.userId && user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }
    
    // Fetch all registrations
    const registrations = await prisma.registration.findMany({
      where: { eventId },
      include: {
        ticketCategory: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (registrations.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No registrations found' },
        { status: 404 }
      );
    }
    
    // Parse form schema to get custom field names
    const formSchema = (event.formSchema as unknown as FormField[]) || [];
    const customFields = formSchema
      .filter((field) => !['name', 'email', 'phone'].includes(field.id))
      .sort((a, b) => a.order - b.order);
    
    // Build CSV headers
    const headers = [
      'Registration ID',
      'Registration Code',
      'Participant Name',
      'Participant Email',
      'Participant Phone',
      'Ticket Category',
      'Registered At',
      ...customFields.map((field) => field.label),
    ];
    
    // Helper function to escape CSV values
    const escapeCSV = (value: any): string => {
      if (value === null || value === undefined) return '';
      
      let str = String(value);
      
      // Handle arrays (checkboxes)
      if (Array.isArray(value)) {
        str = value.join('; ');
      }
      
      // Handle dates
      if (value instanceof Date) {
        str = value.toISOString();
      }
      
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (str.includes('"')) {
        str = str.replace(/"/g, '""');
      }
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        str = `"${str}"`;
      }
      
      return str;
    };
    
    // Build CSV rows
    const rows = registrations.map((reg) => {
      const row = [
        escapeCSV(reg.id),
        escapeCSV(reg.registrationCode),
        escapeCSV(reg.participantName),
        escapeCSV(reg.participantEmail),
        escapeCSV(reg.participantPhone),
        escapeCSV(reg.ticketCategory.name),
        escapeCSV(new Date(reg.createdAt).toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })),
      ];
      
      // Add custom field values
      customFields.forEach((field) => {
        const value = (reg.responses as any)[field.id];
        row.push(escapeCSV(value));
      });
      
      return row.join(',');
    });
    
    // Combine headers and rows
    const csv = [headers.join(','), ...rows].join('\n');
    
    // Add BOM for UTF-8 Excel compatibility
    const bom = '\uFEFF';
    const csvWithBOM = bom + csv;
    
    // Return as downloadable file
    return new NextResponse(csvWithBOM, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="registrations-${event.slug}-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { success: false, error: 'Export failed' },
      { status: 500 }
    );
  }
}
