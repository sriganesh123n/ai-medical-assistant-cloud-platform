import fs from "fs";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper generic load/save functions
function loadJSON<T>(filename: string, defaultValue: T): T {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
    return defaultValue;
  }
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content) as T;
  } catch (err) {
    console.error(`Error loading file: ${filename}`, err);
    return defaultValue;
  }
}

function saveJSON<T>(filename: string, data: T): void {
  const filePath = path.join(DATA_DIR, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error saving file: ${filename}`, err);
  }
}

// Interfaces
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
  passwordHash: string;
  role: "patient" | "admin";
  createdAt: string;
  profile: UserProfile;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: number; // in years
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
  fileSize: string; // formatted e.g., '2.4 MB'
  fileType: string;
  fileData: string; // Base64 representation or path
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

// Default Data Seed lists
const defaultDoctors: Doctor[] = [
  {
    id: "doc_1",
    name: "Dr. Anand Ramakrishnan",
    specialization: "Cardiology",
    experience: 15,
    rating: 4.9,
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    availableSlots: ["09:00 AM", "10:30 AM", "11:30 AM", "03:00 PM", "04:30 PM"],
    consultationFee: "₹2,000 ($25)",
    email: "anand.r@medcloud.com",
    phone: "+91 94440 12345",
  },
  {
    id: "doc_2",
    name: "Dr. Meera Krishnan",
    specialization: "Pediatrics",
    experience: 10,
    rating: 4.8,
    availableDays: ["Mon", "Wed", "Fri"],
    availableSlots: ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "04:00 PM"],
    consultationFee: "₹1,200 ($15)",
    email: "meera.k@medcloud.com",
    phone: "+91 98401 56789",
  },
  {
    id: "doc_3",
    name: "Dr. Rajesh Kumar",
    specialization: "General Medicine",
    experience: 12,
    rating: 4.7,
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    availableSlots: ["08:30 AM", "09:30 AM", "10:30 AM", "02:30 PM", "03:30 PM", "05:00 PM"],
    consultationFee: "₹1,000 ($12)",
    email: "rajesh.md@medcloud.com",
    phone: "+91 94220 98765",
  },
  {
    id: "doc_4",
    name: "Dr. Shalini Shanmugam",
    specialization: "Dermatology",
    experience: 8,
    rating: 4.8,
    availableDays: ["Tue", "Thu", "Sat"],
    availableSlots: ["11:00 AM", "12:30 PM", "03:30 PM", "05:00 PM"],
    consultationFee: "₹1,500 ($18)",
    email: "shalini.s@medcloud.com",
    phone: "+91 98305 43210",
  },
  {
    id: "doc_5",
    name: "Dr. Vigneshwaran Sundaram",
    specialization: "Neurology",
    experience: 18,
    rating: 4.9,
    availableDays: ["Mon", "Wed", "Fri"],
    availableSlots: ["09:00 AM", "10:30 AM", "02:00 PM", "04:00 PM"],
    consultationFee: "₹2,500 ($30)",
    email: "vignesh.neuro@medcloud.com",
    phone: "+91 99401 11223",
  },
  {
    id: "doc_6",
    name: "Dr. Priya Balasubramanian",
    specialization: "Gynecology",
    experience: 11,
    rating: 4.8,
    availableDays: ["Mon", "Tue", "Thu", "Fri"],
    availableSlots: ["10:30 AM", "11:30 AM", "03:00 PM", "04:00 PM", "06:00 PM"],
    consultationFee: "₹1,500 ($18)",
    email: "priya.b@medcloud.com",
    phone: "+91 97902 44556",
  },
  {
    id: "doc_7",
    name: "Dr. Manoj Abraham",
    specialization: "Orthopedics",
    experience: 14,
    rating: 4.7,
    availableDays: ["Mon", "Wed", "Thu"],
    availableSlots: ["09:15 AM", "11:15 AM", "02:15 PM", "04:15 PM"],
    consultationFee: "₹1,800 ($22)",
    email: "manoj.ortho@medcloud.com",
    phone: "+91 90031 99887",
  },
  {
    id: "doc_8",
    name: "Dr. Ramya Sivasankar",
    specialization: "Psychiatry",
    experience: 13,
    rating: 4.9,
    availableDays: ["Tue", "Wed", "Fri"],
    availableSlots: ["10:00 AM", "11:30 AM", "02:00 PM", "03:30 PM", "05:00 PM"],
    consultationFee: "₹2,000 ($25)",
    email: "ramya.psych@medcloud.com",
    phone: "+91 91234 56780",
  }
];

const defaultMedications: Medication[] = [
  {
    id: "med_1",
    name: "Paracetamol (Acetaminophen) 500mg",
    category: "Fever & Pain Relief",
    description: "Common analgesic and antipyretic medication used to treat fever, headaches, mild body pain, and muscle aches.",
    usages: [
      "Fever reduction",
      "Headache and migraine relief",
      "Mild to moderate pain relief",
      "Toothaches and muscle strains"
    ],
    instructions: "Adults: Take 1-2 tablets every 4-6 hours as needed. Do not exceed 8 tablets (4000mg) in 24 hours. Take after food to prevent mild gastrointestinal upset.",
    precautions: [
      "Do not combine with other paracetamol-containing drugs to avoid liver damage.",
      "Avoid heavy alcohol use whilst taking Paracetamol.",
      "Consult a doctor if your fever lasts more than 3 days."
    ],
    sideEffects: [
      "Nausea (rare)",
      "Allergic skin reaction (very rare)",
      "Liver toxicity (only on heavy overdose)"
    ],
    pharmacyLink: "https://www.netmeds.com/catalogsearch/result?q=paracetamol-500mg"
  },
  {
    id: "med_2",
    name: "Amoxicillin 500mg (Antibiotic)",
    category: "Infections (Requires Doctor Prescription)",
    description: "Broad-spectrum penicillin antibiotic used to treat bacterial infections, including strep throat, sinusitis, ear infections, and urinary tract infections.",
    usages: [
      "Respiratory tract bacterial infections",
      "Ear, Nose, Throat (ENT) bacterial infections",
      "Skin and soft tissue bacterial infections",
      "Urinary tract infections (UTI)"
    ],
    instructions: "Take 1 tablet 2 to 3 times daily as prescribed. It is crucial to complete the entire course of antibiotics, even if symptoms disappear, to prevent the build-up of antibiotic resistance.",
    precautions: [
      "Do not take if you have a known history of penicillin allergy.",
      "Inform doctor if you have kidney disease or asthma.",
      "Cannot treat viral infections like the cold or flu."
    ],
    sideEffects: [
      "Diarrhea or loose stools",
      "Nausea or stomach upset",
      "Mild skin rash"
    ],
    pharmacyLink: "https://www.netmeds.com/catalogsearch/result?q=amoxicillin-500mg"
  },
  {
    id: "med_3",
    name: "Cetirizine Hydrochloride 10mg",
    category: "Allergies & Cold",
    description: "Second-generation antihistamine that reduces natural chemical histamine in the body, helping alleviate allergy symptoms.",
    usages: [
      "Allergic rhinitis (hay fever)",
      "Watery eyes, runny nose, sneezing",
      "Skin hives, itching, and rashes"
    ],
    instructions: "Take 1 tablet (10mg) once daily before bedtime. Can be taken with or without food.",
    precautions: [
      "May cause mild drowsiness in some individuals. Avoid driving or operating machinery immediately after initial use.",
      "Avoid alcohol consumption while taking cetirizine.",
      "Consult a physician before use if pregnant or nursing."
    ],
    sideEffects: [
      "Mild drowsiness",
      "Dry mouth",
      "Fatigue or headache"
    ],
    pharmacyLink: "https://www.netmeds.com/catalogsearch/result?q=cetirizine-10mg"
  },
  {
    id: "med_4",
    name: "Omerprazole 20mg (Antacid)",
    category: "Acidity & GERD",
    description: "Proton Pump Inhibitor (PPI) that decreases the amount of acid produced in the stomach, treating acid reflux and heartburn.",
    usages: [
      "Gastroesophageal Reflux Disease (GERD)",
      "Heartburn and stomach acidity",
      "Gastric ulcers healing and protection"
    ],
    instructions: "Take 1 capsule daily in the morning, at least 30 minutes before breakfast (on empty stomach) with a glass of water.",
    precautions: [
      "Not meant for immediate heartburn relief.",
      "Long-term use (over 1 year) should be managed by a doctor.",
      "Consult if persistent chest pain or unexplained weight loss occurs."
    ],
    sideEffects: [
      "Headache",
      "Stomach pain or gas",
      "Mild diarrhea or constipation"
    ],
    pharmacyLink: "https://www.netmeds.com/catalogsearch/result?q=omeprazole-20mg"
  },
  {
    id: "med_5",
    name: "Ibuprofen 400mg",
    category: "Anti-inflammatory & Pain",
    description: "Nonsteroidal anti-inflammatory drug (NSAID) that reduces hormones producing inflammation and pain in the body.",
    usages: [
      "Joint pains (arthritis)",
      "Toothaches, dental pain",
      "Menstrual cramp relief",
      "Sports injury pain & swelling"
    ],
    instructions: "Take 1 tablet every 6 hours as needed with a glass of water or milk. Always take with food to protect stomach lining.",
    precautions: [
      "Avoid if you have active stomach ulcers, kidney, or heart conditions.",
      "Do not combine with other NSAIDs (such as Aspirin or Naproxen).",
      "Limit consecutive usage to 10 days unless directed by a doctor."
    ],
    sideEffects: [
      "Indigestion or heartburn",
      "Dizziness or buzzing in ears",
      "Stomach irritation"
    ],
    pharmacyLink: "https://www.netmeds.com/catalogsearch/result?q=ibuprofen-400mg"
  },
  {
    id: "med_6",
    name: "Atorvastatin 10mg",
    category: "Cholesterol & General Health (Prescription Only)",
    description: "Statin medication used to lower blood cholesterol and triglycerides, reducing risks of stroke and heart attack.",
    usages: [
      "High cholesterol management",
      "Cardiovascular disease prevention",
      "Atherosclerosis plaque stabilization"
    ],
    instructions: "Take 1 tablet once daily, preferably at night, with or without food, as directed by your physician.",
    precautions: [
      "Avoid eating large quantities of grapefruit or drinking grapefruit juice.",
      "Contraindicated in active liver disease or pregnancy.",
      "Report unexplained muscle pain or weakness immediately to your doctor."
    ],
    sideEffects: [
      "Joint pain",
      "Mild headache",
      "Digestive changes or muscle aches"
    ],
    pharmacyLink: "https://www.netmeds.com/catalogsearch/result?q=atorvastatin-10mg"
  }
];

// Seed databases if empty
export function initDB(): void {
  const users = loadJSON<User[]>("users.json", []);
  if (users.length === 0) {
    // Seed default admin user
    const adminUser: User = {
      id: "admin_user",
      name: "MedCloud Admin",
      email: "admin@medcloud.com",
      // Password is 'admin123'
      passwordHash: crypto.createHash("sha256").update("admin123").digest("hex"),
      role: "admin",
      createdAt: new Date().toISOString(),
      profile: {
        phone: "+91 99999 99999",
        address: "MedCloud HQ Command Suite",
      },
    };
    
    // Seed default patient user
    const patientUser: User = {
      id: "pat_demo",
      name: "Sriganesh Harish",
      email: "sriganeshharishk@gmail.com", // Convenient for current user
      // Password is 'password123'
      passwordHash: crypto.createHash("sha256").update("password123").digest("hex"),
      role: "patient",
      createdAt: new Date().toISOString(),
      profile: {
        phone: "+91 98765 43210",
        dob: "1998-05-12",
        gender: "Male",
        bloodGroup: "O+",
        address: "12, College Road, Nungambakkam, Chennai, TN, India",
        allergies: "Penicillin, Pollen",
        medicalHistory: "Childhood asthma, Mild dust allergy",
      },
    };
    saveJSON("users.json", [adminUser, patientUser]);
  }

  const doctors = loadJSON<Doctor[]>("doctors.json", []);
  if (doctors.length === 0) {
    saveJSON("doctors.json", defaultDoctors);
  }

  const medications = loadJSON<Medication[]>("medications.json", []);
  if (medications.length === 0) {
    saveJSON("medications.json", defaultMedications);
  }

  loadJSON<Appointment[]>("appointments.json", []);
  loadJSON<MedicalReport[]>("reports.json", []);
}

initDB();

// Core DB Accessors
export function getUsers(): User[] {
  return loadJSON<User[]>("users.json", []);
}

export function saveUsers(users: User[]): void {
  saveJSON("users.json", users);
}

export function getDoctors(): Doctor[] {
  return loadJSON<Doctor[]>("doctors.json", []);
}

export function saveDoctors(doctors: Doctor[]): void {
  saveJSON("doctors.json", doctors);
}

export function getAppointments(): Appointment[] {
  return loadJSON<Appointment[]>("appointments.json", []);
}

export function saveAppointments(appointments: Appointment[]): void {
  saveJSON("appointments.json", appointments);
}

export function getReports(): MedicalReport[] {
  return loadJSON<MedicalReport[]>("reports.json", []);
}

export function saveReports(reports: MedicalReport[]): void {
  saveJSON("reports.json", reports);
}

export function getMedications(): Medication[] {
  return loadJSON<Medication[]>("medications.json", []);
}

export function saveMedications(medications: Medication[]): void {
  saveJSON("medications.json", medications);
}
