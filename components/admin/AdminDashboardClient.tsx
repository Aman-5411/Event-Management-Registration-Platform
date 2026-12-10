'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Building2, Calendar, Users, TrendingUp, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AdminDashboardClientProps {
  kpis: {
    totalOrganizations: number;
    activeOrganizations: number;
    totalEvents: number;
    totalRegistrations: number;
  };
  organizations: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    isActive: boolean;
    createdAt: Date;
    _count: { events: number };
  }>;
  events: Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    eventDate: Date;
    createdAt: Date;
    organization: {
      name: string;
      email: string;
    };
    _count: { registrations: number };
  }>;
}

export default function AdminDashboardClient({ kpis, organizations, events }: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'organizations' | 'events'>('organizations');
  const [loading, setLoading] = useState<string | null>(null);
  
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };
  
  const handleToggleOrganization = async (orgId: string, currentStatus: boolean) => {
    setLoading(orgId);
    try {
      const response = await fetch(`/api/admin/organizations/${orgId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      
      if (response.ok) {
        router.refresh();
      } else {
        alert('Failed to update organization');
      }
    } catch (error) {
      alert('Error updating organization');
    } finally {
      setLoading(null);
    }
  };
  
  const handleToggleEvent = async (eventId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'TAKEN_DOWN' ? 'PUBLISHED' : 'TAKEN_DOWN';
    setLoading(eventId);
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        router.refresh();
      } else {
        alert('Failed to update event');
      }
    } catch (error) {
      alert('Error updating event');
    } finally {
      setLoading(null);
    }
  };
  
  return (
    <div className="min-h-screen bg-canvas">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-forest-emerald flex items-center justify-center">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-bold text-gray-900">
                  Platform Admin
                </h1>
                <p className="text-sm text-gray-600">System Management Dashboard</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Organizations</p>
              <Building2 size={20} className="text-forest-emerald" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{kpis.totalOrganizations}</p>
            <p className="text-sm text-gray-600 mt-1">
              {kpis.activeOrganizations} active
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Active Organizations</p>
              <CheckCircle2 size={20} className="text-forest-emerald" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{kpis.activeOrganizations}</p>
            <p className="text-sm text-gray-600 mt-1">
              {kpis.totalOrganizations - kpis.activeOrganizations} inactive
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Events</p>
              <Calendar size={20} className="text-terracotta" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{kpis.totalEvents}</p>
            <p className="text-sm text-gray-600 mt-1">Across all orgs</p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Registrations</p>
              <Users size={20} className="text-terracotta" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{kpis.totalRegistrations}</p>
            <p className="text-sm text-gray-600 mt-1">Platform-wide</p>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('organizations')}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === 'organizations'
                    ? 'border-b-2 border-forest-emerald text-forest-emerald'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Organizations ({organizations.length})
              </button>
              <button
                onClick={() => setActiveTab('events')}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === 'events'
                    ? 'border-b-2 border-forest-emerald text-forest-emerald'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All Events ({events.length})
              </button>
            </div>
          </div>
          
          <div className="p-6">
            {activeTab === 'organizations' && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Organization
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Events
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {organizations.map((org) => (
                      <tr key={org.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-gray-900">{org.name}</p>
                            <p className="text-sm text-gray-500">{org.phone}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {org.email}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {org._count.events} events
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              org.isActive
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {org.isActive ? (
                              <>
                                <CheckCircle2 size={12} />
                                Active
                              </>
                            ) : (
                              <>
                                <AlertCircle size={12} />
                                Inactive
                              </>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggleOrganization(org.id, org.isActive)}
                            disabled={loading === org.id}
                            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                              org.isActive
                                ? 'bg-terracotta/10 text-terracotta hover:bg-terracotta/20'
                                : 'bg-forest-emerald/10 text-forest-emerald hover:bg-forest-emerald/20'
                            } disabled:opacity-50`}
                          >
                            {loading === org.id ? 'Loading...' : org.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {activeTab === 'events' && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Event
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Organizer
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Registrations
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {events.map((event) => (
                      <tr key={event.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-gray-900">{event.name}</p>
                            <p className="text-sm text-gray-500">/{event.slug}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{event.organization.name}</p>
                            <p className="text-xs text-gray-500">{event.organization.email}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {new Date(event.eventDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {event._count.registrations}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                              event.status === 'PUBLISHED'
                                ? 'bg-green-100 text-green-700'
                                : event.status === 'TAKEN_DOWN'
                                ? 'bg-red-100 text-red-700'
                                : event.status === 'DRAFT'
                                ? 'bg-gray-100 text-gray-700'
                                : event.status === 'CLOSED'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-orange-100 text-orange-700'
                            }`}
                          >
                            {event.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggleEvent(event.id, event.status)}
                            disabled={loading === event.id}
                            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                              event.status === 'TAKEN_DOWN'
                                ? 'bg-forest-emerald/10 text-forest-emerald hover:bg-forest-emerald/20'
                                : 'bg-terracotta/10 text-terracotta hover:bg-terracotta/20'
                            } disabled:opacity-50`}
                          >
                            {loading === event.id
                              ? 'Loading...'
                              : event.status === 'TAKEN_DOWN'
                              ? 'Restore'
                              : 'Take Down'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
