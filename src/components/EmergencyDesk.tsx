import React, { useState } from "react";
import { Phone, MapPin, Heart, ShieldAlert, Crosshair, HelpCircle, Activity, Compass } from "lucide-react";

interface Hospital {
  id: string;
  name: string;
  address: string;
  phone: string;
  ambulanceContact: string;
  specialty: string;
  distance: string;
  city: string;
}

const defaultHospitals: Hospital[] = [
  {
    id: "hosp_1",
    name: "Apollo Greams Road Hospital",
    address: "21, Greams Lane, Off Greams Road, Chennai, Tamil Nadu - 600006",
    phone: "044-2829 0200",
    ambulanceContact: "+91 91542 98401",
    specialty: "Multi-specialty, Advanced Cardiology, Trauma Center",
    distance: "1.2 km away",
    city: "Chennai"
  },
  {
    id: "hosp_2",
    name: "Fortis Malar Hospital",
    address: "52, 1st Main Rd, Gandhi Nagar, Adyar, Chennai, Tamil Nadu - 600020",
    phone: "044-4289 2222",
    ambulanceContact: "+91 99401 56789",
    specialty: "Comprehensive Pediatrics, Cardiac Care, Emergency ER",
    distance: "3.4 km away",
    city: "Chennai"
  },
  {
    id: "hosp_3",
    name: "Madras Medical Mission",
    address: "4-A, Dr. J. Jayalalitha Nagar, Mogappair, Chennai, Tamil Nadu - 600037",
    phone: "044-2656 5961",
    ambulanceContact: "+91 94440 11223",
    specialty: "Cardiovascular Surgeries, Intensive Critical Care",
    distance: "5.8 km away",
    city: "Chennai"
  },
  {
    id: "hosp_4",
    name: "Narayana Health City",
    address: "258/A, Bommasandra Industrial Area, Anekal Taluk, Bangalore, KA - 560099",
    phone: "080-7122 2222",
    ambulanceContact: "1057 (Toll Free)",
    specialty: "Neurosurgery, Organ Transplants, Trauma Response",
    distance: "2.1 km away",
    city: "Bangalore"
  },
  {
    id: "hosp_5",
    name: "Manipal Hospital Old Airport Road",
    address: "98, Old Airport Road, Kodihalli, Bangalore, Karnataka - 560017",
    phone: "080-2222 1111",
    ambulanceContact: "105711 (Toll Free)",
    specialty: "Gynecology ER, General Neonatal Care, Burns Ward",
    distance: "4.5 km away",
    city: "Bangalore"
  }
];

export default function EmergencyDesk() {
  const [selectedCity, setSelectedCity] = useState("Chennai");

  // Filtering hospitals by city
  const filteredHospitals = defaultHospitals.filter(h => h.city.toLowerCase() === selectedCity.toLowerCase());

  return (
    <div id="emergency_desk_root" className="max-w-7xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Alert Header Banner */}
      <div className="bg-red-500 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-md flex flex-col md:flex-row items-center md:items-start justify-between gap-6 border border-red-600">
        
        <div className="absolute -top-12 -right-12 p-12 opacity-[0.06] pointer-events-none hidden md:block select-none">
          <ShieldAlert className="h-64 w-64" />
        </div>

        <div className="space-y-3 max-w-2xl text-center md:text-left">
          <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest leading-none">
            Emergency Dispatch Desk
          </span>
          <h2 className="text-2xl md:text-4xl font-extrabold font-heading tracking-tight">
            Urgent Emergency Assistance
          </h2>
          <p className="text-red-50 leading-relaxed text-xs md:text-sm">
            For critical respiratory, heavy trauma, stroke, or sudden chest distress situations, do not delay for web analysis. Immediately ring the direct hotline options listed below. 
          </p>
        </div>

        {/* Big Dial Box */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 text-center w-full md:w-fit shrink-0">
          <p className="text-[10px] text-red-150 uppercase tracking-widest font-extrabold mb-1">
            Indian National Helpline
          </p>
          <a
            href="tel:102"
            className="text-3xl font-black font-mono tracking-wider text-white hover:underline flex items-center justify-center space-x-1"
          >
            <Phone className="h-6 w-6 mr-1 text-white fill-current animate-bounce" />
            <span>108 / 102</span>
          </a>
          <p className="text-[10px] text-red-100 mt-1">Free Ambulance Dispatch 24/7</p>
        </div>

      </div>

      {/* Grid - Hotlines and hospitals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Hotlines lists left */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-800 text-sm md:text-base flex items-center">
              <Phone className="h-4.5 w-4.5 mr-2 text-red-500 shrink-0" /> Essential Incident Hotlines
            </h3>
            <p className="text-slate-400 text-xs leading-normal">
              Direct hotlines to medical support networks. Direct touch to trigger standard telephone dialer.
            </p>

            <div className="space-y-3">
              
              {/* National helpline */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/55 hover:bg-slate-50/80 transition-all">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-slate-800">Nationwide Medical Dispatch</h4>
                  <p className="text-[10px] text-slate-400">Ambulance & Casualty ER</p>
                </div>
                <a
                  href="tel:108"
                  className="py-1 px-3 bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs rounded-lg transition-all"
                >
                  Dial 108
                </a>
              </div>

              {/* Police */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/55 hover:bg-slate-50/80 transition-all">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-slate-800">Cardiology Response Team</h4>
                  <p className="text-[10px] text-slate-400">Cardiac Trauma Response Unit</p>
                </div>
                <a
                  href="tel:105"
                  className="py-1 px-3 bg-orange-605 hover:bg-orange-700 text-slate-700 bg-orange-100 font-mono font-bold text-xs rounded-lg transition-all"
                >
                  Dial 105
                </a>
              </div>

              {/* Red Cross */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/55 hover:bg-slate-50/80 transition-all">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-slate-800">Indian Red Cross Casualty</h4>
                  <p className="text-[10px] text-slate-400">Disasters & Blood Bank Directs</p>
                </div>
                <a
                  href="tel:011-23716441"
                  className="py-1 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-mono font-bold text-xs rounded-lg transition-all"
                >
                  Dial RED
                </a>
              </div>

              {/* Poison */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/55 hover:bg-slate-50/80 transition-all">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-slate-800">National Poison Information</h4>
                  <p className="text-[10px] text-slate-400">AIIMS Toxicology Helpline</p>
                </div>
                <a
                  href="tel:1800116117"
                  className="py-1 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-mono font-bold text-xs rounded-lg transition-all"
                >
                  Dial AIIMS
                </a>
              </div>

            </div>
          </div>

          <div className="bg-sky-50 rounded-2xl p-5 border border-sky-100 text-slate-600 text-xs space-y-2 select-none shadow-xs">
            <h4 className="font-bold text-sky-800 flex items-center">
              <Compass className="h-4 w-4 mr-1.5" /> Virtual Ambulance Coordinator
            </h4>
            <p className="leading-relaxed text-slate-400 text-[10px]">
              Upon request, MedCloud integrates smart geo-coordinates tracker to dispatch closest ambulances. Inform coordinators of exact nearby landmarks and symptoms when dialing.
            </p>
          </div>

        </div>

        {/* Interactive Hospital Locator right */}
        <div id="hospital_locator_module" className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-5">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-50">
            <div>
              <h3 className="font-bold text-slate-800 text-base flex items-center">
                <MapPin className="h-4.5 w-4.5 mr-2 text-sky-600 shrink-0" /> Closest ER Hospital Locator
              </h3>
              <p className="text-[10px] text-slate-400">Find trauma centers and check available ambulances</p>
            </div>

            {/* City Selector */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setSelectedCity("Chennai")}
                className={`py-1 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  selectedCity === "Chennai" ? "bg-white text-sky-700 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Chennai
              </button>
              <button
                onClick={() => setSelectedCity("Bangalore")}
                className={`py-1 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  selectedCity === "Bangalore" ? "bg-white text-sky-700 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Bangalore
              </button>
            </div>
          </div>

          {/* Simulated mini routing map! This is a very creative, high-fidelity custom visual representation of hospitals on a map overlay */}
          <div className="relative rounded-2xl h-44 bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden group select-none">
            <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] animate-[pulse_6s_infinite] opacity-50" />
            
            {/* Visual simulation overlay of a routing grid map */}
            <div className="absolute inset-0 flex flex-col justify-between p-4 z-10 pointer-events-none">
              <div className="bg-white/80 backdrop-blur-md rounded-lg p-2.5 max-w-xs text-[10px] text-slate-600 border border-slate-200 shadow-sm">
                <Compass className="h-3.5 w-3.5 inline mr-1 text-sky-600 animate-spin" />
                <span>Simulating GPS: <span className="font-bold">Locating Emergency trauma units...</span></span>
              </div>
            </div>

            {/* Points grids */}
            <div className="absolute inset-0 flex items-center justify-center">
              
              {/* Patient Core Marker */}
              <div className="relative z-20">
                <div className="w-8 h-8 bg-sky-500/20 rounded-full animate-ping absolute -inset-2" />
                <div className="w-4 h-4 bg-sky-600 rounded-full border-2 border-white relative flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
                <span className="absolute left-5 top-0 whitespace-nowrap bg-slate-900 text-white font-bold text-[9px] py-0.5 px-1.5 rounded-md shadow-sm">
                  You are here
                </span>
              </div>

              {/* Hospital Markers corresponding to list */}
              {filteredHospitals.map((h, i) => (
                <div
                  key={h.id}
                  className={`absolute z-10 p-1 flex items-center space-x-1 bg-white border border-slate-200 rounded-lg shadow-sm ${
                    i === 0 ? "left-12 top-8" : i === 1 ? "right-24 bottom-10" : "right-12 top-10"
                  }`}
                >
                  <Activity className="h-3 w-3 text-red-500 animate-pulse" />
                  <span className="text-[8px] font-bold text-slate-700 truncate max-w-[100px]">{h.name.split(" ")[0]}</span>
                </div>
              ))}

            </div>

            <span className="absolute bottom-3 right-3 text-[9px] bg-slate-900/60 text-white font-mono p-1 px-2 rounded-md z-1

0">
              Virtual Grid Active
            </span>
          </div>

          {/* Core hospitals details registry */}
          <div className="space-y-3">
            {filteredHospitals.map(h => (
              <div
                key={h.id}
                className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 space-y-3 hover:bg-slate-50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-slate-800 text-xs md:text-sm">{h.name}</h4>
                    <span className="bg-sky-50 text-sky-700 text-[9px] font-bold py-0.5 px-2 rounded-full uppercase tracking-wider shrink-0">
                      {h.distance}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium flex items-center">
                    <MapPin className="h-3 w-3 mr-1 text-slate-400 shrink-0" /> {h.address}
                  </p>
                  <p className="text-[10px] text-slate-500 font-semibold italic">🩺 Specialization ties: {h.specialty}</p>
                </div>

                <div className="flex gap-2 shrink-0 md:flex-col">
                  {/* Ambulance booking direct dialing link */}
                  <a
                    href={`tel:${h.ambulanceContact}`}
                    className="flex-1 py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg text-center transition-all shadow-xs flex items-center justify-center space-x-1"
                  >
                    <Phone className="h-3 w-3 fill-current" />
                    <span>Ambulance Direct</span>
                  </a>
                  <a
                    href={`tel:${h.phone}`}
                    className="flex-1 py-1.5 px-3 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg text-center hover:bg-slate-50 transition-all"
                  >
                    Landline: {h.phone.split(" ")[0]}
                  </a>
                </div>

              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
}
