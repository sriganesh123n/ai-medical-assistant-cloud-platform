import React, { useState, useEffect } from "react";
import { HeartPulse, Stethoscope, FileHeart, Pill, HelpCircle, ShieldAlert, LogOut, UserCheck, ShieldCheck, RefreshCw, Eye, Edit, Save, CalendarDays, KeyRound, MapPin, Building2, UserCircle, Mail, CheckCircle, AlertCircle } from "lucide-react";
import { apiGet, apiPost, setToken, isLoggedIn } from "./utils/api";
import { User, UserProfile } from "./types";

// Dynamic view bindings
import AuthScreen from "./components/AuthScreen";
import SymptomAnalyzer from "./components/SymptomAnalyzer";
import DoctorConsultation from "./components/DoctorConsultation";
import MedicalReportManager from "./components/MedicalReportManager";
import MedicineNavigator from "./components/MedicineNavigator";
import EmergencyDesk from "./components/EmergencyDesk";
import AdminConsole from "./components/AdminConsole";

type TabOption = "symptoms" | "consult" | "reports" | "pharmacy" | "emergency" | "profile" | "admin";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [activeTab, setActiveTab] = useState<TabOption>("symptoms");
  
  // Specialty routing from Symptom Analyzer to Doctor Search
  const [filterSpecialty, setFilterSpecialty] = useState<string | null>(null);

  // Profile Edit fields
  const [profilePhone, setProfilePhone] = useState("");
  const [profileDob, setProfileDob] = useState("");
  const [profileGender, setProfileGender] = useState("");
  const [profileBlood, setProfileBlood] = useState("");
  const [profileAddress, setProfileAddress] = useState("");
  const [profileAllergies, setProfileAllergies] = useState("");
  const [profileHistory, setProfileHistory] = useState("");
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [profileStatusMsg, setProfileStatusMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    tryAndRestoreSession();
  }, []);

  const tryAndRestoreSession = async () => {
    if (!isLoggedIn()) {
      setIsAuthenticating(false);
      return;
    }
    try {
      const data = await apiGet<{ user: User }>("/api/auth/me");
      setCurrentUser(data.user);
      prepopulateProfileFields(data.user.profile);
    } catch (err) {
      console.error("Session restoration failed:", err);
      setToken(""); // Purge corrupt token
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    prepopulateProfileFields(user.profile);
    // Default to admin system view if login role is admin
    if (user.role === "admin") {
      setActiveTab("admin");
    } else {
      setActiveTab("symptoms");
    }
  };

  const prepopulateProfileFields = (p: UserProfile) => {
    setProfilePhone(p.phone || "");
    setProfileDob(p.dob || "");
    setProfileGender(p.gender || "");
    setProfileBlood(p.bloodGroup || "");
    setProfileAddress(p.address || "");
    setProfileAllergies(p.allergies || "");
    setProfileHistory(p.medicalHistory || "");
  };

  const handleLogout = () => {
    setToken("");
    setCurrentUser(null);
    setActiveTab("symptoms");
    setFilterSpecialty(null);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileSaving(true);
    setProfileStatusMsg(null);
    setProfileErrorMsg(null);

    try {
      const payload = {
        phone: profilePhone,
        dob: profileDob,
        gender: profileGender,
        bloodGroup: profileBlood,
        address: profileAddress,
        allergies: profileAllergies,
        medicalHistory: profileHistory,
      };

      const data = await apiPost<{ message: string; user: User }>("/api/auth/profile/update", payload);
      setCurrentUser(data.user);
      setProfileStatusMsg("Profile details saved securely according to HIPAA standards.");
      setIsProfileEditing(false);
      setTimeout(() => setProfileStatusMsg(null), 3000);
    } catch (err: any) {
      setProfileErrorMsg(err.message || "Failed updating medical profile. Let's retry.");
    } finally {
      setIsProfileSaving(false);
    }
  };

  const handleDeepRouteToSpecialist = (specialty: string) => {
    setFilterSpecialty(specialty);
    setActiveTab("consult");
    
    // Smooth scroll to doctor list
    setTimeout(() => {
      document.getElementById("doctor_consultation_root")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  if (isAuthenticating) {
    return (
      <div id="loading_screen_wrapper" className="min-h-screen bg-[#F1F5F9] flex flex-col justify-center items-center space-y-4 select-none">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-sky-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <HeartPulse className="h-6 w-6 text-sky-600 animate-pulse" />
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-slate-705 font-heading">Securizing HIPAA Environment</h2>
          <p className="text-xs text-slate-400">Syncing patient profiles and hospital networks...</p>
        </div>
      </div>
    );
  }

  // Auth gate
  if (!currentUser) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col font-sans">
      
      {/* Top Professional Navigation Header */}
      <header className="bg-white border-b border-slate-150/85 sticky top-0 z-40 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("symptoms")}>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-full shadow-xs">
              <HeartPulse className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold font-heading text-slate-800 tracking-tight flex items-center">
                MedCloud Platform
              </h1>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                AI Clinical Telemedicine Suite
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            
            {/* User credentials panel */}
            <div className="hidden md:flex items-center space-x-3 pr-4 border-r border-slate-150 text-right">
              <div>
                <p className="text-xs font-bold text-slate-800">{currentUser.name}</p>
                <div className="flex items-center justify-end space-x-1.5 mt-0.5">
                  <span className={`text-[9px] font-extrabold uppercase tracking-widest py-0.5 px-2 rounded-full leading-none ${
                    currentUser.role === "admin"
                      ? "bg-slate-900 text-white"
                      : "bg-sky-50 text-sky-700"
                  }`}>
                    {currentUser.role}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold flex items-center">
                    <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse mr-1" /> HIPAA Mode
                  </span>
                </div>
              </div>
              <div className="p-2 bg-slate-100 rounded-xl">
                <UserCircle className="h-5 w-5 text-slate-600" />
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="py-1.5 px-3.5 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>

          </div>

        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col md:flex-row py-8 gap-8">
        
        {/* Navigation Sidebar Drawer */}
        <aside className="w-full md:w-64 md:shrink-0 space-y-3.5 select-none self-start md:sticky md:top-24">
          
          <div className="bg-white rounded-2xl p-4 border border-slate-150/80 shadow-sm space-y-1">
            <p className="text-[10px] text-slate-450 uppercase tracking-widest font-extrabold px-3 mb-2">
              Primary Pathways
            </p>

            <button
              onClick={() => setActiveTab("symptoms")}
              className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                activeTab === "symptoms"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <HeartPulse className="h-4.5 w-4.5" />
              <span>Smart Symptoms Analyzer</span>
            </button>

            <button
              onClick={() => setActiveTab("consult")}
              className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                activeTab === "consult"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Stethoscope className="h-4.5 w-4.5" />
              <span>Doctor Consultation ER</span>
            </button>

            <button
              onClick={() => setActiveTab("reports")}
              className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                activeTab === "reports"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <FileHeart className="h-4.5 w-4.5" />
              <span>Medical Records S3</span>
            </button>

            <button
              onClick={() => setActiveTab("pharmacy")}
              className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                activeTab === "pharmacy"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Pill className="h-4.5 w-4.5" />
              <span>Medication Catalog</span>
            </button>

            <button
              onClick={() => setActiveTab("emergency")}
              className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                activeTab === "emergency"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <ShieldAlert className="h-4.5 w-4.5 text-red-500 hover:text-white" />
              <span>Emergency Assist Desk</span>
            </button>

          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-150/80 shadow-sm space-y-1">
            <p className="text-[10px] text-slate-450 uppercase tracking-widest font-extrabold px-3 mb-2">
              Management
            </p>

            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                activeTab === "profile"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <UserCheck className="h-4.5 w-4.5" />
              <span>Patient Profile Board</span>
            </button>

            {currentUser.role === "admin" && (
              <button
                onClick={() => setActiveTab("admin")}
                className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center space-x-3 cursor-pointer ${
                  activeTab === "admin"
                    ? "bg-slate-900 text-white shadow-xs border border-slate-900"
                    : "text-indigo-650 hover:bg-indigo-50/50 hover:text-indigo-900"
                }`}
              >
                <ShieldCheck className="h-4.5 w-4.5 text-indigo-505" />
                <span>Ops Console Dashboard</span>
              </button>
            )}

          </div>

          {/* Quick legal compliance stamp */}
          <div className="p-4 bg-slate-50 text-slate-400 text-[10px] select-none border border-slate-200/50 rounded-xl leading-relaxed text-center">
            🔒 Fully compliant with FIPS 140-2 encryption keys and HIPAA clinical medical privacy.
          </div>

        </aside>

        {/* Dynamic Route views Rendered block */}
        <main className="flex-1 min-w-0 pb-16">
          
          {activeTab === "symptoms" && (
            <SymptomAnalyzer onSelectSpecialist={handleDeepRouteToSpecialist} />
          )}

          {activeTab === "consult" && (
            <DoctorConsultation
              initialSpecialty={filterSpecialty || undefined}
              onClearSpecialtySelection={() => setFilterSpecialty(null)}
              currentUser={currentUser}
            />
          )}

          {activeTab === "reports" && (
            <MedicalReportManager />
          )}

          {activeTab === "pharmacy" && (
            <MedicineNavigator />
          )}

          {activeTab === "emergency" && (
            <EmergencyDesk />
          )}

          {activeTab === "admin" && currentUser.role === "admin" && (
            <AdminConsole />
          )}

          {/* User profile Board */}
          {activeTab === "profile" && (
            <div className="max-w-3xl mx-auto space-y-6">
              
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold font-heading text-slate-800">Patient Electronic Health Record</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Edit demographic parameters, chronic allergy registries, and medical histories</p>
                </div>

                {!isProfileEditing && (
                  <button
                    onClick={() => setIsProfileEditing(true)}
                    className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-all select-none cursor-pointer"
                  >
                    <Edit className="h-4 w-4" />
                    <span>Update Record</span>
                  </button>
                )}
              </div>

              {/* Profile Details Cards */}
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-105">
                <form onSubmit={handleProfileSave} className="space-y-6">
                  
                  {/* Account Metadata Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-150 select-none">
                    <p className="text-xs font-semibold text-slate-600 flex items-center"><UserCircle className="h-4.5 w-4.5 mr-2 text-slate-400" /> Patient User: <span className="font-extrabold text-slate-800 ml-1">{currentUser.name}</span></p>
                    <p className="text-xs font-semibold text-slate-600 flex items-center"><KeyRound className="h-4.5 w-4.5 mr-2 text-slate-400" /> System ID: <span className="font-mono text-slate-800 ml-1">{currentUser.id}</span></p>
                    <p className="text-xs font-semibold text-slate-600 flex items-center col-span-2"><Mail className="h-4.5 w-4.5 mr-2 text-slate-400" /> E-Mail Registry: <span className="font-semibold text-slate-800 ml-1">{currentUser.email}</span></p>
                  </div>

                  {/* Inputs Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                    
                    <div>
                      <label htmlFor="p_phone" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Telephone Number
                      </label>
                      <input
                        id="p_phone"
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        disabled={!isProfileEditing}
                        className="w-full text-xs text-slate-800 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3 disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="p_dob" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                          Date of Birth
                        </label>
                        <input
                          id="p_dob"
                          type="date"
                          value={profileDob}
                          onChange={(e) => setProfileDob(e.target.value)}
                          disabled={!isProfileEditing}
                          className="w-full text-xs text-slate-800 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed h-11"
                        />
                      </div>

                      <div>
                        <label htmlFor="p_blood" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                          Blood Group
                        </label>
                        <select
                          id="p_blood"
                          value={profileBlood}
                          onChange={(e) => setProfileBlood(e.target.value)}
                          disabled={!isProfileEditing}
                          className="w-full text-xs text-slate-800 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3 cursor-pointer h-11 disabled:opacity-75 disabled:cursor-not-allowed"
                        >
                          <option value="">-- Blood --</option>
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="p_gender" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Gender
                      </label>
                      <div id="p_gender" className="grid grid-cols-3 gap-2">
                        {["Male", "Female", "Other"].map((g) => (
                          <button
                            key={g}
                            type="button"
                            disabled={!isProfileEditing}
                            onClick={() => setProfileGender(g)}
                            className={`py-2 px-1 text-center rounded-xl border text-xs font-semibold select-none cursor-pointer transition-all ${
                              profileGender === g
                                ? "bg-sky-50 border-sky-400 text-sky-700 font-bold"
                                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-500 disabled:opacity-75 disabled:cursor-not-allowed"
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="p_address" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Home Street Address
                      </label>
                      <textarea
                        id="p_address"
                        rows={2}
                        value={profileAddress}
                        onChange={(e) => setProfileAddress(e.target.value)}
                        placeholder="Residential address details"
                        disabled={!isProfileEditing}
                        className="w-full text-xs text-slate-800 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3 resize-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label htmlFor="p_allergies" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Chronic Drug & Food Allergies
                      </label>
                      <textarea
                        id="p_allergies"
                        rows={3}
                        value={profileAllergies}
                        onChange={(e) => setProfileAllergies(e.target.value)}
                        placeholder="Specify allergen triggers e.g., Penicillin sensitivity, Sulfonamides, Peanuts, Pollen"
                        disabled={!isProfileEditing}
                        className="w-full text-xs text-slate-800 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3 resize-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label htmlFor="p_history" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Historical Medical Pathologies
                      </label>
                      <textarea
                        id="p_history"
                        rows={3}
                        value={profileHistory}
                        onChange={(e) => setProfileHistory(e.target.value)}
                        placeholder="Provide details of any past operations, asthma, hypertension, diabetes indicators..."
                        disabled={!isProfileEditing}
                        className="w-full text-xs text-slate-800 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3 resize-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>

                  </div>

                  {/* Profile messaging elements */}
                  {profileStatusMsg && (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl p-4 flex items-center space-x-2">
                      <CheckCircle className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                      <span>{profileStatusMsg}</span>
                    </div>
                  )}

                  {profileErrorMsg && (
                    <div className="bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl p-4 flex items-center space-x-2">
                      <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-600" />
                      <span>{profileErrorMsg}</span>
                    </div>
                  )}

                  {/* Submit row */}
                  {isProfileEditing && (
                    <div className="flex space-x-3 pt-4 border-t border-slate-100 justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileEditing(false);
                          prepopulateProfileFields(currentUser.profile);
                        }}
                        className="py-2 px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-all select-none cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isProfileSaving}
                        className="py-2 px-6 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 shadow-sm transition-all select-none cursor-pointer"
                      >
                        {isProfileSaving ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            <span>Saving Records...</span>
                          </>
                        ) : (
                          <>
                            <Save className="h-3.5 w-3.5" />
                            <span>Save Electronic File</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                </form>
              </div>

            </div>
          )}

        </main>

      </div>

    </div>
  );
}
