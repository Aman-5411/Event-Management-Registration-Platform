// Organization Dashboard
import { redirect } from 'next/navigation';
import { requireOrgAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { withDbRetry } from '@/lib/db-retry';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import KPICards from '@/components/dashboard/KPICards';
import EventsTable from '@/components/dashboard/EventsTable';
import RecentRegistrations from '@/components/dashboard/RecentRegistrations';

export default async function DashboardPage() {
  let user;
  
  try {
    user = await requireOrgAuth();
  } catch (error) {
    redirect('/login');
  }
  
  // Fetch organization data with retry for Neon cold-start
  const organization = await withDbRetry(() =>
    prisma.organization.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logoUrl: true,
        role: true,
      },
    })
  );
  
  if (!organization) {
    redirect('/login');
  }
  
  // Fetch KPI data
  const [
    totalEvents,
    activeEvents,
    totalRegistrations,
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  ] = await withDbRetry(() =>
    Promise.all([
    // Total events
    prisma.event.count({
      where: { organizationId: organization.id },
    }),
    
    // Active (published) events
    prisma.event.count({
      where: {
        organizationId: organization.id,
        status: 'PUBLISHED',
      },
    }),
    
    // Total registrations
    prisma.registration.count({
      where: {
        event: {
          organizationId: organization.id,
        },
      },
    }),
    
    // Upcoming events (published, event date in future)
    prisma.event.findMany({
      where: {
        organizationId: organization.id,
        eventDate: {
          gte: new Date(),
        },
      },
      orderBy: { eventDate: 'asc' },
      take: 10,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        eventDate: true,
        maxCapacity: true,
        createdAt: true,
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    }),
    
    // Past events (event date in past)
    prisma.event.findMany({
      where: {
        organizationId: organization.id,
        eventDate: {
          lt: new Date(),
        },
      },
      orderBy: { eventDate: 'desc' },
      take: 10,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        eventDate: true,
        maxCapacity: true,
        createdAt: true,
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    }),
    
    // Recent registrations
    prisma.registration.findMany({
      where: {
        event: {
          organizationId: organization.id,
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        event: {
          select: {
            name: true,
            slug: true,
          },
        },
        ticketCategory: {
          select: {
            name: true,
          },
        },
      },
    }),
  ])
  );
  
  // Calculate average registrations per event
  const avgRegistrationsPerEvent = totalEvents > 0
    ? Math.round(totalRegistrations / totalEvents)
    : 0;
  
  return (
    <div className="min-h-screen bg-canvas">
      <DashboardHeader organization={organization} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <KPICards
          totalEvents={totalEvents}
          activeEvents={activeEvents}
          totalRegistrations={totalRegistrations}
          avgRegistrations={avgRegistrationsPerEvent}
        />
        
        {/* Events Table with Tabs */}
        <div className="mt-8">
          <EventsTable 
            upcomingEvents={upcomingEvents} 
            pastEvents={pastEvents}
          />
        </div>
        
        {/* Recent Registrations */}
        <div className="mt-8">
          <RecentRegistrations registrations={recentRegistrations} />
        </div>
      </main>
    </div>
  );
}
