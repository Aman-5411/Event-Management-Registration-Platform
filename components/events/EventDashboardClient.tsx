'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Loader2, Calendar, Clock, Users, Edit2, Trash2, 
  ExternalLink, CheckCircle2, XCircle, AlertCircle, 
  Copy, Download, Search, Filter, X, TrendingUp, BarChart3, Eye
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EventWorkspaceNav from '@/components/events/EventWorkspaceNav';
import { FormField } from '@/lib/builder-types';

interface EventDashboardClientProps {
  eventId: string;
}

export default function EventDashboardClient({ eventId }: EventDashboardClientProps) {
  const router = useRouter();
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<any[]>([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicketCategory, setSelectedTicketCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [chartData, setChartData] = useState<any[]>([]);
  
  useEffect(() => {
    fetchEvent();
    fetchRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);
  
  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registrations, searchQuery, selectedTicketCategory, startDate, endDate]);
  
  useEffect(() => {
    if (registrations.length > 0) {
      generateChartData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registrations]);
  
  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}`);
      const data = await response.json();
      
      if (response.ok) {
        setEvent(data.data.event);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Failed to load event:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchRegistrations = async () => {
    setLoadingRegistrations(true);
    try {
      const response = await fetch(`/api/events/${eventId}/registrations`);
      const data = await response.json();
      
      if (response.ok) {
        setRegistrations(data.data.registrations);
      }
    } catch (error) {
      console.error('Failed to load registrations:', error);
    } finally {
      setLoadingRegistrations(false);
    }
  };
  
  const applyFilters = () => {
    let filtered = [...registrations];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(reg =>
        reg.participantName.toLowerCase().includes(query) ||
        reg.participantEmail.toLowerCase().includes(query) ||
        reg.participantPhone.includes(query) ||
        reg.registrationCode.toLowerCase().includes(query)
      );
    }
    
    if (selectedTicketCategory) {
      filtered = filtered.filter(reg => reg.ticketCategoryId === selectedTicketCategory);
    }
    
    if (startDate) {
      filtered = filtered.filter(reg => new Date(reg.createdAt) >= new Date(startDate));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter(reg => new Date(reg.createdAt) <= end);
    }
    
    setFilteredRegistrations(filtered);
  };
  
  const generateChartData = () => {
    const groupedByDate: Record<string, number> = {};
    
    registrations.forEach(reg => {
      const date = new Date(reg.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      
      groupedByDate[date] = (groupedByDate[date] || 0) + 1;
    });
    
    const data = Object.entries(groupedByDate)
      .map(([date, count]) => ({ date, count }))
      .slice(-14);
    
    setChartData(data);
  };
  
  const copyPublicLink = () => {
    if (!event) return;
    const link = `${window.location.origin}/event/${event.slug}`;
    navigator.clipboard.writeText(link);
    alert('Link copied to clipboard!');
  };
  
  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await fetch(`/api/events/${eventId}/export`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `registrations-${event.slug}-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Export failed');
      }
    } catch (error) {
      alert('Export failed');
    } finally {
      setExporting(false);
    }
  };
  
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTicketCategory('');
    setStartDate('');
    setEndDate('');
  };
  
  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }
    
    setDeleting(true);
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        alert('Event deleted successfully');
        router.push('/dashboard');
      } else {
        alert('Failed to delete event');
      }
    } catch (error) {
      alert('Error deleting event');
    } finally {
      setDeleting(false);
    }
  };
  
  const handleStatusChange = async (newStatus: string) => {
    if (!confirm(`Change event status to ${newStatus}?`)) return;
    
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setEvent(data.data.event);
        alert(`Event status updated to ${newStatus}`);
      } else {
        alert('Failed to update status');
      }
    } catch (error) {
      alert('Error updating status');
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-emerald" />
      </div>
    );
  }
  
  if (!event) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">Event Not Found</h2>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-forest-emerald hover:underline"
          >
            Go back to dashboard
          </button>
        </div>
      </div>
    );
  }
  
  const statusColors = {
    DRAFT: 'bg-gray-100 text-gray-700',
    PUBLISHED: 'bg-green-100 text-green-700',
    CLOSED: 'bg-blue-100 text-blue-700',
    CANCELLED: 'bg-red-100 text-red-700',
    TAKEN_DOWN: 'bg-orange-100 text-orange-700',
  };
  
  const statusIcons = {
    DRAFT: AlertCircle,
    PUBLISHED: CheckCircle2,
    CLOSED: XCircle,
    CANCELLED: XCircle,
    TAKEN_DOWN: AlertCircle,
  };
  
  const StatusIcon = statusIcons[event.status as keyof typeof statusIcons];
  
  return (
    <div className="min-h-screen bg-canvas">
      <EventWorkspaceNav eventId={eventId} eventName={event.name} currentPage="overview" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-heading font-bold text-gray-900">
                {event.name}
              </h1>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${statusColors[event.status as keyof typeof statusColors]}`}>
                <StatusIcon size={16} />
                {event.status}
              </span>
            </div>
            <p className="text-gray-600">{event.category}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {event.status === 'PUBLISHED' && (
              <>
                <button
                  onClick={copyPublicLink}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium text-sm"
                >
                  <Copy size={18} />
                  Copy Link
                </button>
                <a
                  href={`/event/${event.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium text-sm"
                >
                  <ExternalLink size={18} />
                  Open Public Page
                </a>
              </>
            )}
            <button
              onClick={() => router.push(`/dashboard/events/${eventId}/edit`)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium text-sm"
            >
              <Edit2 size={18} />
              Edit Event
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {deleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
              Delete
            </button>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Registrations</p>
              <Users size={20} className="text-forest-emerald" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {event._count?.registrations || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              of {event.maxCapacity} capacity
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Remaining Seats</p>
              <TrendingUp size={20} className="text-terracotta" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {event.maxCapacity - (event._count?.registrations || 0)}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {((((event.maxCapacity - (event._count?.registrations || 0)) / event.maxCapacity) * 100).toFixed(0))}% available
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Event Date</p>
              <Calendar size={20} className="text-forest-emerald" />
            </div>
            <p className="text-lg font-bold text-gray-900">
              {new Date(event.eventDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {new Date(event.eventDate).toLocaleDateString('en-US', {
                year: 'numeric',
              })}
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Registration Period</p>
              <Clock size={20} className="text-terracotta" />
            </div>
            <p className="text-sm font-medium text-gray-900">
              {new Date(event.regStartDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              to {new Date(event.regEndDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
        
        {/* Registrations Over Time Chart */}
        {chartData.length > 0 && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-heading font-bold text-gray-900">
                Registrations Over Time
              </h2>
              <BarChart3 size={20} className="text-forest-emerald" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F5132" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0F5132" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#6B7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    padding: '8px 12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#0F5132"
                  strokeWidth={2}
                  fill="url(#colorCount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Categories */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-4">
                Ticket Categories
              </h2>
              <div className="space-y-3">
                {event.ticketCategories?.map((category: any) => {
                  const percentage = (category.registeredCount / category.quantity) * 100;
                  return (
                    <div key={category.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">{category.name}</h3>
                          {category.description && (
                            <p className="text-sm text-gray-600">{category.description}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {category.registeredCount} / {category.quantity}
                          </p>
                          <p className="text-sm text-gray-600">{percentage.toFixed(0)}% full</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-forest-emerald h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Participant Management */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-heading font-bold text-gray-900">
                  Participants ({filteredRegistrations.length})
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
                  >
                    <Filter size={16} />
                    Filters
                  </button>
                  <button
                    onClick={handleExport}
                    disabled={exporting || registrations.length === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                  >
                    {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                    Export CSV
                  </button>
                </div>
              </div>
              
              {/* Search & Filters */}
              <div className="space-y-4 mb-6">
                <div className="relative">
                  <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, email, phone, or code..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                  />
                </div>
                
                {showFilters && (
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Ticket Category
                        </label>
                        <select
                          value={selectedTicketCategory}
                          onChange={(e) => setSelectedTicketCategory(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                        >
                          <option value="">All Categories</option>
                          {event.ticketCategories?.map((cat: any) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                        />
                      </div>
                    </div>
                    
                    <button
                      onClick={clearFilters}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:text-gray-900"
                    >
                      <X size={16} />
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>
              
              {/* Participants Table */}
              {loadingRegistrations ? (
                <div className="text-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-forest-emerald mx-auto" />
                </div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No participants found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Email
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Ticket
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Registered
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredRegistrations.map((reg) => (
                        <tr key={reg.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-gray-900">{reg.participantName}</p>
                              <p className="text-sm text-gray-500 font-mono">{reg.registrationCode}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {reg.participantEmail}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {reg.ticketCategory.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(reg.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => {
                                setSelectedRegistration(reg);
                                setShowDetailsModal(true);
                              }}
                              className="inline-flex items-center gap-1 text-sm text-forest-emerald hover:text-forest-emerald-hover font-medium"
                            >
                              <Eye size={16} />
                              View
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
          
          {/* Right Column - Quick Actions */}
          <div className="space-y-6">
            {/* Status Management */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Manage Status
              </h2>
              <div className="space-y-2">
                {event.status === 'DRAFT' && (
                  <button
                    onClick={() => handleStatusChange('PUBLISHED')}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition-colors"
                  >
                    Publish Event
                  </button>
                )}
                {event.status === 'PUBLISHED' && (
                  <>
                    <button
                      onClick={() => handleStatusChange('CLOSED')}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
                    >
                      Close Registrations
                    </button>
                    <button
                      onClick={() => handleStatusChange('DRAFT')}
                      className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm font-medium transition-colors"
                    >
                      Unpublish
                    </button>
                  </>
                )}
                {event.status === 'CLOSED' && (
                  <button
                    onClick={() => handleStatusChange('PUBLISHED')}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition-colors"
                  >
                    Reopen Registrations
                  </button>
                )}
                {!['CANCELLED', 'TAKEN_DOWN'].includes(event.status) && (
                  <button
                    onClick={() => handleStatusChange('CANCELLED')}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium transition-colors"
                  >
                    Cancel Event
                  </button>
                )}
                {event.status !== 'TAKEN_DOWN' && (
                  <button
                    onClick={() => handleStatusChange('TAKEN_DOWN')}
                    className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-medium transition-colors"
                  >
                    Take Down
                  </button>
                )}
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Quick Actions
              </h2>
              <div className="space-y-3">
                <button
                  onClick={() => router.push(`/dashboard/events/${eventId}/edit`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 border-2 border-forest-emerald text-forest-emerald rounded-lg hover:bg-forest-emerald-soft transition-colors font-medium"
                >
                  <Edit2 size={18} />
                  Edit Event Details
                </button>
                <button
                  onClick={() => router.push(`/dashboard/events/${eventId}/edit?tab=tickets`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 border-2 border-forest-emerald text-forest-emerald rounded-lg hover:bg-forest-emerald-soft transition-colors font-medium"
                >
                  <Edit2 size={18} />
                  Edit Ticket Categories
                </button>
                <button
                  onClick={() => router.push(`/dashboard/events/${eventId}/builder`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium"
                >
                  <Edit2 size={18} />
                  Edit Landing Page
                </button>
                <button
                  onClick={() => router.push(`/dashboard/events/${eventId}/form-builder`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-terracotta text-white rounded-lg hover:bg-terracotta-hover transition-colors font-medium"
                >
                  <Edit2 size={18} />
                  Edit Form
                </button>
              </div>
            </div>
            
            {/* Event Info */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Event Information
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Organizer</p>
                  <p className="font-medium text-gray-900">{event.organizerName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Contact</p>
                  <p className="font-medium text-gray-900">{event.contactEmail}</p>
                  <p className="font-medium text-gray-900">{event.contactPhone}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Details Modal */}
      {showDetailsModal && selectedRegistration && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-heading font-bold text-gray-900">
                Registration Details
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="p-4 bg-forest-emerald-soft rounded-lg border-2 border-forest-emerald text-center">
                <p className="text-sm text-gray-600 font-semibold mb-1">Registration Code</p>
                <p className="text-2xl font-mono font-bold text-forest-emerald">
                  {selectedRegistration.registrationCode}
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Participant Information</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium text-gray-900">{selectedRegistration.participantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium text-gray-900">{selectedRegistration.participantEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium text-gray-900">{selectedRegistration.participantPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ticket:</span>
                    <span className="font-medium text-gray-900">{selectedRegistration.ticketCategory.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Registered:</span>
                    <span className="font-medium text-gray-900">
                      {new Date(selectedRegistration.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Custom Form Responses */}
              {selectedRegistration.responses && Object.keys(selectedRegistration.responses).length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Additional Information</h4>
                  <div className="space-y-3">
                    {((event.formSchema as FormField[]) || [])
                      .filter(field => !['name', 'email', 'phone'].includes(field.id))
                      .map(field => {
                        const value = (selectedRegistration.responses as Record<string, any>)[field.id];
                        if (!value) return null;
                        
                        return (
                          <div key={field.id} className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-1">{field.label}</p>
                            <p className="font-medium text-gray-900">
                              {Array.isArray(value) ? value.join(', ') : String(value)}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
