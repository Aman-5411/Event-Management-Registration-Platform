import { Calendar, Users, TrendingUp, Award } from 'lucide-react';

interface KPICardsProps {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  avgRegistrations: number;
}

export default function KPICards({
  totalEvents,
  publishedEvents,
  totalRegistrations,
  avgRegistrations,
}: KPICardsProps) {
  const cards = [
    {
      title: 'Total Events',
      value: totalEvents,
      icon: Calendar,
      color: 'bg-blue-50 text-blue-600',
      bgColor: 'bg-blue-500',
    },
    {
      title: 'Published Events',
      value: publishedEvents,
      icon: Award,
      color: 'bg-forest-emerald-soft text-forest-emerald',
      bgColor: 'bg-forest-emerald',
    },
    {
      title: 'Total Registrations',
      value: totalRegistrations,
      icon: Users,
      color: 'bg-terracotta-soft text-terracotta',
      bgColor: 'bg-terracotta',
    },
    {
      title: 'Avg per Event',
      value: avgRegistrations,
      icon: TrendingUp,
      color: 'bg-purple-50 text-purple-600',
      bgColor: 'bg-purple-500',
    },
  ];
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {card.title}
                </p>
                <p className="text-3xl font-heading font-bold text-gray-900">
                  {card.value.toLocaleString()}
                </p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
