/**
 * Types and interfaces for the Orthodontic and Dental Lab Clinic Management Application.
 */

export interface Patient {
  id: string;
  name: string;
  phone: string;
  clinicBranch: 'branch_1' | 'branch_2'; // Branch 1 = العيادة الأولى (الرئيسية), Branch 2 = العيادة الثانية (الفرعية)
  totalSessions: number;
  completedSessions: number;
  startDate: string;
  nextAppointmentDate: string;
  nextAppointmentTime: string;
  status: 'active' | 'pending' | 'completed';
  treatmentPlan: string; // Dynamic treatment goals & description
  totalCost: number;     // Total Orthodontic Plan Cost
  paidAmount: number;    // Paid installments
  notes: string;         // General clinical notes
  sessionsHistory: SessionLog[]; // List of logged sessions
  photos: PatientPhoto[]; // Before/After and progress photos
}

export interface SessionLog {
  id: string;
  date: string;
  description: string;
  phase: string; // e.g., "تغيير السلك", "تعديل براكيت", "شد مطاط"
  cost: number;  // Paid in this session if any
}

export interface PatientPhoto {
  id: string;
  date: string;
  title: string; // e.g. "قبل العلاج", "الأسبوع 12", "بعد الاكتمال"
  imageBlob: string; // Base64 image data
  category: 'before' | 'after' | 'progress'; 
}

export interface LabOrder {
  id: string;
  patientName: string;
  patientId?: string; // Optional link to existing patient
  labName: string;
  orderType: string; // e.g., "كراون بورسلين", "فينير زيركون", "طقم كامل أكريليك"
  orderDate: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  status: 'pending' | 'wip' | 'ready' | 'delivered';
  cost: number;
  paid: boolean;
  notes: string;
}

export interface Appointment {
  id: string;
  patientId?: string;
  patientName: string;
  patientPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  type: 'ortho_session' | 'consultation' | 'fitting' | 'general_clean' | 'other';
  clinicBranch: 'branch_1' | 'branch_2';
  status: 'scheduled' | 'attended' | 'missed' | 'cancelled';
  notes?: string;
}

export interface MessageTemplate {
  id: string;
  title: string;
  text: string;
  category: 'reminder' | 'followup' | 'lab_ready' | 'custom' | 'installment';
}

export interface ClinicConfig {
  branch1Name: string;
  branch2Name: string;
  doctorName: string;
}
