import { Card, CardContent } from "@/components/ui/card";
import { UserCheck, Users, Calendar, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export function StatsCards() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="border-slate-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-slate-200 rounded animate-pulse mb-2"></div>
                  <div className="h-8 bg-slate-200 rounded animate-pulse"></div>
                </div>
                <div className="w-12 h-12 bg-slate-200 rounded-lg animate-pulse"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Doctors",
      value: stats?.totalDoctors || 0,
      change: "+3 this month",
      changeType: "positive",
      icon: UserCheck,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Patients",
      value: stats?.totalPatients || 0,
      change: "+127 this month",
      changeType: "positive",
      icon: Users,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments || 0,
      change: "12 pending confirmations",
      changeType: "neutral",
      icon: Calendar,
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },
    {
      title: "Revenue",
      value: `$${stats?.revenue?.toLocaleString() || 0}`,
      change: "+8.2% from last month",
      changeType: "positive",
      icon: TrendingUp,
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <Card key={index} className="border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">{card.title}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                <card.icon className={`${card.iconColor} text-xl h-6 w-6`} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className={`font-medium ${
                card.changeType === 'positive' ? 'text-green-600' :
                card.changeType === 'negative' ? 'text-red-600' : 'text-yellow-600'
              }`}>
                {card.change.split(' ')[0]}
              </span>
              <span className="text-slate-600 ml-1">{card.change.substring(card.change.indexOf(' '))}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
