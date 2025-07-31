import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, Calendar, Users, UserCheck, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { generatePatientReport, generateAppointmentReport, generateDoctorReport } from "@/lib/pdf";
import type { Patient, Doctor, AppointmentWithDetails } from "@shared/schema";

export default function Reports() {
  const [reportType, setReportType] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [selectedPatient, setSelectedPatient] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const { toast } = useToast();

  const { data: patients, error: patientsError } = useQuery({
    queryKey: ["/api/patients"],
  });

  const { data: doctors, error: doctorsError } = useQuery({
    queryKey: ["/api/doctors"],
  });

  const { data: appointments, error: appointmentsError } = useQuery({
    queryKey: ["/api/appointments"],
  });

  // Handle unauthorized errors
  useEffect(() => {
    const errors = [patientsError, doctorsError, appointmentsError].filter(Boolean);
    const unauthorizedError = errors.find(error => isUnauthorizedError(error));
    
    if (unauthorizedError) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [patientsError, doctorsError, appointmentsError, toast]);

  const handleGenerateReport = () => {
    if (!reportType) {
      toast({
        title: "Error",
        description: "Please select a report type",
        variant: "destructive",
      });
      return;
    }

    try {
      switch (reportType) {
        case "patient-specific":
          if (!selectedPatient) {
            toast({
              title: "Error",
              description: "Please select a patient",
              variant: "destructive",
            });
            return;
          }
          
          const patient = patients?.find((p: Patient) => p.id === selectedPatient);
          const primaryDoctor = doctors?.[0] as Doctor; // Simplified - could be enhanced
          const patientAppointments = appointments?.filter((apt: any) => apt.patientId === selectedPatient) || [];
          
          if (patient && primaryDoctor) {
            generatePatientReport(patient, primaryDoctor, patientAppointments);
          }
          break;

        case "appointments":
          let filteredAppointments = appointments || [];
          
          if (dateRange.start && dateRange.end) {
            filteredAppointments = filteredAppointments.filter((apt: any) => {
              const aptDate = new Date(apt.appointmentDate).toISOString().split('T')[0];
              return aptDate >= dateRange.start && aptDate <= dateRange.end;
            });
          }
          
          if (selectedDoctor) {
            filteredAppointments = filteredAppointments.filter((apt: any) => apt.doctorId === selectedDoctor);
          }
          
          generateAppointmentReport(filteredAppointments);
          break;

        case "doctors":
          let doctorList = doctors || [];
          
          if (selectedDoctor) {
            doctorList = doctorList.filter((doc: Doctor) => doc.id === selectedDoctor);
          }
          
          generateDoctorReport(doctorList);
          break;

        default:
          toast({
            title: "Error",
            description: "Invalid report type selected",
            variant: "destructive",
          });
          return;
      }

      toast({
        title: "Success",
        description: "Report generated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive",
      });
    }
  };

  const reportTypes = [
    { value: "patient-specific", label: "Patient Report", description: "Detailed patient information with health status" },
    { value: "appointments", label: "Appointments Report", description: "Appointment schedules and details" },
    { value: "doctors", label: "Doctors Report", description: "Doctor profiles and information" },
  ];

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Reports & Analytics"
        subtitle="Generate comprehensive PDF reports for patients, doctors, and appointments"
        showAddButton={false}
      />
      
      <div className="p-6 overflow-y-auto h-full custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Report Generator */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-200">
              <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Generate Report
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Report Type Selection */}
              <div className="space-y-4">
                <h4 className="text-md font-medium text-slate-800">Select Report Type</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {reportTypes.map((type) => (
                    <Card 
                      key={type.value} 
                      className={`cursor-pointer transition-all ${
                        reportType === type.value 
                          ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50' 
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      onClick={() => setReportType(type.value)}
                    >
                      <CardContent className="p-4">
                        <h5 className="font-medium text-slate-800 mb-2">{type.label}</h5>
                        <p className="text-sm text-slate-600">{type.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Conditional Filters */}
              {reportType && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <h4 className="text-md font-medium text-slate-800 flex items-center">
                    <Filter className="mr-2 h-4 w-4" />
                    Report Filters
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Patient Selection */}
                    {reportType === "patient-specific" && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Select Patient</label>
                        <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a patient" />
                          </SelectTrigger>
                          <SelectContent>
                            {patients?.map((patient: Patient) => (
                              <SelectItem key={patient.id} value={patient.id}>
                                {patient.name} - {patient.phone}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Doctor Selection */}
                    {(reportType === "appointments" || reportType === "doctors") && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">
                          {reportType === "doctors" ? "Select Doctor (Optional)" : "Filter by Doctor (Optional)"}
                        </label>
                        <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a doctor" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">All Doctors</SelectItem>
                            {doctors?.map((doctor: Doctor) => (
                              <SelectItem key={doctor.id} value={doctor.id}>
                                {doctor.name} - {doctor.specialization}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Date Range */}
                    {reportType === "appointments" && (
                      <>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-700">Start Date (Optional)</label>
                          <Input
                            type="date"
                            value={dateRange.start}
                            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-700">End Date (Optional)</label>
                          <Input
                            type="date"
                            value={dateRange.end}
                            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Generate Button */}
              <div className="pt-4 border-t border-slate-200">
                <Button
                  onClick={handleGenerateReport}
                  disabled={!reportType}
                  className="bg-blue-600 text-white hover:bg-blue-700 w-full md:w-auto"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Generate PDF Report
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Total Patients</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">
                      {patients?.length || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="text-blue-600 h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Total Doctors</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">
                      {doctors?.length || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <UserCheck className="text-green-600 h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Total Appointments</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">
                      {appointments?.length || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Calendar className="text-yellow-600 h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Report Information */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-200">
              <CardTitle className="text-lg font-semibold text-slate-800">
                Report Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <h5 className="font-medium text-slate-800 mb-2">Patient Reports Include:</h5>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Complete patient information and contact details</li>
                    <li>• Current health status and medical history</li>
                    <li>• Attending physician information</li>
                    <li>• Recent appointment history and diagnoses</li>
                    <li>• Allergies and current medications</li>
                  </ul>
                </div>
                
                <div>
                  <h5 className="font-medium text-slate-800 mb-2">Appointment Reports Include:</h5>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Detailed appointment schedules and timing</li>
                    <li>• Patient and doctor information for each appointment</li>
                    <li>• Appointment types and status tracking</li>
                    <li>• Notes and diagnoses when available</li>
                  </ul>
                </div>
                
                <div>
                  <h5 className="font-medium text-slate-800 mb-2">Doctor Reports Include:</h5>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Complete doctor profiles and specializations</li>
                    <li>• Experience and license information</li>
                    <li>• Current availability status</li>
                    <li>• Contact information and credentials</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
