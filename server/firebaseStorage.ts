import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import {
  type User,
  type UpsertUser,
  type Doctor,
  type InsertDoctor,
  type Patient,
  type InsertPatient,
  type Appointment,
  type InsertAppointment,
  type AppointmentWithDetails,
} from "@shared/schema";
import { IStorage } from "./storage";

// Initialize Firebase Admin
if (!getApps().length) {
  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (!serviceAccountKey) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set');
    }
    
    // Try to parse the service account key
    let serviceAccount;
    try {
      serviceAccount = JSON.parse(serviceAccountKey);
    } catch (parseError) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY as JSON:', parseError);
      console.error('Key starts with:', serviceAccountKey.substring(0, 50) + '...');
      throw new Error('Service account key must be valid JSON');
    }
    
    initializeApp({
      credential: cert(serviceAccount),
      projectId: "attendease-7b78c"
    });
    console.log('Firebase initialized successfully');
  } catch (error) {
    console.error('Firebase initialization failed:', error);
    throw error;
  }
}

const db = getFirestore();

export class FirebaseStorage implements IStorage {
  // Helper method to convert Firestore timestamp to Date
  private timestampToDate(timestamp: any): Date {
    if (timestamp && timestamp.toDate) {
      return timestamp.toDate();
    }
    if (timestamp && timestamp.seconds) {
      return new Date(timestamp.seconds * 1000);
    }
    return new Date(timestamp);
  }

  // Helper method to convert Date to Firestore timestamp
  private dateToTimestamp(date: Date | string): Timestamp {
    if (typeof date === 'string') {
      return Timestamp.fromDate(new Date(date));
    }
    return Timestamp.fromDate(date);
  }

  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    try {
      const doc = await db.collection('users').doc(id).get();
      if (!doc.exists) return undefined;
      
      const data = doc.data()!;
      return {
        id: doc.id,
        email: data.email || null,
        firstName: data.firstName || data.first_name || null,
        lastName: data.lastName || data.last_name || null,
        profileImageUrl: data.profileImageUrl || data.profile_image_url || null,
        createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
      };
    } catch (error) {
      console.error('Error getting user:', error);
      return undefined;
    }
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    try {
      const userRef = db.collection('users').doc(userData.id!);
      const now = new Date();
      
      const userDoc = {
        email: userData.email || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        updatedAt: now,
        createdAt: now, // Will be overwritten if document exists
      };

      await userRef.set(userDoc, { merge: true });
      
      const doc = await userRef.get();
      const data = doc.data()!;
      
      return {
        id: doc.id,
        email: data.email || null,
        firstName: data.firstName || null,
        lastName: data.lastName || null,
        profileImageUrl: data.profileImageUrl || null,
        createdAt: this.timestampToDate(data.createdAt),
        updatedAt: this.timestampToDate(data.updatedAt),
      };
    } catch (error) {
      console.error('Error upserting user:', error);
      throw error;
    }
  }

  // Doctor operations
  async getDoctors(): Promise<Doctor[]> {
    try {
      console.log('Firebase: Fetching doctors from Firestore...');
      const snapshot = await db.collection('doctors').get();
      console.log(`Firebase: Found ${snapshot.size} doctor documents`);
      
      if (snapshot.empty) {
        console.log('Firebase: No doctors found in collection');
        return [];
      }
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        console.log(`Firebase: Processing doctor document ${doc.id}:`, JSON.stringify(data, null, 2));
        return {
          id: doc.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          specialization: data.specialization,
          experience: data.experience || 0,
          licenseNumber: data.licenseNumber || data.license_number || '',
          address: data.address,
          status: data.status || 'available',
          createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
          updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
        };
      });
    } catch (error) {
      console.error('Error getting doctors:', error);
      return [];
    }
  }

  async getDoctor(id: string): Promise<Doctor | undefined> {
    try {
      const doc = await db.collection('doctors').doc(id).get();
      if (!doc.exists) return undefined;
      
      const data = doc.data()!;
      return {
        id: doc.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        specialization: data.specialization,
        experience: data.experience || 0,
        licenseNumber: data.licenseNumber || data.license_number || '',
        address: data.address,
        status: data.status || 'available',
        createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
      };
    } catch (error) {
      console.error('Error getting doctor:', error);
      return undefined;
    }
  }

  async createDoctor(doctor: InsertDoctor): Promise<Doctor> {
    try {
      const now = new Date();
      const docRef = db.collection('doctors').doc();
      
      const doctorData = {
        ...doctor,
        createdAt: now,
        updatedAt: now,
      };
      
      await docRef.set(doctorData);
      
      return {
        id: docRef.id,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        specialization: doctor.specialization,
        experience: doctor.experience,
        licenseNumber: doctor.licenseNumber,
        address: doctor.address,
        status: doctor.status || 'available',
        createdAt: now,
        updatedAt: now,
      };
    } catch (error) {
      console.error('Error creating doctor:', error);
      throw error;
    }
  }

  async updateDoctor(id: string, doctor: Partial<InsertDoctor>): Promise<Doctor> {
    try {
      const docRef = db.collection('doctors').doc(id);
      await docRef.update({
        ...doctor,
        updatedAt: new Date(),
      });
      
      const doc = await docRef.get();
      const data = doc.data()!;
      
      return {
        id: doc.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        specialization: data.specialization,
        experience: data.experience || 0,
        licenseNumber: data.licenseNumber || data.license_number || '',
        address: data.address,
        status: data.status || 'available',
        createdAt: this.timestampToDate(data.createdAt),
        updatedAt: this.timestampToDate(data.updatedAt),
      };
    } catch (error) {
      console.error('Error updating doctor:', error);
      throw error;
    }
  }

  async deleteDoctor(id: string): Promise<void> {
    try {
      await db.collection('doctors').doc(id).delete();
    } catch (error) {
      console.error('Error deleting doctor:', error);
      throw error;
    }
  }

  // Patient operations
  async getPatients(): Promise<Patient[]> {
    try {
      console.log('Firebase: Fetching patients from Firestore...');
      const snapshot = await db.collection('patients').get();
      console.log(`Firebase: Found ${snapshot.size} patient documents`);
      
      if (snapshot.empty) {
        console.log('Firebase: No patients found in collection');
        return [];
      }
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        console.log(`Firebase: Processing patient document ${doc.id}:`, JSON.stringify(data, null, 2));
        
        // Map your existing Firebase fields to the app's expected fields
        return {
          id: doc.id,
          name: data.name || data.patientName || '',
          email: data.email || null,
          phone: data.phone || data.phoneNumber || '',
          dateOfBirth: data.dateOfBirth ? this.timestampToDate(data.dateOfBirth) : 
                      data.dob ? new Date(parseInt(data.dob)) : new Date(),
          gender: data.gender || data.sex || 'not specified',
          address: data.address || data.patientAddress || '',
          emergencyContact: data.emergencyContact || data.emergency_contact || data.emergencyContactNumber || '',
          healthStatus: data.healthStatus || data.health_status || 'stable',
          medicalHistory: data.medicalHistory || data.medical_history || data.medicalRecord || null,
          allergies: data.allergies || data.allergyInfo || null,
          currentMedications: data.currentMedications || data.current_medications || data.medications || null,
          createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
          updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
        };
      });
    } catch (error) {
      console.error('Error getting patients:', error);
      return [];
    }
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    try {
      const doc = await db.collection('patients').doc(id).get();
      if (!doc.exists) return undefined;
      
      const data = doc.data()!;
      return {
        id: doc.id,
        name: data.name,
        email: data.email || null,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth ? this.timestampToDate(data.dateOfBirth) : new Date(),
        gender: data.gender,
        address: data.address,
        emergencyContact: data.emergencyContact || data.emergency_contact || '',
        healthStatus: data.healthStatus || data.health_status || 'stable',
        medicalHistory: data.medicalHistory || data.medical_history || null,
        allergies: data.allergies || null,
        currentMedications: data.currentMedications || data.current_medications || null,
        createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
      };
    } catch (error) {
      console.error('Error getting patient:', error);
      return undefined;
    }
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    try {
      const now = new Date();
      const docRef = db.collection('patients').doc();
      
      const patientData = {
        ...patient,
        dateOfBirth: this.dateToTimestamp(patient.dateOfBirth),
        createdAt: now,
        updatedAt: now,
      };
      
      await docRef.set(patientData);
      
      return {
        id: docRef.id,
        name: patient.name,
        email: patient.email || null,
        phone: patient.phone,
        dateOfBirth: patient.dateOfBirth,
        gender: patient.gender,
        address: patient.address,
        emergencyContact: patient.emergencyContact,
        healthStatus: patient.healthStatus || 'stable',
        medicalHistory: patient.medicalHistory || null,
        allergies: patient.allergies || null,
        currentMedications: patient.currentMedications || null,
        createdAt: now,
        updatedAt: now,
      };
    } catch (error) {
      console.error('Error creating patient:', error);
      throw error;
    }
  }

  async updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient> {
    try {
      const docRef = db.collection('patients').doc(id);
      const updateData: any = {
        ...patient,
        updatedAt: new Date(),
      };
      
      if (patient.dateOfBirth) {
        updateData.dateOfBirth = this.dateToTimestamp(patient.dateOfBirth);
      }
      
      await docRef.update(updateData);
      
      const doc = await docRef.get();
      const data = doc.data()!;
      
      return {
        id: doc.id,
        name: data.name,
        email: data.email || null,
        phone: data.phone,
        dateOfBirth: this.timestampToDate(data.dateOfBirth),
        gender: data.gender,
        address: data.address,
        emergencyContact: data.emergencyContact || data.emergency_contact || '',
        healthStatus: data.healthStatus || data.health_status || 'stable',
        medicalHistory: data.medicalHistory || data.medical_history || null,
        allergies: data.allergies || null,
        currentMedications: data.currentMedications || data.current_medications || null,
        createdAt: this.timestampToDate(data.createdAt),
        updatedAt: this.timestampToDate(data.updatedAt),
      };
    } catch (error) {
      console.error('Error updating patient:', error);
      throw error;
    }
  }

  async deletePatient(id: string): Promise<void> {
    try {
      await db.collection('patients').doc(id).delete();
    } catch (error) {
      console.error('Error deleting patient:', error);
      throw error;
    }
  }

  // Appointment operations
  async getAppointments(): Promise<AppointmentWithDetails[]> {
    try {
      console.log('Firebase: Fetching appointments from Firestore...');
      const snapshot = await db.collection('appointments').get();
      console.log(`Firebase: Found ${snapshot.size} appointment documents`);
      
      if (snapshot.empty) {
        console.log('Firebase: No appointments found in collection');
        return [];
      }
      
      const appointments = [];
      
      for (const doc of snapshot.docs) {
        const data = doc.data();
        console.log(`Firebase: Processing appointment document ${doc.id}:`, JSON.stringify(data, null, 2));
        
        // Fetch patient and doctor details
        const [patientDoc, doctorDoc] = await Promise.all([
          db.collection('patients').doc(data.patientId).get(),
          db.collection('doctors').doc(data.doctorId).get(),
        ]);
        
        appointments.push({
          id: doc.id,
          patientId: data.patientId,
          doctorId: data.doctorId,
          appointmentDate: this.timestampToDate(data.appointmentDate),
          duration: data.duration || 30,
          type: data.type,
          status: data.status || 'scheduled',
          notes: data.notes || null,
          diagnosis: data.diagnosis || null,
          prescription: data.prescription || null,
          createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
          updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
          patient: patientDoc.exists ? { name: patientDoc.data()!.name, phone: patientDoc.data()!.phone } : { name: 'Unknown', phone: '' },
          doctor: doctorDoc.exists ? { name: doctorDoc.data()!.name, specialization: doctorDoc.data()!.specialization } : { name: 'Unknown', specialization: '' },
        });
      }
      
      return appointments;
    } catch (error) {
      console.error('Error getting appointments:', error);
      return [];
    }
  }

  async getAppointment(id: string): Promise<AppointmentWithDetails | undefined> {
    try {
      const doc = await db.collection('appointments').doc(id).get();
      if (!doc.exists) return undefined;
      
      const data = doc.data()!;
      
      // Fetch patient and doctor details
      const [patientDoc, doctorDoc] = await Promise.all([
        db.collection('patients').doc(data.patientId).get(),
        db.collection('doctors').doc(data.doctorId).get(),
      ]);
      
      return {
        id: doc.id,
        patientId: data.patientId,
        doctorId: data.doctorId,
        appointmentDate: this.timestampToDate(data.appointmentDate),
        duration: data.duration || 30,
        type: data.type,
        status: data.status || 'scheduled',
        notes: data.notes || null,
        diagnosis: data.diagnosis || null,
        prescription: data.prescription || null,
        createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
        patient: patientDoc.exists ? { name: patientDoc.data()!.name, phone: patientDoc.data()!.phone } : { name: 'Unknown', phone: '' },
        doctor: doctorDoc.exists ? { name: doctorDoc.data()!.name, specialization: doctorDoc.data()!.specialization } : { name: 'Unknown', specialization: '' },
      };
    } catch (error) {
      console.error('Error getting appointment:', error);
      return undefined;
    }
  }

  async getAppointmentsByDate(date: Date): Promise<AppointmentWithDetails[]> {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      const snapshot = await db.collection('appointments')
        .where('appointmentDate', '>=', Timestamp.fromDate(startOfDay))
        .where('appointmentDate', '<=', Timestamp.fromDate(endOfDay))
        .orderBy('appointmentDate', 'asc')
        .get();
      
      const appointments = [];
      
      for (const doc of snapshot.docs) {
        const data = doc.data();
        
        // Fetch patient and doctor details
        const [patientDoc, doctorDoc] = await Promise.all([
          db.collection('patients').doc(data.patientId).get(),
          db.collection('doctors').doc(data.doctorId).get(),
        ]);
        
        appointments.push({
          id: doc.id,
          patientId: data.patientId,
          doctorId: data.doctorId,
          appointmentDate: this.timestampToDate(data.appointmentDate),
          duration: data.duration || 30,
          type: data.type,
          status: data.status || 'scheduled',
          notes: data.notes || null,
          diagnosis: data.diagnosis || null,
          prescription: data.prescription || null,
          createdAt: data.createdAt ? this.timestampToDate(data.createdAt) : new Date(),
          updatedAt: data.updatedAt ? this.timestampToDate(data.updatedAt) : new Date(),
          patient: patientDoc.exists ? { name: patientDoc.data()!.name, phone: patientDoc.data()!.phone } : { name: 'Unknown', phone: '' },
          doctor: doctorDoc.exists ? { name: doctorDoc.data()!.name, specialization: doctorDoc.data()!.specialization } : { name: 'Unknown', specialization: '' },
        });
      }
      
      return appointments;
    } catch (error) {
      console.error('Error getting appointments by date:', error);
      return [];
    }
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    try {
      const now = new Date();
      const docRef = db.collection('appointments').doc();
      
      const appointmentData = {
        ...appointment,
        appointmentDate: this.dateToTimestamp(appointment.appointmentDate),
        createdAt: now,
        updatedAt: now,
      };
      
      await docRef.set(appointmentData);
      
      return {
        id: docRef.id,
        ...appointment,
        createdAt: now,
        updatedAt: now,
      };
    } catch (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment> {
    try {
      const docRef = db.collection('appointments').doc(id);
      const updateData: any = {
        ...appointment,
        updatedAt: new Date(),
      };
      
      if (appointment.appointmentDate) {
        updateData.appointmentDate = this.dateToTimestamp(appointment.appointmentDate);
      }
      
      await docRef.update(updateData);
      
      const doc = await docRef.get();
      const data = doc.data()!;
      
      return {
        id: doc.id,
        patientId: data.patientId,
        doctorId: data.doctorId,
        appointmentDate: this.timestampToDate(data.appointmentDate),
        duration: data.duration || 30,
        type: data.type,
        status: data.status || 'scheduled',
        notes: data.notes || null,
        diagnosis: data.diagnosis || null,
        prescription: data.prescription || null,
        createdAt: this.timestampToDate(data.createdAt),
        updatedAt: this.timestampToDate(data.updatedAt),
      };
    } catch (error) {
      console.error('Error updating appointment:', error);
      throw error;
    }
  }

  async deleteAppointment(id: string): Promise<void> {
    try {
      await db.collection('appointments').doc(id).delete();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      throw error;
    }
  }

  // Statistics
  async getDashboardStats(): Promise<{
    totalDoctors: number;
    totalPatients: number;
    todayAppointments: number;
    revenue: number;
  }> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [doctorsSnapshot, patientsSnapshot, todayAppointmentsSnapshot] = await Promise.all([
        db.collection('doctors').get(),
        db.collection('patients').get(),
        db.collection('appointments')
          .where('appointmentDate', '>=', Timestamp.fromDate(today))
          .where('appointmentDate', '<', Timestamp.fromDate(tomorrow))
          .get(),
      ]);

      return {
        totalDoctors: doctorsSnapshot.size,
        totalPatients: patientsSnapshot.size,
        todayAppointments: todayAppointmentsSnapshot.size,
        revenue: todayAppointmentsSnapshot.size * 100, // Simple calculation
      };
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      return {
        totalDoctors: 0,
        totalPatients: 0,
        todayAppointments: 0,
        revenue: 0,
      };
    }
  }
}