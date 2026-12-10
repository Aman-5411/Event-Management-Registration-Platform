'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import EventDashboardClient from '@/components/events/EventDashboardClient';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string | undefined;
  
  useEffect(() => {
    if (!id || id === 'undefined') {
      router.push('/dashboard');
    }
  }, [id, router]);
  
  if (!id || id === 'undefined') {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-emerald" />
      </div>
    );
  }
  
  return <EventDashboardClient eventId={id} />;
}
