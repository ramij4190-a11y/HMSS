import jsPDF from 'jspdf';
import type { Patient, Doctor, AppointmentWithDetails } from '@shared/schema';

export const generatePatientReport = (
  patient: Patient,
  doctor: Doctor,
  appointments: AppointmentWithDetails[]
) => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.width;
  const margin = 20;
  let yPosition = margin;

  // Helper function to add text with word wrap
  const addText = (text: string, x: number, y: number, options?: any) => {
    pdf.text(text, x, y, options);
    return y + (options?.lineHeight || 7);
  };

  // Header
  pdf.setFontSize(20);
  pdf.setFont(undefined, 'bold');
  yPosition = addText('PATIENT MEDICAL REPORT', margin, yPosition);
  
  // Hospital info
  pdf.setFontSize(12);
  pdf.setFont(undefined, 'normal');
  yPosition = addText('MedPortal Hospital Management System', margin, yPosition + 10);
  yPosition = addText(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition + 5);
  
  // Line separator
  pdf.line(margin, yPosition + 5, pageWidth - margin, yPosition + 5);
  yPosition += 15;

  // Patient Information Section
  pdf.setFontSize(16);
  pdf.setFont(undefined, 'bold');
  yPosition = addText('PATIENT INFORMATION', margin, yPosition);
  
  pdf.setFontSize(12);
  pdf.setFont(undefined, 'normal');
  yPosition = addText(`Name: ${patient.name}`, margin, yPosition + 10);
  yPosition = addText(`Patient ID: ${patient.id}`, margin, yPosition + 5);
  yPosition = addText(`Date of Birth: ${new Date(patient.dateOfBirth).toLocaleDateString()}`, margin, yPosition + 5);
  yPosition = addText(`Gender: ${patient.gender}`, margin, yPosition + 5);
  yPosition = addText(`Phone: ${patient.phone}`, margin, yPosition + 5);
  
  if (patient.email) {
    yPosition = addText(`Email: ${patient.email}`, margin, yPosition + 5);
  }
  
  yPosition = addText(`Address: ${patient.address}`, margin, yPosition + 5);
  yPosition = addText(`Emergency Contact: ${patient.emergencyContact}`, margin, yPosition + 5);

  // Health Status Section
  yPosition += 10;
  pdf.setFontSize(16);
  pdf.setFont(undefined, 'bold');
  yPosition = addText('HEALTH STATUS', margin, yPosition);
  
  pdf.setFontSize(12);
  pdf.setFont(undefined, 'normal');
  
  // Health status with color coding
  const statusColor = patient.healthStatus === 'stable' ? 'green' : 
                     patient.healthStatus === 'monitoring' ? 'orange' : 'red';
  yPosition = addText(`Current Status: ${patient.healthStatus.toUpperCase()}`, margin, yPosition + 10);
  
  if (patient.medicalHistory) {
    yPosition = addText('Medical History:', margin, yPosition + 10);
    const historyLines = pdf.splitTextToSize(patient.medicalHistory, pageWidth - 2 * margin);
    pdf.text(historyLines, margin, yPosition + 5);
    yPosition += historyLines.length * 7;
  }
  
  if (patient.allergies) {
    yPosition = addText('Allergies:', margin, yPosition + 10);
    yPosition = addText(patient.allergies, margin, yPosition + 5);
  }
  
  if (patient.currentMedications) {
    yPosition = addText('Current Medications:', margin, yPosition + 10);
    const medicationLines = pdf.splitTextToSize(patient.currentMedications, pageWidth - 2 * margin);
    pdf.text(medicationLines, margin, yPosition + 5);
    yPosition += medicationLines.length * 7;
  }

  // Doctor Information Section
  yPosition += 10;
  pdf.setFontSize(16);
  pdf.setFont(undefined, 'bold');
  yPosition = addText('ATTENDING PHYSICIAN', margin, yPosition);
  
  pdf.setFontSize(12);
  pdf.setFont(undefined, 'normal');
  yPosition = addText(`Doctor: ${doctor.name}`, margin, yPosition + 10);
  yPosition = addText(`Specialization: ${doctor.specialization}`, margin, yPosition + 5);
  yPosition = addText(`Experience: ${doctor.experience} years`, margin, yPosition + 5);
  yPosition = addText(`License: ${doctor.licenseNumber}`, margin, yPosition + 5);
  yPosition = addText(`Contact: ${doctor.phone}`, margin, yPosition + 5);
  yPosition = addText(`Email: ${doctor.email}`, margin, yPosition + 5);

  // Recent Appointments Section
  if (appointments.length > 0) {
    yPosition += 10;
    pdf.setFontSize(16);
    pdf.setFont(undefined, 'bold');
    yPosition = addText('RECENT APPOINTMENTS', margin, yPosition);
    
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'normal');
    
    appointments.slice(0, 5).forEach((appointment, index) => {
      yPosition += 10;
      yPosition = addText(`${index + 1}. ${new Date(appointment.appointmentDate).toLocaleDateString()}`, margin, yPosition);
      yPosition = addText(`   Type: ${appointment.type}`, margin, yPosition + 5);
      yPosition = addText(`   Status: ${appointment.status}`, margin, yPosition + 5);
      
      if (appointment.diagnosis) {
        yPosition = addText(`   Diagnosis: ${appointment.diagnosis}`, margin, yPosition + 5);
      }
      
      if (appointment.notes) {
        const notesLines = pdf.splitTextToSize(`   Notes: ${appointment.notes}`, pageWidth - 2 * margin);
        pdf.text(notesLines, margin, yPosition + 5);
        yPosition += notesLines.length * 7;
      }
    });
  }

  // Footer
  yPosition = pdf.internal.pageSize.height - 30;
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  pdf.setFontSize(10);
  yPosition = addText('This report is generated electronically and contains confidential medical information.', margin, yPosition + 10);
  yPosition = addText('© 2024 MedPortal Hospital Management System', margin, yPosition + 5);

  // Save the PDF
  pdf.save(`patient-report-${patient.name.replace(/\s+/g, '-')}-${Date.now()}.pdf`);
};

export const generateAppointmentReport = (appointments: AppointmentWithDetails[]) => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.width;
  const margin = 20;
  let yPosition = margin;

  // Helper function to add text
  const addText = (text: string, x: number, y: number, options?: any) => {
    pdf.text(text, x, y, options);
    return y + (options?.lineHeight || 7);
  };

  // Header
  pdf.setFontSize(20);
  pdf.setFont(undefined, 'bold');
  yPosition = addText('APPOINTMENTS REPORT', margin, yPosition);
  
  pdf.setFontSize(12);
  pdf.setFont(undefined, 'normal');
  yPosition = addText('MedPortal Hospital Management System', margin, yPosition + 10);
  yPosition = addText(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition + 5);
  yPosition = addText(`Total Appointments: ${appointments.length}`, margin, yPosition + 5);
  
  // Line separator
  pdf.line(margin, yPosition + 5, pageWidth - margin, yPosition + 5);
  yPosition += 15;

  // Appointments List
  appointments.forEach((appointment, index) => {
    // Check if we need a new page
    if (yPosition > pdf.internal.pageSize.height - 50) {
      pdf.addPage();
      yPosition = margin;
    }

    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    yPosition = addText(`${index + 1}. Appointment Details`, margin, yPosition);
    
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'normal');
    yPosition = addText(`Date & Time: ${new Date(appointment.appointmentDate).toLocaleString()}`, margin, yPosition + 8);
    yPosition = addText(`Patient: ${appointment.patient.name}`, margin, yPosition + 5);
    yPosition = addText(`Doctor: ${appointment.doctor.name} (${appointment.doctor.specialization})`, margin, yPosition + 5);
    yPosition = addText(`Type: ${appointment.type}`, margin, yPosition + 5);
    yPosition = addText(`Status: ${appointment.status}`, margin, yPosition + 5);
    yPosition = addText(`Duration: ${appointment.duration} minutes`, margin, yPosition + 5);
    
    if (appointment.notes) {
      yPosition = addText(`Notes: ${appointment.notes}`, margin, yPosition + 5);
    }
    
    if (appointment.diagnosis) {
      yPosition = addText(`Diagnosis: ${appointment.diagnosis}`, margin, yPosition + 5);
    }
    
    yPosition += 10;
    pdf.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;
  });

  // Save the PDF
  pdf.save(`appointments-report-${Date.now()}.pdf`);
};

export const generateDoctorReport = (doctors: Doctor[]) => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.width;
  const margin = 20;
  let yPosition = margin;

  // Helper function to add text
  const addText = (text: string, x: number, y: number, options?: any) => {
    pdf.text(text, x, y, options);
    return y + (options?.lineHeight || 7);
  };

  // Header
  pdf.setFontSize(20);
  pdf.setFont(undefined, 'bold');
  yPosition = addText('DOCTORS REPORT', margin, yPosition);
  
  pdf.setFontSize(12);
  pdf.setFont(undefined, 'normal');
  yPosition = addText('MedPortal Hospital Management System', margin, yPosition + 10);
  yPosition = addText(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition + 5);
  yPosition = addText(`Total Doctors: ${doctors.length}`, margin, yPosition + 5);
  
  // Line separator
  pdf.line(margin, yPosition + 5, pageWidth - margin, yPosition + 5);
  yPosition += 15;

  // Doctors List
  doctors.forEach((doctor, index) => {
    // Check if we need a new page
    if (yPosition > pdf.internal.pageSize.height - 50) {
      pdf.addPage();
      yPosition = margin;
    }

    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    yPosition = addText(`${index + 1}. ${doctor.name}`, margin, yPosition);
    
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'normal');
    yPosition = addText(`Specialization: ${doctor.specialization}`, margin, yPosition + 8);
    yPosition = addText(`Experience: ${doctor.experience} years`, margin, yPosition + 5);
    yPosition = addText(`License: ${doctor.licenseNumber}`, margin, yPosition + 5);
    yPosition = addText(`Status: ${doctor.status}`, margin, yPosition + 5);
    yPosition = addText(`Contact: ${doctor.phone}`, margin, yPosition + 5);
    yPosition = addText(`Email: ${doctor.email}`, margin, yPosition + 5);
    yPosition = addText(`Address: ${doctor.address}`, margin, yPosition + 5);
    
    yPosition += 10;
    pdf.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;
  });

  // Save the PDF
  pdf.save(`doctors-report-${Date.now()}.pdf`);
};
