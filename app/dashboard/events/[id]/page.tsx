'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  Loader2, Calendar, Clock, MapPin, Users, Edit2, Trash2, 
  ExternalLink, Eye, CheckCircle2, XCircle, AlertCircle 
} from 'lucide-react';
import EventWorkspaceNav from '@/components/events/EventWorkspaceNav';

export default function EventOverviewPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  
  useEffect(() => {
    fetchEvent();
  }, [eventId]);
  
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
        <div className="mb-8 flex items-start justify-between">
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
          
          <div className="flex items-center gap-3">
            {event.status === 'PUBLISHED' && (
              <a
                href={`/events/${event.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
              >
                <ExternalLink size={20} />
                View Public Page
              </a>
            )}
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {deleting ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
              Delete Event
            </button>
          </div>
        </div>
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Event Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Banner Image */}
            {event.bannerUrl && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <img
                  src={event.bannerUrl}
                  alt={event.name}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}
            
            {/* Description */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-4">
                Description
              </h2>
              <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
            </div>
            
            {/* Event Details */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-4">
                Event Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <Calendar size={20} className="text-forest-emerald mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Event Date</p>
                    <p className="font-medium text-gray-900">
                      {new Date(event.eventDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock size={20} className="text-forest-emerald mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Time</p>
                    <p className="font-medium text-gray-900">
                      {event.startTime} - {event.endTime}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <MapPin size={20} className="text-forest-emerald mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Mode</p>
                    <p className="font-medium text-gray-900">{event.mode}</p>
                  </div>
                </div>
                
                {event.venue && (
                  <div className="flex items-start gap-3">
                    <MapPin size={20} className="text-forest-emerald mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Venue</p>
                      <p className="font-medium text-gray-900">{event.venue}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-start gap-3">
                  <Users size={20} className="text-forest-emerald mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Capacity</p>
                    <p className="font-medium text-gray-900">
                      {event._count?.registrations || 0} / {event.maxCapacity}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Ticket Categories */}
            {event.ticketCategories && event.ticketCategories.length > 0 && (
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h2 className="text-xl font-heading font-bold text-gray-900 mb-4">
                  Ticket Categories
                </h2>
                <div className="space-y-3">
                  {event.ticketCategories.map((category: any) => (
                    <div
                      key={category.id}
                      className="p-4 border border-gray-200 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-900">{category.name}</h3>
                        {category.description && (
                          <p className="text-sm text-gray-600">{category.description}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Registrations</p>
                        <p className="font-semibold text-gray-900">
                          {category.registeredCount} / {category.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Right Column - Quick Actions & Status */}
          <div className="space-y-6">
            {/* Status Management */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Event Status
              </h2>
              <div className="space-y-2">
                {['DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED', 'TAKEN_DOWN'].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    disabled={event.status === status}
                    className={`w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      event.status === status
                        ? 'bg-forest-emerald text-white cursor-not-allowed'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Registration Period */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Registration Period
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Opens</p>
                  <p className="font-medium text-gray-900">
                    {new Date(event.regStartDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Closes</p>
                  <p className="font-medium text-gray-900">
                    {new Date(event.regEndDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Contact Information */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Organizer Contact
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Name</p>
                  <p className="font-medium text-gray-900">{event.organizerName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{event.contactEmail}</p>
                </div>
                <div>
                  <p className="text-gray-600">Phone</p>
                  <p className="font-medium text-gray-900">{event.contactPhone}</p>
                </div>
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Quick Actions
              </h2>
              <div className="space-y-3">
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
                  Edit Registration Form
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
