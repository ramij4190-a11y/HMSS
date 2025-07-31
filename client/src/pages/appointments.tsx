import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { AppointmentForm } from "@/components/appointment-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Edit, Trash2, Search, Plus, Clock, User, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import type { AppointmentWithDetails } from "@shared/schema";

export default function Appointments() {
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<AppointmentWithDetails | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: appointments, isLoading, error } = useQuery({
    queryKey: ["/api/appointments"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/appointments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Appointment deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete appointment",
        variant: "destructive",
      });
    },
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const handleAddNew = () => {
    setEditingAppointment(undefined);
    setShowForm(true);
  };

  const handleEdit = (appointment: AppointmentWithDetails) => {
    setEditingAppointment(appointment);
    setShowForm(true);
  };

  const handleDelete = (appointment: AppointmentWithDetails) => {
    if (window.confirm(`Are you sure you want to delete the appointment for ${appointment.patient?.name}?`)) {
      deleteMutation.mutate(appointment.id);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      scheduled: "bg-blue-100 text-blue-800",
      confirmed: "bg-green-100 text-green-800",
      completed: "bg-gray-100 text-gray-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return statusClasses[status as keyof typeof statusClasses] || "bg-blue-100 text-blue-800";
  };

  const getAppointmentTypeColor = (type: string) => {
    const typeClasses = {
      consultation: "text-blue-600",
      checkup: "text-green-600",
      "follow-up": "text-yellow-600",
      emergency: "text-red-600",
    };
    return typeClasses[type as keyof typeof typeClasses] || "text-slate-600";
  };

  const filteredAppointments = appointments?.filter((appointment: AppointmentWithDetails) => {
    const matchesSearch = 
      appointment.patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.doctor?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.status.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDate = !filterDate || 
      new Date(appointment.appointmentDate).toISOString().split('T')[0] === filterDate;

    return matchesSearch && matchesDate;
  }) || [];

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Appointment Management"
        subtitle="Schedule and manage patient appointments"
        onAddNew={handleAddNew}
      />
      
      <div className="p-6 overflow-y-auto h-full custom-scrollbar">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <CardTitle className="text-lg font-semibold text-slate-800">
                All Appointments
              </CardTitle>
              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <Input
                    placeholder="Search appointments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-64"
                  />
                </div>
                <Input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full sm:w-auto"
                />
                <Button
                  onClick={handleAddNew}
                  className="bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Appointment
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6">
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-4 p-4 border-b border-slate-200">
                      <div className="w-12 h-12 bg-slate-200 rounded-full animate-pulse"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-slate-200 rounded animate-pulse mb-2 w-48"></div>
                        <div className="h-3 bg-slate-200 rounded animate-pulse w-32"></div>
                      </div>
                      <div className="flex space-x-2">
                        <div className="w-8 h-8 bg-slate-200 rounded animate-pulse"></div>
                        <div className="w-8 h-8 bg-slate-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : filteredAppointments.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="font-medium text-slate-500">Date & Time</TableHead>
                      <TableHead className="font-medium text-slate-500">Patient</TableHead>
                      <TableHead className="font-medium text-slate-500">Doctor</TableHead>
                      <TableHead className="font-medium text-slate-500">Type</TableHead>
                      <TableHead className="font-medium text-slate-500">Status</TableHead>
                      <TableHead className="font-medium text-slate-500">Duration</TableHead>
                      <TableHead className="font-medium text-slate-500">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAppointments.map((appointment: AppointmentWithDetails) => (
                      <TableRow key={appointment.id} className="hover:bg-slate-50">
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-slate-400" />
                            <div>
                              <div className="font-medium text-slate-900">
                                {new Date(appointment.appointmentDate).toLocaleDateString()}
                              </div>
                              <div className="text-sm text-slate-500 flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {new Date(appointment.appointmentDate).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-slate-400" />
                            <div>
                              <div className="font-medium text-slate-900">
                                {appointment.patient?.name || "Unknown Patient"}
                              </div>
                              <div className="text-sm text-slate-500">
                                {appointment.patient?.phone}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <UserCheck className="h-4 w-4 text-slate-400" />
                            <div>
                              <div className="font-medium text-slate-900">
                                {appointment.doctor?.name || "Unknown Doctor"}
                              </div>
                              <div className="text-sm text-slate-500">
                                {appointment.doctor?.specialization}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={`font-medium capitalize ${getAppointmentTypeColor(appointment.type)}`}>
                            {appointment.type}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(appointment.status)}>
                            {appointment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-slate-600">
                            {appointment.duration} min
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(appointment)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(appointment)}
                              disabled={deleteMutation.isPending}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-16">
                <Calendar className="mx-auto h-16 w-16 text-slate-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No appointments found</h3>
                <p className="text-slate-600 mb-6">
                  {searchTerm || filterDate 
                    ? "No appointments match your search criteria." 
                    : "Get started by scheduling your first appointment."
                  }
                </p>
                {!searchTerm && !filterDate && (
                  <Button
                    onClick={handleAddNew}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Schedule First Appointment
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <AppointmentForm
          appointment={editingAppointment}
          onClose={() => setShowForm(false)}
          onSuccess={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
