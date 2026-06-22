export interface UserProfile {
  phone?: string;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  allergies?: string;
  medicalHistory?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "patient" | "admin";
  profile: UserProfile;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  rating: number;
  availableDays: string[];
  availableSlots: string[];
  consultationFee: string;
  email: string;
  phone: string;
  imageUrl?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialization: string;
  date: string;
  time: string;
  symptoms: string;
  status: "Scheduled" | "Completed" | "Cancelled";
  videoRoomId: string;
  createdAt: string;
  prescriptionNotes?: string;
}

export interface MedicalReport {
  id: string;
  userId: string;
  name: string;
  type: "Prescription" | "Lab Report" | "Medical Record";
  fileName: string;
  fileSize: string;
  fileType: string;
  fileData?: string; // Loaded on demand
  uploadedAt: string;
}

export interface Medication {
  id: string;
  name: string;
  category: string;
  description: string;
  usages: string[];
  instructions: string;
  precautions: string[];
  sideEffects: string[];
  pharmacyLink: string;
}

export interface DiagnosisResult {
  possibleDiagnosis: Array<{
    condition: string;
    probability: "Low" | "Medium" | "High";
    explanation: string;
  }>;
  precautionaryMeasures: string[];
  basicRecommendations: string[];
  urgencyLevel: "Low" | "Medium" | "High" | "Emergency";
  suggestedSpecialists: string[];
  speechResponseText: string;
}

export interface PlatformStats {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  totalReportsUploaded: number;
  scheduledAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  specializationDistribution: Record<string, number>;
  visitorAnalytics: Array<{
    date: string;
    appointments: number;
    symptomsAnalyzed: number;
  }>;
}
