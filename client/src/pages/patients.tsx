import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { PatientForm } from "@/components/patient-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Edit, Trash2, Search, Plus, FileText, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { generatePatientReport } from "@/lib/pdf";
import type { Patient, Doctor } from "@shared/schema";

export default function Patients() {
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients, isLoading, error } = useQuery({
    queryKey: ["/api/patients"],
  });

  const { data: doctors } = useQuery({
    queryKey: ["/api/doctors"],
  });

  const { data: appointments } = useQuery({
    queryKey: ["/api/appointments"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/patients/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Patient deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete patient",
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
    setEditingPatient(undefined);
    setShowForm(true);
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleDelete = (patient: Patient) => {
    if (window.confirm(`Are you sure you want to delete ${patient.name}?`)) {
      deleteMutation.mutate(patient.id);
    }
  };

  const handleGenerateReport = (patient: Patient) => {
    if (!doctors || !appointments) {
      toast({
        title: "Error",
        description: "Unable to generate report. Data is still loading.",
        variant: "destructive",
      });
      return;
    }

    // Find the primary doctor for this patient (simplified - could be enhanced)
    const primaryDoctor = doctors[0] as Doctor;
    if (!primaryDoctor) {
      toast({
        title: "Error",
        description: "No doctors found. Cannot generate report.",
        variant: "destructive",
      });
      return;
    }

    // Filter appointments for this patient
    const patientAppointments = appointments.filter((apt: any) => apt.patientId === patient.id);

    generatePatientReport(patient, primaryDoctor, patientAppointments);
    
    toast({
      title: "Success",
      description: "Patient report generated successfully",
    });
  };

  const getHealthStatusBadge = (status: string) => {
    const statusClasses = {
      stable: "bg-green-100 text-green-800",
      monitoring: "bg-yellow-100 text-yellow-800",
      critical: "bg-red-100 text-red-800",
    };
    return statusClasses[status as keyof typeof statusClasses] || "bg-gray-100 text-gray-800";
  };

  const filteredPatients = patients?.filter((patient: Patient) =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (patient.email && patient.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    patient.healthStatus.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Patient Management"
        subtitle="Manage patient records, health status, and medical information"
        onAddNew={handleAddNew}
      />
      
      <div className="p-6 overflow-y-auto h-full custom-scrollbar">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-slate-800">
                All Patients
              </CardTitle>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <Input
                    placeholder="Search patients..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Button
                  onClick={handleAddNew}
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Patient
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
                        <div className="w-8 h-8 bg-slate-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : filteredPatients.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="font-medium text-slate-500">Patient</TableHead>
                      <TableHead className="font-medium text-slate-500">Health Status</TableHead>
                      <TableHead className="font-medium text-slate-500">Contact</TableHead>
                      <TableHead className="font-medium text-slate-500">Age</TableHead>
                      <TableHead className="font-medium text-slate-500">Last Visit</TableHead>
                      <TableHead className="font-medium text-slate-500">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPatients.map((patient: Patient) => (
                      <TableRow key={patient.id} className="hover:bg-slate-50">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                              <Users className="text-white h-5 w-5" />
                            </div>
                            <div>
                              <div className="font-medium text-slate-900">{patient.name}</div>
                              <div className="text-sm text-slate-500">ID: {patient.id.slice(0, 8)}...</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getHealthStatusBadge(patient.healthStatus)}>
                            {patient.healthStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="text-slate-900">{patient.phone}</div>
                            {patient.email && (
                              <div className="text-slate-500">{patient.email}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-slate-900">
                            {Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-slate-500">
                            {new Date(patient.updatedAt || patient.createdAt!).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(patient)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleGenerateReport(patient)}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(patient)}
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
                <Users className="mx-auto h-16 w-16 text-slate-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No patients found</h3>
                <p className="text-slate-600 mb-6">
                  {searchTerm ? "No patients match your search criteria." : "Get started by adding your first patient."}
                </p>
                {!searchTerm && (
                  <Button
                    onClick={handleAddNew}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Patient
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <PatientForm
          patient={editingPatient}
          onClose={() => setShowForm(false)}
          onSuccess={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
