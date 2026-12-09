'use client';

import Link from 'next/link';
import { LogOut, Plus, User } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DashboardHeaderProps {
  organization: {
    id: string;
    name: string;
    email: string;
    logoUrl: string | null;
    role: string;
  };
}

export default function DashboardHeader({ organization }: DashboardHeaderProps) {
  const router = useRouter();
  
  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      
      if (response.ok) {
        router.push('/login');
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
  
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="flex items-center gap-3">
              {organization.logoUrl ? (
                <img
                  src={organization.logoUrl}
                  alt={organization.name}
                  className="h-10 w-10 rounded-lg object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-lg bg-forest-emerald flex items-center justify-center">
                  <span className="text-white font-heading font-bold text-lg">
                    {organization.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div>
                <h1 className="font-heading font-bold text-xl text-gray-900">
                  {organization.name}
                </h1>
                <p className="text-xs text-gray-500">{organization.email}</p>
              </div>
            </Link>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/events/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium text-sm"
            >
              <Plus size={18} />
              Create Event
            </Link>
            
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
