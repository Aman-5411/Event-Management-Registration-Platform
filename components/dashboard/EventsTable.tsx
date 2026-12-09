'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { Calendar, Users, ExternalLink } from 'lucide-react';

interface Event {
  id: string;
  name: string;
  slug: string;
  status: string;
  eventDate: Date;
  maxCapacity: number;
  createdAt: Date;
  _count: {
    registrations: number;
  };
}

interface EventsTableProps {
  upcomingEvents: Event[];
  pastEvents: Event[];
}

const statusColors = {
  DRAFT: 'bg-gray-100 text-gray-700',
  PUBLISHED: 'bg-green-100 text-green-700',
  CLOSED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-orange-100 text-orange-700',
  TAKEN_DOWN: 'bg-purple-100 text-purple-700',
};

export default function EventsTable({ upcomingEvents, pastEvents }: EventsTableProps) {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  
  const events = activeTab === 'upcoming' ? upcomingEvents : pastEvents;
  
  if (upcomingEvents.length === 0 && pastEvents.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-heading font-semibold text-gray-900 mb-2">
          No events yet
        </h3>
        <p className="text-gray-600 mb-6">
          Get started by creating your first event
        </p>
        <Link
          href="/dashboard/events/new"
          className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium"
        >
          Create Event
        </Link>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-heading font-semibold text-gray-900">
            Events
          </h2>
          
          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                activeTab === 'upcoming'
                  ? 'bg-forest-emerald text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Upcoming ({upcomingEvents.length})
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                activeTab === 'past'
                  ? 'bg-forest-emerald text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Past ({pastEvents.length})
            </button>
          </div>
        </div>
      </div>
      
      {events.length === 0 ? (
        <div className="p-12 text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-600">
            No {activeTab} events found
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registrations
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {events.map((event) => {
                const capacity = event._count.registrations;
                const percentage = (capacity / event.maxCapacity) * 100;
                
                return (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="font-medium text-gray-900">
                            {event.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            /{event.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-medium rounded-full ${
                          statusColors[event.status as keyof typeof statusColors]
                        }`}
                      >
                        {event.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(event.eventDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Users size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {capacity} / {event.maxCapacity}
                        </span>
                        <span className="text-xs text-gray-500">
                          ({percentage.toFixed(0)}%)
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/events/${event.id}`}
                          className="text-forest-emerald hover:text-forest-emerald-hover font-medium"
                        >
                          Manage
                        </Link>
                        {event.status === 'PUBLISHED' && (
                          <Link
                            href={`/event/${event.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-terracotta hover:text-terracotta-hover font-medium"
                          >
                            View
                            <ExternalLink size={14} />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
