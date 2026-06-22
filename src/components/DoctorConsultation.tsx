import React, { useState, useEffect, useRef } from "react";
import { Search, Calendar, Clock, Video, VideoOff, Mic, MicOff, PhoneOff, Send, CheckCircle, XCircle, AlertCircle, Sparkles, SlidersHorizontal, ArrowLeft, ClipboardList, Info, HelpCircle } from "lucide-react";
import { apiGet, apiPost } from "../utils/api";
import { Doctor, Appointment } from "../types";

interface DoctorConsultationProps {
  initialSpecialty?: string;
  onClearSpecialtySelection?: () => void;
  currentUser: { id: string; name: string; role: string } | null;
}

export default function DoctorConsultation({ initialSpecialty, onClearSpecialtySelection, currentUser }: DoctorConsultationProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty || "");
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Appointments mapping state
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(false);

  // Booking wizard flow
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [patientName, setPatientName] = useState(currentUser?.name || "");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingSymptoms, setBookingSymptoms] = useState("");
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Video Room Simulation state
  const [activeCallRoom, setActiveCallRoom] = useState<Appointment | null>(null);
  const [localCamOn, setLocalCamOn] = useState(true);
  const [localMicOn, setLocalMicOn] = useState(true);
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([]);
  const [newMessageText, setNewMessageText] = useState("");
  const [completedNotes, setCompletedNotes] = useState("");
  const [isNotesSaving, setIsNotesSaving] = useState(false);

  // Video element ref to stream real patient webcam if permitted
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  // sync specialty selection from parent
  useEffect(() => {
    if (initialSpecialty) {
      setSelectedSpecialty(initialSpecialty);
    }
  }, [initialSpecialty]);

  // Load doctors & specializations
  useEffect(() => {
    fetchDoctorsAndSpecs();
    if (currentUser) {
      fetchUserAppointments();
    }
  }, [selectedSpecialty, searchQuery]);

  // Handle local camera feed when entering simulation room
  useEffect(() => {
    if (activeCallRoom) {
      // Seed default messages
      setMessages([
        {
          sender: "system",
          text: `Secure tele-health session established. Session ID: ${activeCallRoom.videoRoomId}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        {
          sender: "doctor",
          text: `Hello ${activeCallRoom.patientName}, I am Dr. ${activeCallRoom.doctorName.split(" ").slice(1).join(" ")}. I am reviewing your shared symptom parameters. How can I help you today?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      if (localCamOn) {
        startLocalCamera();
      }
    } else {
      stopLocalCamera();
    }
    return () => {
      stopLocalCamera();
    };
  }, [activeCallRoom]);

  // Monitor toggle webcam
  useEffect(() => {
    if (activeCallRoom) {
      if (localCamOn) {
        startLocalCamera();
      } else {
        stopLocalCamera();
      }
    }
  }, [localCamOn]);

  const fetchDoctorsAndSpecs = async () => {
    setLoadingDocs(true);
    try {
      // Fetch specializations
      const specsData = await apiGet<{ specializations: string[] }>("/api/doctors/specializations");
      setSpecializations(specsData.specializations);

      // Fetch doctors list
      let endpoint = "/api/doctors/search?";
      if (selectedSpecialty) endpoint += `specialization=${encodeURIComponent(selectedSpecialty)}&`;
      if (searchQuery) endpoint += `query=${encodeURIComponent(searchQuery)}&`;
      
      const docsData = await apiGet<{ doctors: Doctor[] }>(endpoint);
      setDoctors(docsData.doctors);
    } catch (err) {
      console.error("Failed to load doctor listings", err);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchUserAppointments = async () => {
    setLoadingAppts(true);
    try {
      const data = await apiGet<{ appointments: Appointment[] }>("/api/appointments");
      setAppointments(data.appointments);
    } catch (err) {
      console.error("Failed to fetch user list of appointments", err);
    } finally {
      setLoadingAppts(false);
    }
  };

  const startLocalCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      }
    } catch (err) {
      console.warn("Camera hardware access denied or not accessible inside sandbox context:", err);
    }
  };

  const stopLocalCamera = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoctor || !bookingDate || !bookingTime || !patientName) {
      setBookingError("Please provide patient name, appointment date, and hours slot.");
      return;
    }

    setIsBookingSubmitting(true);
    setBookingError(null);
    setBookingMessage(null);

    try {
      const payload = {
        doctorId: bookingDoctor.id,
        date: bookingDate,
        time: bookingTime,
        patientName,
        symptoms: bookingSymptoms,
      };

      const data = await apiPost<{ message: string; appointment: Appointment }>("/api/appointments/book", payload);
      setBookingMessage(data.message);
      fetchUserAppointments();
      
      // Auto clear booking wizard after delay
      setTimeout(() => {
        setBookingDoctor(null);
        setBookingDate("");
        setBookingTime("");
        setBookingSymptoms("");
        setBookingMessage(null);
      }, 3500);

    } catch (err: any) {
      setBookingError(err.message || "Failed booking appointment. Let's fix and retry.");
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this online consultation?")) return;
    try {
      await apiPost(`/api/appointments/cancel/${id}`, {});
      fetchUserAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendChatMessage = () => {
    if (!newMessageText.trim() || !activeCallRoom) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: "patient", text: newMessageText.trim(), time: timeStr };
    
    setMessages((prev) => [...prev, userMsg]);
    setNewMessageText("");

    // Simulate comforting responses based on key trigger terms
    setTimeout(() => {
      let docResponse = "I have noted your concern down. We will compile the prescription report details shortly.";
      if (newMessageText.toLowerCase().includes("pain") || newMessageText.toLowerCase().includes("hurt")) {
        docResponse = "If your discomfort becomes severe, you may take 1 dose of Paracetamol as specified in the recommendations panel. Try to rest static.";
      } else if (newMessageText.toLowerCase().includes("fever") || newMessageText.toLowerCase().includes("cold")) {
        docResponse = "Make sure you stay fully hydrated. I'm adding standard antacids and symptom blockers to your medical summary list.";
      } else if (newMessageText.toLowerCase().includes("hello") || newMessageText.toLowerCase().includes("hi")) {
        docResponse = "Hello, yes I am reviewing your medical history file right now. Let's list some remedies.";
      }

      setMessages((prev) => [...prev, { sender: "doctor", text: docResponse, time: timeStr }]);
    }, 1500);
  };

  const handleCompleteCall = async () => {
    if (!activeCallRoom) return;
    setIsNotesSaving(true);
    try {
      const payload = { prescriptionNotes: completedNotes || "Advised standard antipyretics and home rest. Take fluids regularly." };
      await apiPost(`/api/appointments/complete/${activeCallRoom.id}`, payload);
      fetchUserAppointments();
      setActiveCallRoom(null);
      setCompletedNotes("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsNotesSaving(false);
    }
  };

  const getDayLabel = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="doctor_consultation_root" className="space-y-8 max-w-7xl mx-auto">
      
      {/* Immersive Video Consult Simul Room */}
      {activeCallRoom && (
        <div className="fixed inset-0 bg-slate-900 z-50 overflow-hidden flex flex-col animate-fadeIn">
          
          {/* Header */}
          <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-500/10 text-red-400 rounded-lg animate-pulse">
                <Video className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-white font-bold font-heading text-sm md:text-base">
                  Tele-Health Consultation Channel
                </h3>
                <p className="text-slate-400 text-xs flex items-center space-x-2">
                  <span>Connected with: <span className="font-semibold text-slate-200">{activeCallRoom.doctorName}</span> ({activeCallRoom.specialization})</span>
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full inline-block animate-ping"></span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-[10px] bg-slate-800 text-slate-300 py-1 px-2.5 rounded-full font-mono uppercase">
                Room ID: {activeCallRoom.videoRoomId}
              </span>
              <button
                onClick={() => {
                  stopLocalCamera();
                  setActiveCallRoom(null);
                }}
                className="p-1 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Minimize</span>
              </button>
            </div>
          </div>

          {/* Main Video Arena */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-slate-950">
            
            {/* Dr Stream and Patient Cam Grid */}
            <div className="lg:col-span-8 p-4 md:p-6 flex flex-col justify-between relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 items-center justify-center max-w-4xl mx-auto w-full">
                {/* Doctor Feed Screen */}
                <div className="relative rounded-2xl overflow-hidden bg-slate-850 aspect-video border border-slate-800 shadow-xl group">
                  <div className="absolute inset-0 bg-radial from-slate-900/10 to-slate-950/80 z-10" />
                  
                  {/* Mock Doctor Video Stream */}
                  <img
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600"
                    alt="Doctor Live Profile"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale-xs"
                  />
                  
                  <div className="absolute top-4 left-4 z-20 bg-slate-950/70 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white font-medium border border-slate-700 flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse" />
                    <span>Live Dr. View (Simulation)</span>
                  </div>

                  <div className="absolute bottom-4 left-4 z-20">
                    <h4 className="text-white text-sm font-bold font-heading">{activeCallRoom.doctorName}</h4>
                    <p className="text-slate-400 text-xs">Consulting Cardiologist & General MD</p>
                  </div>
                </div>

                {/* Patient Camera Screen */}
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video border border-slate-800 shadow-xl flex items-center justify-center">
                  {localCamOn ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  ) : (
                    <div className="text-center p-4">
                      <div className="p-3 bg-slate-800 text-slate-5 w-fit rounded-full mx-auto mb-2">
                        <VideoOff className="h-6 w-6" />
                      </div>
                      <p className="text-slate-400 text-xs font-semibold">Video stream halted</p>
                    </div>
                  )}

                  <div className="absolute top-4 left-4 z-20 bg-slate-950/70 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white font-medium border border-slate-700 flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    <span>Your Stream (In-Browser)</span>
                  </div>

                  <div className="absolute bottom-4 left-4 z-20">
                    <h4 className="text-white text-xs font-bold">{activeCallRoom.patientName} (Patient)</h4>
                  </div>
                </div>
              </div>

              {/* Call Controls Bar */}
              <div id="call_controls_bar" className="flex items-center justify-center space-x-4 bg-slate-950/80 border border-slate-800 py-3.5 px-6 rounded-2xl max-w-lg mx-auto w-full mt-4 backdrop-blur-md">
                <button
                  onClick={() => setLocalMicOn(!localMicOn)}
                  className={`p-3 rounded-full transition-all cursor-pointer ${
                    localMicOn ? "bg-slate-800 hover:bg-slate-700 text-sky-400" : "bg-red-500/20 hover:bg-red-500/30 text-red-500 border border-red-500/30"
                  }`}
                  title={localMicOn ? "Mute Microphone" : "Unmute Microphone"}
                >
                  {localMicOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                </button>
                <button
                  onClick={() => setLocalCamOn(!localCamOn)}
                  className={`p-3 rounded-full transition-all cursor-pointer ${
                    localCamOn ? "bg-slate-800 hover:bg-slate-700 text-sky-400" : "bg-red-500/20 hover:bg-red-500/30 text-red-500 border border-red-500/30"
                  }`}
                  title={localCamOn ? "Turn Camera Off" : "Turn Camera On"}
                >
                  {localCamOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                </button>

                <div className="w-[1px] h-6 bg-slate-800" />

                {/* Patient / doctor role complete button */}
                <button
                  onClick={handleCompleteCall}
                  disabled={isNotesSaving}
                  className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Complete Consultation</span>
                </button>

                <button
                  onClick={() => {
                    stopLocalCamera();
                    setActiveCallRoom(null);
                  }}
                  className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full transition-all cursor-pointer"
                  title="Hang Up Consultation"
                >
                  <PhoneOff className="h-5 w-5" />
                </button>
              </div>

            </div>

            {/* Interactive Side drawer - Chat & Diagnosis notes */}
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-850 flex flex-col h-[350px] lg:h-full bg-slate-900">
              
              {/* Doctor Notes & Simulated Prescriber - Crucial for demo */}
              <div className="p-4 border-b border-slate-850 bg-slate-950/40">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center">
                  <ClipboardList className="h-4 w-4 mr-1.5 text-sky-400" /> Prescriptions & Consultation Notes
                </h4>
                <p className="text-[10px] text-slate-500 mb-2 leading-relaxed">
                  Provide custom medicine dosage advice below or simulate doctor instructions. This wraps into the patient's record profile upon completion.
                </p>
                <textarea
                  rows={3}
                  value={completedNotes}
                  onChange={(e) => setCompletedNotes(e.target.value)}
                  placeholder="Example: Paracetamol 500mg (1-0-1) for 3 days. Complete bed rest advised, track core body temperature daily."
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-3 focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-300"
                />
              </div>

              {/* Chat Title */}
              <div className="bg-slate-950/20 px-4 py-2 border-b border-slate-850 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Patient - Doctor Chat logs</span>
                <span className="h-2 w-2 bg-emerald-400 rounded-full inline-block" />
              </div>

              {/* Chat logs messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col justify-end">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`max-w-[85%] rounded-2xl p-3 text-xs leading-normal ${
                      m.sender === "patient"
                        ? "bg-sky-600 text-white ml-auto rounded-tr-none"
                        : m.sender === "doctor"
                        ? "bg-slate-800 text-slate-100 rounded-tl-none border border-slate-755"
                        : "bg-slate-950/60 text-slate-400 text-[10px] py-1 px-2 mx-auto rounded-md shadow-xs max-w-full text-center font-mono"
                    }`}
                  >
                    {m.sender !== "system" && (
                      <div className="flex items-center justify-between mb-0.5 text-[9px] opacity-60">
                        <span className="font-bold">{m.sender === "patient" ? "You" : m.sender === "doctor" ? "Doctor" : ""}</span>
                        <span>{m.time}</span>
                      </div>
                    )}
                    <span className="whitespace-pre-wrap">{m.text}</span>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <div className="p-4 bg-slate-950 border-t border-slate-850 flex items-center space-x-2">
                <input
                  type="text"
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                  placeholder="Type symptoms or remedies here..."
                  className="flex-1 text-xs bg-slate-900 border border-slate-800 rounded-xl p-2.5 px-3.5 focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-300"
                />
                <button
                  onClick={handleSendChatMessage}
                  className="p-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl transition-all cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* Main consultation viewport structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left list Panel - Doctor search filters */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Header & filters */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold font-heading text-slate-800">Online Medical Consultants</h3>
                <p className="text-xs text-slate-500 mt-0.5">Tele-medicine consultations with top verified healthcare providers</p>
              </div>
              
              {/* Reset selected filter bubble info */}
              {selectedSpecialty && (
                <div className="bg-sky-50 px-3.5 py-1.5 rounded-xl text-sky-700 border border-sky-100 text-xs flex items-center space-x-2">
                  <span>Filtered: <span className="font-bold">{selectedSpecialty}</span></span>
                  <button
                    onClick={() => {
                      setSelectedSpecialty("");
                      if (onClearSpecialtySelection) onClearSpecialtySelection();
                    }}
                    className="hover:text-sky-950 font-bold ml-1 hover:underline"
                  >
                    Clear Filter
                  </button>
                </div>
              )}
            </div>

            {/* Filters inputs row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
              <div className="md:col-span-7 relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctors by name, specialization, keywords..."
                  className="w-full text-xs text-slate-800 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-4 transition-all"
                />
              </div>

              {/* Specialty filter drop-down */}
              <div className="md:col-span-5">
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full text-xs text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl py-3 px-3 transition-all cursor-pointer"
                >
                  <option value="">-- All Specializations --</option>
                  {specializations.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

          </div>

          {/* Doctor Cards listings */}
          <div className="space-y-4">
            {loadingDocs ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-10 h-10 border-4 border-sky-100 border-t-sky-600 rounded-full animate-spin mb-3"></div>
                <p className="text-slate-400 text-xs">Fetching healthcare clinicians roster...</p>
              </div>
            ) : doctors.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
                <Info className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h4 className="font-bold text-slate-700 text-sm md:text-base">No Matching Doctors Found</h4>
                <p className="text-slate-400 text-xs max-w-sm mx-auto mt-1 leading-relaxed">
                  No clinic specialists conform to "{searchQuery || selectedSpecialty}". Try broadening search terms or resetting specialization tags.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {doctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-sky-100 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="flex items-start space-x-4">
                      {/* Doctor avatar */}
                      <div className="relative">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100">
                          <img
                            src={
                              doc.id === "doc_1"
                                ? "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=120"
                                : doc.id === "doc_2"
                                ? "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=120"
                                : doc.id === "doc_4"
                                ? "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=120"
                                : "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=120"
                            }
                            alt={doc.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="absolute -bottom-1 -right-1 bg-yellow-400 text-[10px] text-white font-bold py-0.5 px-1.5 rounded-full shadow-xs flex items-center space-x-0.5">
                          <span>★</span>
                          <span>{doc.rating}</span>
                        </span>
                      </div>

                      {/* Info details */}
                      <div className="space-y-0.5">
                        <span className="bg-sky-50 text-sky-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                          {doc.specialization}
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm md:text-base">{doc.name}</h4>
                        <p className="text-slate-400 text-xs font-medium">{doc.experience} Years active experience</p>
                        
                        <div className="pt-2 text-[11px] text-slate-500 space-y-0.5">
                          <p>🩺 Consultation fee: <span className="text-slate-700 font-bold">{doc.consultationFee}</span></p>
                          <p>📞 Contact: <span className="text-slate-700 font-medium">{doc.phone}</span></p>
                        </div>
                      </div>
                    </div>

                    {/* Booking footer card action */}
                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {doc.availableDays.slice(0, 3).map((day) => (
                          <span key={day} className="text-[9px] bg-slate-50 text-slate-500 py-0.5 px-1.5 rounded-md">
                            {day}
                          </span>
                        ))}
                        {doc.availableDays.length > 3 && (
                          <span className="text-[9px] text-slate-400 py-0.5 font-bold">+{doc.availableDays.length - 3}</span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => {
                          setBookingDoctor(doc);
                          setBookingMessage(null);
                        }}
                        className="py-1.5 px-3 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg transition-all shadow-xs cursor-pointer select-none"
                      >
                        Book Appointment
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right booked appointments tracker panel */}
        <div className="lg:col-span-4 space-y-6">

          {/* Book Appointment Wizard Floating Modal/Card */}
          {bookingDoctor && (
            <div className="bg-white rounded-2xl p-6 shadow-md border border-sky-100 space-y-4 animate-slideDown">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Consultation Scheduler</h4>
                  <p className="text-[10px] text-slate-400">Scheduling with <span className="text-sky-700 font-bold">{bookingDoctor.name}</span></p>
                </div>
                <button
                  onClick={() => setBookingDoctor(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 font-bold text-xs"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleBookSubmit} className="space-y-3.5">
                
                {/* Patient field */}
                <div>
                  <label htmlFor="patient_name" className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Patient Name
                  </label>
                  <input
                    id="patient_name"
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Enter patient's full name"
                    className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-xl p-3 focus:bg-white"
                    required
                  />
                </div>

                {/* Date / Time Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="booking_date" className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                      Choose Date
                    </label>
                    <input
                      id="booking_date"
                      type="date"
                      value={bookingDate}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-xl p-3 focus:bg-white cursor-pointer"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="booking_time" className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                      Choose Slot
                    </label>
                    <select
                      id="booking_time"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-xl p-3 focus:bg-white cursor-pointer h-11"
                      required
                    >
                      <option value="">-- Slots --</option>
                      {bookingDoctor.availableSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Complaint comments */}
                <div>
                  <label htmlFor="booking_symptoms" className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Primary Symptom / Complaint Description
                  </label>
                  <textarea
                    id="booking_symptoms"
                    rows={2}
                    value={bookingSymptoms}
                    onChange={(e) => setBookingSymptoms(e.target.value)}
                    placeholder="Describe specific questions, aches or parameters..."
                    className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-xl p-3 focus:bg-white resize-none"
                  />
                </div>

                {/* Succes alert */}
                {bookingMessage && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl p-3 flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{bookingMessage}</span>
                  </div>
                )}

                {/* Error alert */}
                {bookingError && (
                  <div className="bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl p-3 flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                    <span>{bookingError}</span>
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isBookingSubmitting}
                  className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer disabled:bg-sky-400"
                >
                  {isBookingSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Scheduling slot...</span>
                    </>
                  ) : (
                    <span>Confirm Book Slot</span>
                  )}
                </button>

              </form>
            </div>
          )}

          {/* Booked Appointments Track Tracker */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center">
                <Calendar className="h-4.5 w-4.5 mr-2 text-sky-600" /> Tele-Consultation Schedule
              </h3>
              <span className="bg-slate-100 text-slate-600 text-[10px] font-bold py-0.5 px-2 rounded-full font-mono">
                {appointments.length} Total
              </span>
            </div>

            {loadingAppts ? (
              <p className="text-slate-400 text-xs text-center py-6 animate-pulse">Syncing patient roster...</p>
            ) : appointments.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                <h4 className="text-slate-600 text-xs font-semibold">No Booked Appointments Yet</h4>
                <p className="text-slate-400 text-[10px] max-w-xs mx-auto mt-1 leading-normal">
                  Configure specialities or find online doctors above to schedule consultation rooms immediately.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="p-4 rounded-xl border border-slate-50 bg-slate-50/50 space-y-3 hover:bg-slate-50 transition-all flex flex-col justify-between"
                  >
                    
                    <div>
                      {/* Top status */}
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-bold uppercase tracking-wider py-0.5 px-2 rounded-full ${
                          appt.status === "Scheduled"
                            ? "bg-sky-50 text-sky-700 border border-sky-100"
                            : appt.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-red-50 text-red-700 border border-red-100"
                        }`}>
                          {appt.status}
                        </span>
                        
                        <span className="text-[10px] text-slate-400 font-medium">
                          {getDayLabel(appt.date)}
                        </span>
                      </div>

                      {/* Name Details */}
                      <div className="mt-2 space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800">{appt.doctorName}</h4>
                        <p className="text-[10px] text-slate-500">{appt.specialization} specialist</p>
                        <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 mt-1">
                          <Clock className="h-3 w-3 text-slate-400" />
                          <span>Slot: <span className="font-bold text-slate-600">{appt.time}</span></span>
                        </div>
                      </div>

                      {/* Complaint tags */}
                      <div className="mt-2 bg-white rounded-lg p-2.5 border border-slate-100">
                        <p className="text-[10px] text-slate-400"><span className="font-bold">Patient:</span> {appt.patientName}</p>
                        <p className="text-[10px] text-slate-500 italic mt-0.5 truncate">"{appt.symptoms}"</p>
                      </div>

                      {/* Prescriptions and notes drawer if Completed! */}
                      {appt.status === "Completed" && appt.prescriptionNotes && (
                        <div className="mt-2 bg-emerald-50/40 rounded-lg p-2.5 border border-emerald-100">
                          <p className="text-[10px] text-emerald-800 font-bold uppercase tracking-wide flex items-center">
                            <Sparkles className="h-3 w-3 mr-1 text-emerald-600" /> Digital Prescription
                          </p>
                          <p className="text-[10px] text-slate-600 font-medium mt-0.5 leading-relaxed">
                            {appt.prescriptionNotes}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Actions panel */}
                    {appt.status === "Scheduled" && (
                      <div id="appt_actions_wrapper" className="pt-2 border-t border-slate-200/40 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleCancelAppointment(appt.id)}
                          className="py-1 px-2.5 rounded-lg text-[10px] text-slate-500 hover:text-red-700 bg-white hover:bg-red-50 border border-slate-200 transition-all font-semibold"
                        >
                          Cancel Appointment
                        </button>
                        
                        <button
                          onClick={() => setActiveCallRoom(appt)}
                          className="py-1 px-2.5 rounded-lg text-[10px] text-white hover:bg-sky-700 bg-sky-600 flex items-center justify-center space-x-1 font-bold transition-all shadow-xs cursor-pointer"
                        >
                          <Video className="h-3 w-3 shrink-0" />
                          <span>Join Video Consult</span>
                        </button>
                      </div>
                    )}

                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Quick tips */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/50 space-y-2 text-slate-500 text-xs">
            <h4 className="font-bold text-slate-700 flex items-center">
              <HelpCircle className="h-4 w-4 mr-1.5 text-indigo-500" /> Telemedicine Quick Tips
            </h4>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[10px] leading-relaxed">
              <li>Test your microphone and webcam permissions prior to consultation room.</li>
              <li>Write down current body temperatures, food allergy tables or symptoms before clinician calls.</li>
              <li>Upon complete, medications will match into online pharmacy panels automatically.</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
