// Organization Dashboard
import { redirect } from 'next/navigation';
import { requireOrgAuth } from '@/lib/auth';
import { backendFetch } from '@/lib/backend-client';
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
  
  // Fetch dashboard data from Spring Boot backend
  const dashboardResponse = await backendFetch<{
    organization: any;
    kpis: {
      totalEvents: number;
      activeEvents: number;
      totalRegistrations: number;
      avgRegistrationsPerEvent: number;
    };
    upcomingEvents: any[];
    pastEvents: any[];
    recentRegistrations: any[];
  }>('/api/dashboard');
  
  if (!dashboardResponse.success || !dashboardResponse.data) {
    redirect('/login');
  }
  
  const {
    organization,
    kpis,
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  } = dashboardResponse.data;
  
  return (
    <div className="min-h-screen bg-canvas">
      <DashboardHeader organization={organization} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <KPICards
          totalEvents={kpis.totalEvents}
          activeEvents={kpis.activeEvents}
          totalRegistrations={kpis.totalRegistrations}
          avgRegistrations={kpis.avgRegistrationsPerEvent}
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
