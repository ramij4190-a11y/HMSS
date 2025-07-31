import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { StatsCards } from "@/components/stats-cards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserCheck, Edit, Eye, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: doctors, isLoading: doctorsLoading, error: doctorsError } = useQuery({
    queryKey: ["/api/doctors"],
  });

  const { data: appointments, isLoading: appointmentsLoading, error: appointmentsError } = useQuery({
    queryKey: ["/api/appointments"],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const response = await fetch(`/api/appointments?date=${today}`, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (doctorsError && isUnauthorizedError(doctorsError)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [doctorsError, toast]);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      available: "bg-green-100 text-green-800",
      busy: "bg-yellow-100 text-yellow-800",
      unavailable: "bg-red-100 text-red-800",
    };
    return statusClasses[status as keyof typeof statusClasses] || "bg-gray-100 text-gray-800";
  };

  const getAppointmentStatusClass = (status: string) => {
    const statusClasses = {
      scheduled: "appointment-scheduled",
      confirmed: "appointment-confirmed",
      completed: "appointment-completed",
      cancelled: "appointment-cancelled",
    };
    return statusClasses[status as keyof typeof statusClasses] || "appointment-scheduled";
  };

  const getAppointmentStatusBadge = (status: string) => {
    const statusClasses = {
      scheduled: "bg-blue-100 text-blue-800",
      confirmed: "bg-green-100 text-green-800",
      completed: "bg-gray-100 text-gray-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return statusClasses[status as keyof typeof statusClasses] || "bg-blue-100 text-blue-800";
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Dashboard Overview"
        subtitle="Monitor and manage hospital operations"
        showAddButton={false}
      />
      
      <div className="p-6 overflow-y-auto h-full custom-scrollbar">
        <StatsCards />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Doctors Management */}
          <div className="lg:col-span-2">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-200">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-slate-800">
                    Doctors Management
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                    onClick={() => window.location.href = '/doctors'}
                  >
                    View All <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {doctorsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-slate-200 rounded-full animate-pulse"></div>
                          <div>
                            <div className="h-4 bg-slate-200 rounded animate-pulse mb-2 w-32"></div>
                            <div className="h-3 bg-slate-200 rounded animate-pulse w-24"></div>
                            <div className="h-3 bg-slate-200 rounded animate-pulse w-20 mt-1"></div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-slate-200 rounded animate-pulse"></div>
                          <div className="w-8 h-8 bg-slate-200 rounded animate-pulse"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : doctors && doctors.length > 0 ? (
                  <div className="space-y-4">
                    {doctors.slice(0, 3).map((doctor: any) => (
                      <div key={doctor.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                            <UserCheck className="text-white h-6 w-6" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-800">{doctor.name}</h4>
                            <p className="text-sm text-slate-600">{doctor.specialization}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge className={getStatusBadge(doctor.status)}>
                                {doctor.status}
                              </Badge>
                              <span className="text-xs text-slate-500">{doctor.experience} years exp.</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="p-2 text-slate-600 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="p-2 text-slate-600 hover:text-green-600 rounded-lg hover:bg-green-50"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    <div className="mt-6 text-center">
                      <Button 
                        className="bg-blue-600 text-white hover:bg-blue-700 font-medium"
                        onClick={() => window.location.href = '/doctors'}
                      >
                        Add New Doctor
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <UserCheck className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                    <p className="text-slate-600">No doctors found. Add your first doctor to get started.</p>
                    <Button 
                      className="mt-4 bg-blue-600 text-white hover:bg-blue-700"
                      onClick={() => window.location.href = '/doctors'}
                    >
                      Add Doctor
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Today's Appointments */}
          <div>
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-200">
                <CardTitle className="text-lg font-semibold text-slate-800">
                  Today's Appointments
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {appointmentsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="p-4 rounded-r-lg border-l-4 border-slate-200 bg-slate-50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="h-3 bg-slate-200 rounded animate-pulse w-16"></div>
                          <div className="h-5 bg-slate-200 rounded animate-pulse w-20"></div>
                        </div>
                        <div className="h-4 bg-slate-200 rounded animate-pulse mb-2 w-24"></div>
                        <div className="h-3 bg-slate-200 rounded animate-pulse w-32"></div>
                        <div className="h-3 bg-slate-200 rounded animate-pulse w-20 mt-1"></div>
                      </div>
                    ))}
                  </div>
                ) : appointments && appointments.length > 0 ? (
                  <div className="space-y-4">
                    {appointments.slice(0, 3).map((appointment: any) => (
                      <div key={appointment.id} className={`p-4 rounded-r-lg ${getAppointmentStatusClass(appointment.status)}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-blue-600">
                            {new Date(appointment.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <Badge className={getAppointmentStatusBadge(appointment.status)}>
                            {appointment.status}
                          </Badge>
                        </div>
                        <h4 className="font-semibold text-slate-800">{appointment.patient?.name}</h4>
                        <p className="text-sm text-slate-600">{appointment.doctor?.name}</p>
                        <p className="text-xs text-slate-500 mt-1">{appointment.type}</p>
                      </div>
                    ))}
                    
                    <div className="mt-6">
                      <Button 
                        variant="outline"
                        className="w-full border-slate-300 text-slate-700 hover:bg-slate-50"
                        onClick={() => window.location.href = '/appointments'}
                      >
                        View All Appointments
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-600">No appointments scheduled for today.</p>
                    <Button 
                      className="mt-4 bg-blue-600 text-white hover:bg-blue-700"
                      onClick={() => window.location.href = '/appointments'}
                    >
                      Schedule Appointment
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
