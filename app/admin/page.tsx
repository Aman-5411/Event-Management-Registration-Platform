// Admin Dashboard
import { redirect } from 'next/navigation';
import { requireAdminAuth } from '@/lib/auth';
import { backendFetch } from '@/lib/backend-client';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export default async function AdminDashboardPage() {
  let user;
  
  try {
    user = await requireAdminAuth();
  } catch (error) {
    redirect('/admin/login');
  }
  
  // Fetch admin dashboard data from Spring Boot backend
  const adminResponse = await backendFetch<{
    kpis: {
      totalOrganizations: number;
      activeOrganizations: number;
      totalEvents: number;
      totalRegistrations: number;
    };
    organizations: any[];
    events: any[];
  }>('/api/admin/dashboard');
  
  if (!adminResponse.success || !adminResponse.data) {
    redirect('/admin/login');
  }
  
  const { kpis, organizations, events } = adminResponse.data;
  
  return (
    <AdminDashboardClient
      kpis={kpis}
      organizations={organizations}
      events={events}
    />
  );
}
