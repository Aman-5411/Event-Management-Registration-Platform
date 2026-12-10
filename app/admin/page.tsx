// Admin Dashboard
import { redirect } from 'next/navigation';
import { requireAdminAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { withDbRetry } from '@/lib/db-retry';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export default async function AdminDashboardPage() {
  let user;
  
  try {
    user = await requireAdminAuth();
  } catch (error) {
    redirect('/admin/login');
  }
  
  // Fetch platform KPIs with retry for Neon cold-start
  const [
    totalOrganizations,
    activeOrganizations,
    totalEvents,
    totalRegistrations,
  ] = await withDbRetry(() =>
    Promise.all([
      prisma.organization.count({
        where: { role: 'ORG' },
      }),
      prisma.organization.count({
        where: { role: 'ORG', isActive: true },
      }),
      prisma.event.count(),
      prisma.registration.count(),
    ])
  );
  
  // Fetch all organizations with event counts
  const organizations = await withDbRetry(() =>
    prisma.organization.findMany({
      where: { role: 'ORG' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { events: true },
        },
      },
    })
  );
  
  // Fetch all events with organization info
  const events = await withDbRetry(() =>
    prisma.event.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        eventDate: true,
        createdAt: true,
        organization: {
          select: {
            name: true,
            email: true,
          },
        },
        _count: {
          select: { registrations: true },
        },
      },
    })
  );
  
  return (
    <AdminDashboardClient
      kpis={{
        totalOrganizations,
        activeOrganizations,
        totalEvents,
        totalRegistrations,
      }}
      organizations={organizations}
      events={events}
    />
  );
}
