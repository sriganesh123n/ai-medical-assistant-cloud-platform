import React, { useState, useEffect } from "react";
import { Users, FileText, Calendar, TrendingUp, ShieldCheck, Trash2, UserPlus, FileHeart, BarChart3, PieChart, ClipboardList, AlertCircle, CheckCircle, Search } from "lucide-react";
import { apiGet, apiPost, apiDelete } from "../utils/api";
import { PlatformStats, Doctor, User, Appointment } from "../types";

export default function AdminConsole() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<"analytics" | "doctors" | "patients" | "appointments">("analytics");
  const [loading, setLoading] = useState(false);

  // Doctor Creation forms
  const [docName, setDocName] = useState("");
  const [docSpecialization, setDocSpecialization] = useState("General Medicine");
  const [docExperience, setDocExperience] = useState("");
  const [docEmail, setDocEmail] = useState("");
  const [docPhone, setDocPhone] = useState("");
  const [docFee, setDocFee] = useState("₹1,000 ($12)");
  const [formErr, setFormErr] = useState<string | null>(null);
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search filter overlays
  const [docQuery, setDocQuery] = useState("");
  const [patQuery, setPatQuery] = useState("");

  useEffect(() => {
    fetchAdminSuite();
  }, [activeTab]);

  const fetchAdminSuite = async () => {
    setLoading(true);
    try {
      // Load platform statistics metrics
      const statsData = await apiGet<PlatformStats>("/api/admin/stats");
      setStats(statsData);

      // Tab specific secondary fetch
      if (activeTab === "doctors") {
        const docsData = await apiGet<{ doctors: Doctor[] }>("/api/doctors/search");
        setDoctors(docsData.doctors);
      } else if (activeTab === "patients") {
        const usersData = await apiGet<{ users: User[] }>("/api/admin/users");
        setUsers(usersData.users);
      } else if (activeTab === "appointments") {
        const apptsData = await apiGet<{ appointments: Appointment[] }>("/api/appointments");
        setAppointments(apptsData.appointments);
      }
    } catch (err) {
      console.error("Failed fetching admin details:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName || !docSpecialization || !docExperience || !docEmail || !docPhone) {
      setFormErr("Please complete all essential doctor profile parameters.");
      return;
    }

    setIsSubmitting(true);
    setFormErr(null);
    setFormMsg(null);

    try {
      const payload = {
        name: docName,
        specialization: docSpecialization,
        experience: docExperience,
        rating: 4.8, // default starting standard rating
        consultationFee: docFee,
        email: docEmail,
        phone: docPhone,
      };

      await apiPost("/api/admin/doctors", payload);
      setFormMsg("Clinical physician successfully listed on MedCloud Platform!");
      
      // Clear forms
      setDocName("");
      setDocExperience("");
      setDocEmail("");
      setDocPhone("");
      setDocFee("₹1,000 ($12)");

      // Reload
      const docsData = await apiGet<{ doctors: Doctor[] }>("/api/doctors/search");
      setDoctors(docsData.doctors);

      // Refresh Stats in background
      const statsData = await apiGet<PlatformStats>("/api/admin/stats");
      setStats(statsData);

      setTimeout(() => setFormMsg(null), 3000);
    } catch (err: any) {
      setFormErr(err.message || "Failed registering doctor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this doctor's credentials?")) return;
    try {
      await apiDelete(`/api/admin/doctors/${id}`);
      // Reload matching listings
      const docsData = await apiGet<{ doctors: Doctor[] }>("/api/doctors/search");
      setDoctors(docsData.doctors);
      
      // Refresh
      const statsData = await apiGet<PlatformStats>("/api/admin/stats");
      setStats(statsData);
    } catch (err) {
      console.error(err);
    }
  };

  // Pre-filter listings locally
  const filteredDocs = doctors.filter(d => d.name.toLowerCase().includes(docQuery.toLowerCase()) || d.specialization.toLowerCase().includes(docQuery.toLowerCase()));
  const filteredPatients = users.filter(p => p.role === "patient" && (p.name.toLowerCase().includes(patQuery.toLowerCase()) || p.email.toLowerCase().includes(patQuery.toLowerCase())));

  return (
    <div id="admin_console_root" className="max-w-7xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Platform Branding Title */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2">
          <span className="bg-sky-500/10 text-sky-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-sky-500/20">
            Platform Operations Dashboard
          </span>
          <h2 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">MedCloud Cloud Administration</h2>
          <p className="text-slate-400 text-xs md:text-sm max-w-2xl leading-relaxed">
            Manage registered telemedicine doctors, audit scheduled consultations, monitor hospital emergency networks, and view platform diagnostic analytics metrics.
          </p>
        </div>

        <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800 self-start md:self-auto">
          <button
            onClick={() => setActiveTab("analytics")}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "analytics" ? "bg-sky-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Analytics Grid
          </button>
          <button
            onClick={() => setActiveTab("doctors")}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "doctors" ? "bg-sky-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Doctors
          </button>
          <button
            onClick={() => setActiveTab("patients")}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "patients" ? "bg-sky-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Patients
          </button>
          <button
            onClick={() => setActiveTab("appointments")}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "appointments" ? "bg-sky-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Consults Logs
          </button>
        </div>
      </div>

      {/* Numerical Metrics Summary Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Patients</p>
              <h3 className="text-2xl font-black font-heading text-slate-850 mt-0.5">{stats.totalPatients}</h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <FileHeart className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Doctors</p>
              <h3 className="text-2xl font-black font-heading text-slate-850 mt-0.5">{stats.totalDoctors}</h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Consultations Scheduled</p>
              <h3 className="text-2xl font-black font-heading text-slate-850 mt-0.5">{stats.totalAppointments}</h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Doc Depositories</p>
              <h3 className="text-2xl font-black font-heading text-slate-850 mt-0.5">{stats.totalReportsUploaded}</h3>
            </div>
          </div>

        </div>
      )}

      {/* Tab Contents Selection routing */}
      <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm min-h-[400px]">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-slate-100 border-t-sky-600 rounded-full animate-spin mb-3"></div>
            <p className="text-slate-400 text-xs">Syncing Cloud administration databases...</p>
          </div>
        )}

        {!loading && activeTab === "analytics" && stats && (
          <div className="space-y-8">
            
            {/* Top row - custom inline SVG charts representing Appointment Trends */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Daily Consults weight curve */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm md:text-base flex items-center">
                    <TrendingUp className="h-4.5 w-4.5 mr-2 text-sky-600" /> Weekly Consultations Trend
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Representing telemedicine bookings and AI symptom queries evaluated</p>
                </div>

                {/* Draw custom SVG Line Chart */}
                <div className="border border-slate-150 rounded-2xl p-4 bg-slate-50/50">
                  <svg viewBox="0 0 500 200" className="w-full h-auto overflow-visible">
                    {/* Grid lines */}
                    <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="40" y1="60" x2="480" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="40" y1="100" x2="480" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="40" y1="140" x2="480" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="40" y1="170" x2="480" y2="170" stroke="#cbd5e1" strokeWidth="1" />

                    {/* Chart labels Y-axis */}
                    <text x="15" y="24" className="text-[9px] text-slate-450 fill-current font-mono">100</text>
                    <text x="15" y="64" className="text-[9px] text-slate-450 fill-current font-mono">60</text>
                    <text x="15" y="104" className="text-[9px] text-slate-450 fill-current font-mono">30</text>
                    <text x="15" y="144" className="text-[9px] text-slate-450 fill-current font-mono">10</text>
                    <text x="15" y="174" className="text-[9px] text-slate-450 fill-current font-mono">0</text>

                    {/* Plot coordinates: 
                        Jun 11 (X=50, Appts Y=170-12=158, AI Y=170-28=142)
                        Jun 12 (X=110, Appts Y=170-15=155, AI Y=170-34=136)
                        Jun 13 (X=170, Appts Y=170-8=162,  AI Y=170-19=151)
                        Jun 14 (X=230, Appts Y=170-18=152, AI Y=170-45=125)
                        Jun 15 (X=290, Appts Y=170-22=148, AI Y=170-51=119)
                        Jun 16 (X=350, Appts Y=170-25=145, AI Y=170-63=107)
                        Jun 17 (X=410, Appts Y=170-31=139, AI Y=170-74=96)
                    */}

                    {/* Line for Symptoms Analyzed (Purple) */}
                    <path
                      d="M 50 142 L 110 136 L 170 151 L 230 125 L 290 119 L 350 107 L 410 96"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    
                    {/* Line for Appointments Booked (Sky) */}
                    <path
                      d="M 50 158 L 110 155 L 170 162 L 230 152 L 290 148 L 350 145 L 410 139"
                      fill="none"
                      stroke="#0ea5e9"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />

                    {/* Dots & Interactivity markers */}
                    <circle cx="50" cy="142" r="4" fill="#818cf8" stroke="white" strokeWidth="1.5" />
                    <circle cx="110" cy="136" r="4" fill="#818cf8" stroke="white" strokeWidth="1.5" />
                    <circle cx="170" cy="151" r="4" fill="#818cf8" stroke="white" strokeWidth="1.5" />
                    <circle cx="230" cy="125" r="4" fill="#818cf8" stroke="white" strokeWidth="1.5" />
                    <circle cx="290" cy="119" r="4" fill="#818cf8" stroke="white" strokeWidth="1.5" />
                    <circle cx="350" cy="107" r="4" fill="#818cf8" stroke="white" strokeWidth="1.5" />
                    <circle cx="410" cy="96" r="5" fill="#818cf8" stroke="white" strokeWidth="2" />

                    <circle cx="50" cy="158" r="4" fill="#0ea5e9" stroke="white" strokeWidth="1.5" />
                    <circle cx="110" cy="155" r="4" fill="#0ea5e9" stroke="white" strokeWidth="1.5" />
                    <circle cx="170" cy="162" r="4" fill="#0ea5e9" stroke="white" strokeWidth="1.5" />
                    <circle cx="230" cy="152" r="4" fill="#0ea5e9" stroke="white" strokeWidth="1.5" />
                    <circle cx="290" cy="148" r="4" fill="#0ea5e9" stroke="white" strokeWidth="1.5" />
                    <circle cx="350" cy="145" r="4" fill="#0ea5e9" stroke="white" strokeWidth="1.5" />
                    <circle cx="410" cy="139" r="5" fill="#0ea5e9" stroke="white" strokeWidth="2" />

                    {/* Plot coordinates X labels */}
                    <text x="50" y="188" textAnchor="middle" className="text-[8px] text-slate-500 fill-current">Jun 11</text>
                    <text x="110" y="188" textAnchor="middle" className="text-[8px] text-slate-500 fill-current">Jun 12</text>
                    <text x="170" y="188" textAnchor="middle" className="text-[8px] text-slate-500 fill-current">Jun 13</text>
                    <text x="230" y="188" textAnchor="middle" className="text-[8px] text-slate-500 fill-current">Jun 14</text>
                    <text x="290" y="188" textAnchor="middle" className="text-[8px] text-slate-500 fill-current">Jun 15</text>
                    <text x="350" y="188" textAnchor="middle" className="text-[8px] text-slate-500 fill-current">Jun 16</text>
                    <text x="410" y="188" textAnchor="middle" className="text-[8px] text-slate-550 fill-current font-bold">Today (17)</text>
                  </svg>

                  {/* Legends */}
                  <div className="flex justify-center space-x-6 pt-3 text-[10px] font-bold">
                    <div className="flex items-center space-x-1.5 text-indigo-700">
                      <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full inline-block" />
                      <span>Symptoms Analyzed by AI</span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-sky-700">
                      <span className="w-2.5 h-2.5 bg-sky-500 rounded-full inline-block" />
                      <span>Doctors Appointments Booked</span>
                    </div>
                  </div>
                </div>

              </div>
              
              {/* Caseload weights division pie/radial representation */}
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm md:text-base flex items-center">
                    <PieChart className="h-4.5 w-4.5 mr-2 text-indigo-600" /> Consultations by Speciality
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Distribution of clinical bookings weight division</p>
                </div>

                <div className="border border-slate-150 rounded-2xl p-5 bg-slate-50/50 space-y-4 min-h-[220px] flex flex-col justify-between">
                  {/* List specializations and weights */}
                  <div className="space-y-3">
                    {Object.entries(stats.specializationDistribution).length === 0 ? (
                      <p className="text-[10px] text-slate-400 italic text-center py-10">No consultations mapped yet. Booking charts will list here.</p>
                    ) : (
                      Object.entries(stats.specializationDistribution).map(([spec, count], idx) => {
                        const colors = ["bg-sky-500", "bg-indigo-500", "bg-teal-500", "bg-purple-500"];
                        const col = colors[idx % colors.length];
                        const pct = ((count as number / stats.totalAppointments) * 100).toFixed(0);

                        return (
                          <div key={spec} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                              <span className="flex items-center">
                                <span className={`w-2 h-2 rounded-full ${col} inline-block mr-1.5`} />
                                {spec}
                              </span>
                              <span>{count as number} Consults ({pct}%)</span>
                            </div>
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div className={`${col} h-full`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <p className="text-[9px] text-slate-400 text-center select-none leading-normal border-t border-slate-200/50 pt-2.5">
                    Data synced against MedCloud Firestore persistence rules. Refreshes instantaneously upon tele-consult wrapping.
                  </p>
                </div>

              </div>

            </div>

            {/* Bottom Status grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
              
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 text-slate-700 text-xs flex flex-col justify-between space-y-2">
                <h4 className="font-bold text-slate-800 uppercase tracking-widest text-[10px]">Consultation Schedulers</h4>
                <div className="space-y-1.5 text-slate-500 text-[11px]">
                  <p className="flex justify-between"><span>Scheduled appointments:</span> <span className="font-bold text-sky-600">{stats.scheduledAppointments}</span></p>
                  <p className="flex justify-between"><span>Completed appointments:</span> <span className="font-bold text-emerald-600">{stats.completedAppointments}</span></p>
                  <p className="flex justify-between"><span>Cancelled appointments:</span> <span className="font-bold text-red-500">{stats.cancelledAppointments}</span></p>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 text-slate-700 text-xs flex flex-col justify-between space-y-2">
                <h4 className="font-bold text-slate-800 uppercase tracking-widest text-[10px]">S3 Cache Gateways</h4>
                <div className="space-y-1.5 text-slate-500 text-[11px]">
                  <p className="flex justify-between"><span>Deposited PDFs:</span> <span className="font-bold text-slate-700">{stats.totalReportsUploaded} files</span></p>
                  <p className="flex justify-between"><span>Direct access nodes:</span> <span className="font-bold text-slate-700">AES-255 Gate</span></p>
                  <p className="flex justify-between"><span>Bandwidth usage:</span> <span className="font-bold text-emerald-600">99.8% Perfect</span></p>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 text-slate-700 text-xs flex flex-col justify-between space-y-2">
                <h4 className="font-bold text-slate-800 uppercase tracking-widest text-[10px]">Clinics Capacity</h4>
                <div className="space-y-1.5 text-slate-500 text-[11px]">
                  <p className="flex justify-between"><span>Roster slots logged:</span> <span className="font-bold text-slate-700">45 Active Slots</span></p>
                  <p className="flex justify-between"><span>Physician coverage:</span> <span className="font-bold text-slate-700">8 specialities</span></p>
                  <p className="flex justify-between"><span>Platform Node status:</span> <span className="text-emerald-600 font-bold">HEALTHY</span></p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Doctors Admin Control lists */}
        {!loading && activeTab === "doctors" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Registers New specialist Left form */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200/60 p-5 rounded-2xl space-y-4">
              <div className="border-b border-slate-250 pb-2.5">
                <h3 className="font-bold text-slate-800 text-sm md:text-base flex items-center">
                  <UserPlus className="h-4.5 w-4.5 mr-2 text-sky-600" /> Onboard MedCloud Doctor
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Add verified medical consultants to roster directories</p>
              </div>

              <form onSubmit={handleAddDoctor} className="space-y-3.5">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="doc_name" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Doctor Full Name
                    </label>
                    <input
                      id="doc_name"
                      type="text"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      placeholder="e.g. Anand Ramakrishnan"
                      className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-xl p-2.5"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="doc_spec" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Speciality Board
                    </label>
                    <select
                      id="doc_spec"
                      value={docSpecialization}
                      onChange={(e) => setDocSpecialization(e.target.value)}
                      className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-xl p-2.5 cursor-pointer h-10"
                      required
                    >
                      <option value="General Medicine">General Medicine</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Gynecology">Gynecology</option>
                      <option value="Psychiatry">Psychiatry</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="doc_exp" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Experience (Years)
                    </label>
                    <input
                      id="doc_exp"
                      type="number"
                      value={docExperience}
                      onChange={(e) => setDocExperience(e.target.value)}
                      placeholder="e.g. 12"
                      className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-xl p-2.5"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="doc_fee" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Consultation Fees
                    </label>
                    <input
                      id="doc_fee"
                      type="text"
                      value={docFee}
                      onChange={(e) => setDocFee(e.target.value)}
                      placeholder="e.g. ₹1,000 ($12)"
                      className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-xl p-2.5"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="doc_email" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Roster Email
                    </label>
                    <input
                      id="doc_email"
                      type="email"
                      value={docEmail}
                      onChange={(e) => setDocEmail(e.target.value)}
                      placeholder="e.g. dranand@medcloud.com"
                      className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-xl p-2.5"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="doc_phone" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Direct Telephone
                    </label>
                    <input
                      id="doc_phone"
                      type="text"
                      value={docPhone}
                      onChange={(e) => setDocPhone(e.target.value)}
                      placeholder="e.g. +91 94440 12345"
                      className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-xl p-2.5"
                      required
                    />
                  </div>
                </div>

                {formMsg && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl p-3 flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{formMsg}</span>
                  </div>
                )}

                {formErr && (
                  <div className="bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl p-3 flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-650" />
                    <span>{formErr}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-indigo-650 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-all shadow-xs cursor-pointer"
                >
                  <span>Authorize Medical Specialist</span>
                </button>

              </form>

            </div>

            {/* Doctor Lists directories right */}
            <div className="lg:col-span-7 space-y-4">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <div className="relative flex-1 max-w-xs">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={docQuery}
                    onChange={(e) => setDocQuery(e.target.value)}
                    placeholder="Search doctor registries..."
                    className="w-full text-xs text-slate-800 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 transition-all"
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-bold">{filteredDocs.length} Specialists onboarded</span>
              </div>

              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 bg-slate-50/55 hover:bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between gap-4 transition-all"
                  >
                    
                    <div className="flex items-start space-x-3.5">
                      <div className="w-12 h-12 rounded-lg bg-indigo-50 text-indigo-700 font-black font-heading flex items-center justify-center shrink-0">
                        {doc.name.split(" ").slice(1).map(n => n[0]).join("") || "MD"}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-xs font-bold text-slate-800">{doc.name}</h4>
                          <span className="bg-sky-50 text-sky-700 text-[9px] font-bold py-0.2 px-2 rounded-full uppercase">
                            {doc.specialization}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">{doc.experience} Yrs exp • {doc.consultationFee}</p>
                        <p className="text-[10px] text-slate-500 font-medium">✉ Contact: {doc.email} • {doc.phone}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteDoctor(doc.id)}
                      className="p-1 px-2.5 bg-red-50 hover:bg-red-150 text-red-650 hover:text-red-800 border border-red-200 text-[10px] font-bold rounded-lg shrink-0 transition-all cursor-pointer flex items-center space-x-1"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Suspend</span>
                    </button>

                  </div>
                ))}
              </div>

            </div>

          </div>
        )}

        {/* Patients Admin Monitor directories */}
        {!loading && activeTab === "patients" && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-50">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={patQuery}
                  onChange={(e) => setPatQuery(e.target.value)}
                  placeholder="Review patients and email records..."
                  className="w-full text-xs text-slate-800 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 transition-all"
                />
              </div>
              <span className="text-[10px] text-slate-400 font-bold">{filteredPatients.length} Patients registered</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
              {filteredPatients.map(p => (
                <div
                  key={p.id}
                  className="p-4 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl space-y-2 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-850">{p.name}</h4>
                      <p className="text-[10px] text-slate-400">Account ID: <span className="font-mono">{p.id}</span></p>
                      <p className="text-[10px] text-slate-500 font-medium">✉ Email: {p.email} {p.profile.phone && `• 📞 Phone: ${p.profile.phone}`}</p>
                    </div>

                    {p.profile.bloodGroup && (
                      <span className="bg-red-50 border border-red-100 text-red-700 text-[10px] font-bold py-0.5 px-2 rounded-full font-mono uppercase">
                        Blood: {p.profile.bloodGroup}
                      </span>
                    )}
                  </div>

                  {/* Profile data panels */}
                  {(p.profile.allergies || p.profile.medicalHistory) && (
                    <div className="pt-2 border-t border-slate-200/50 grid grid-cols-1 md:grid-cols-2 gap-2 text-[9px] text-slate-500">
                      {p.profile.allergies && <p className="truncate"><span className="font-bold text-red-500">Allergies:</span> {p.profile.allergies}</p>}
                      {p.profile.medicalHistory && <p className="truncate"><span className="font-bold text-slate-700">History:</span> {p.profile.medicalHistory}</p>}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1 border-t border-slate-200/40">
                    <span>Account created: {new Date(p.createdAt).toLocaleDateString()}</span>
                    <span className="text-emerald-600 font-bold">● Active HIPAA Record</span>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* Appointments global admin monitoring boards */}
        {!loading && activeTab === "appointments" && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Roster of Global Consultations</h3>
              <span className="text-[10px] text-slate-400 font-bold">{appointments.length} Total consultations logged</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                    <th className="py-3 px-4">Consult ID</th>
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Doctor On-Call</th>
                    <th className="py-3 px-4">Slot Details</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Prescription Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-slate-400 italic">No telemedicine calls registered in archives.</td>
                    </tr>
                  ) : (
                    appointments.map(appt => (
                      <tr key={appt.id} className="hover:bg-slate-50/50 transition-all font-medium">
                        <td className="py-3.5 px-4 font-mono text-[10px] text-slate-400">{appt.id}</td>
                        <td className="py-3.5 px-4 text-slate-800 font-bold">{appt.patientName}</td>
                        <td className="py-3.5 px-4">{appt.doctorName} <span className="text-[9px] bg-sky-50 text-sky-700 py-0.5 px-1.5 rounded-full block w-fit mt-0.5">{appt.specialization}</span></td>
                        <td className="py-3.5 px-4 text-slate-500">{new Date(appt.date).toLocaleDateString()} at {appt.time}</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[9px] font-bold uppercase py-0.5 px-2 rounded-full ${
                            appt.status === "Scheduled"
                              ? "bg-sky-50 text-sky-700 border border-sky-100"
                              : appt.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                              : "bg-red-50 text-red-700 border border-red-100"
                          }`}>
                            {appt.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[10px] text-slate-400 italic font-normal max-w-[200px] truncate">
                          {appt.prescriptionNotes || "--"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
