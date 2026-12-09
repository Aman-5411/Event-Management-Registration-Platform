import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import Link from 'next/link';

export default async function HomePage() {
  // Check if user is logged in
  const user = await getCurrentUser();
  
  if (user) {
    // Redirect to dashboard if logged in
    redirect('/dashboard');
  }
  
  // Show landing page for non-logged in users
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas">
      <div className="text-center">
        <h1 className="text-5xl font-heading font-bold text-forest-emerald mb-4">
          EventCraft
        </h1>
        <p className="text-xl text-gray-700 mb-8 font-body">
          Create, manage, and promote events with ease
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="px-8 py-4 bg-terracotta hover:bg-terracotta-hover text-white rounded-lg font-medium transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 bg-forest-emerald hover:bg-forest-emerald-hover text-white rounded-lg font-medium transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
