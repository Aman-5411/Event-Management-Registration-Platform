import Link from 'next/link';
import { formatDate, formatTime } from '@/lib/utils';
import { Users, Mail, Phone, Ticket } from 'lucide-react';

interface Registration {
  id: string;
  registrationCode: string;
  participantName: string;
  participantEmail: string;
  participantPhone: string;
  createdAt: Date;
  event: {
    name: string;
    slug: string;
  };
  ticketCategory: {
    name: string;
  };
}

interface RecentRegistrationsProps {
  registrations: Registration[];
}

export default function RecentRegistrations({
  registrations,
}: RecentRegistrationsProps) {
  if (registrations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-heading font-semibold text-gray-900 mb-2">
          No registrations yet
        </h3>
        <p className="text-gray-600">
          Registrations will appear here once people start signing up for your events
        </p>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-heading font-semibold text-gray-900">
          Recent Registrations
        </h2>
      </div>
      
      <div className="divide-y divide-gray-200">
        {registrations.map((registration) => (
          <div
            key={registration.id}
            className="px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-full bg-forest-emerald-soft flex items-center justify-center">
                    <span className="text-forest-emerald font-heading font-bold">
                      {registration.participantName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {registration.participantName}
                    </h3>
                    <p className="text-sm text-gray-500 font-mono">
                      {registration.registrationCode}
                    </p>
                  </div>
                </div>
                
                <div className="ml-13 space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail size={14} />
                    {registration.participantEmail}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone size={14} />
                    {registration.participantPhone}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Ticket size={14} />
                    {registration.ticketCategory.name}
                  </div>
                </div>
                
                <div className="ml-13 mt-2">
                  <Link
                    href={`/event/${registration.event.slug}`}
                    className="text-sm text-forest-emerald hover:text-forest-emerald-hover font-medium"
                  >
                    {registration.event.name}
                  </Link>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-sm text-gray-900">
                  {formatDate(registration.createdAt)}
                </p>
                <p className="text-xs text-gray-500">
                  {formatTime(registration.createdAt)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
