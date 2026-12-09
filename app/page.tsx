export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-heading font-bold text-forest-emerald mb-4">
          EventCraft
        </h1>
        <p className="text-xl text-zinc-600 mb-8">
          Event Management & Registration Platform
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/signup"
            className="px-6 py-3 bg-terracotta hover:bg-terracotta-hover text-white rounded-lg font-medium transition"
          >
            Get Started
          </a>
          <a
            href="/login"
            className="px-6 py-3 bg-forest-emerald hover:bg-forest-emerald-hover text-white rounded-lg font-medium transition"
          >
            Sign In
          </a>
        </div>
      </div>
    </div>
  );
}
