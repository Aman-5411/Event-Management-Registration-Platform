'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Palette, FileText, ArrowLeft } from 'lucide-react';

interface EventWorkspaceNavProps {
  eventId: string;
  eventName: string;
  currentPage: 'overview' | 'builder' | 'form-builder';
}

export default function EventWorkspaceNav({ eventId, eventName, currentPage }: EventWorkspaceNavProps) {
  const pathname = usePathname();
  
  const tabs = [
    {
      id: 'overview',
      label: 'Overview',
      href: `/dashboard/events/${eventId}`,
      icon: LayoutDashboard,
    },
    {
      id: 'builder',
      label: 'Landing Page',
      href: `/dashboard/events/${eventId}/builder`,
      icon: Palette,
    },
    {
      id: 'form-builder',
      label: 'Registration Form',
      href: `/dashboard/events/${eventId}/form-builder`,
      icon: FileText,
    },
  ];
  
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Event Name + Back Button */}
        <div className="py-4 flex items-center gap-4 border-b border-gray-100">
          <Link
            href="/dashboard"
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <div>
            <h2 className="text-xl font-heading font-bold text-gray-900">{eventName}</h2>
            <p className="text-sm text-gray-600">Event Workspace</p>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentPage === tab.id;
            
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`inline-flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${
                  isActive
                    ? 'border-forest-emerald text-forest-emerald'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
