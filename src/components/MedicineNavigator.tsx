import React, { useState, useEffect } from "react";
import { Search, ShoppingBag, ExternalLink, ShieldAlert, BadgeCheck, HelpCircle, Pill, ClipboardList, Info } from "lucide-react";
import { apiGet } from "../utils/api";
import { Medication } from "../types";

export default function MedicineNavigator() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeMedicine, setActiveMedicine] = useState<Medication | null>(null);

  useEffect(() => {
    fetchMedications();
  }, [search, selectedCategory]);

  const fetchMedications = async () => {
    setLoading(true);
    try {
      // Fetch categories once
      if (categories.length === 0) {
        const catData = await apiGet<{ categories: string[] }>("/api/medications/categories");
        setCategories(catData.categories);
      }

      // Fetch matching medication catalogs
      let endpoint = "/api/medications?";
      if (selectedCategory) endpoint += `category=${encodeURIComponent(selectedCategory)}&`;
      if (search) endpoint += `query=${encodeURIComponent(search)}&`;

      const medData = await apiGet<{ medications: Medication[] }>(endpoint);
      setMedications(medData.medications);
      
      // Auto-select first item if none active
      if (medData.medications.length > 0 && !activeMedicine) {
        setActiveMedicine(medData.medications[0]);
      }
    } catch (err) {
      console.error("Failed fetching medication catalogs", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="medicine_navigator_root" className="max-w-7xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Intro branding */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">Online Pharmacy Catalog</span>
          <h2 className="text-2xl font-bold font-heading text-slate-800 mt-2.5 mb-1.5 flex items-center">
            <Pill className="h-6 w-6 mr-2 text-indigo-600 shrink-0" /> Essential Medications Directory
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            Scan commonly prescribed pharmaceutical details, instructions, safety contraindications, and buy medications online through trusted pharmacy dispatch portals.
          </p>
        </div>

        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex items-start space-x-3 max-w-sm">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[10px] text-amber-800 leading-normal">
            <span className="font-bold uppercase tracking-wider block mb-1">Prescription Mandate</span>
            Some formulations listed here require official registered medical practitioner clearances. Consult online doctors in Section 2 to book telehealth calls first.
          </p>
        </div>
      </div>

      {/* Grid view layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column - search directory list */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Filters card */}
          <div className="bg-white p-4 rounded-hidden shadow-sm border border-slate-100 rounded-2xl space-y-3">
            
            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medications by name, criteria, uses..."
                className="w-full text-xs text-slate-800 bg-slate-50/50 hover:bg-slate-50 border border-slate-200 focus:bg-white rounded-xl py-3 pl-10 pr-4 transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                onClick={() => setSelectedCategory("")}
                className={`py-1 px-3 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                  selectedCategory === ""
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                All categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`py-1 px-3 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-slate-900 border-slate-900 text-white"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

          </div>

          {/* Directory medicine listings */}
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {loading ? (
              <p className="text-xs text-slate-400 py-12 text-center animate-pulse">Scanning medical stores...</p>
            ) : medications.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 py-12 text-center border border-slate-100 shadow-sm">
                <Info className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                <h4 className="text-slate-600 text-xs font-bold">No Formulations Listed</h4>
                <p className="text-slate-400 text-[10px] mt-0.5 leading-normal">Try broadening search constraints or select other pharmaceutical directories.</p>
              </div>
            ) : (
              medications.map((med) => (
                <div
                  key={med.id}
                  onClick={() => setActiveMedicine(med)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start space-x-3.5 select-none ${
                    activeMedicine?.id === med.id
                      ? "bg-indigo-50/50 border-indigo-200 shadow-xs"
                      : "bg-white hover:bg-slate-50/80 border-slate-100"
                  }`}
                >
                  <div className={`p-2.5 rounded-lg shrink-0 ${
                    activeMedicine?.id === med.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Pill className="h-5 w-5" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                      {med.category}
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 md:text-sm">{med.name}</h4>
                    <p className="text-[10px] text-slate-400 truncate max-w-[200px] md:max-w-[260px]">{med.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

        {/* Right column - active focused medicine detailed card */}
        <div className="lg:col-span-7">
          {activeMedicine ? (
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-6">
              
              {/* Header block */}
              <div className="border-b border-slate-50 pb-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                      {activeMedicine.category}
                    </span>
                    <h3 className="text-lg md:text-2xl font-bold font-heading text-slate-800 mt-2">
                      {activeMedicine.name}
                    </h3>
                  </div>

                  {/* Orders Pharmacy online */}
                  <a
                    href={activeMedicine.pharmacyLink}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-all shadow-sm shrink-0 cursor-pointer select-none"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" />
                    <span>Order Online at Netmeds</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>

                <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
                  {activeMedicine.description}
                </p>
              </div>

              {/* Usage block */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2.5 flex items-center">
                  <BadgeCheck className="h-4 w-4 mr-1.5 text-emerald-500" /> Prescribed Indications & Usages
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {activeMedicine.usages.map((use, idx) => (
                    <div key={idx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/40 text-xs text-slate-700 font-medium">
                      ✓ {use}
                    </div>
                  ))}
                </div>
              </div>

              {/* Dosage instruction */}
              <div className="bg-indigo-50/30 rounded-xl p-4 border border-indigo-100/50 space-y-1.5">
                <h4 className="text-xs font-bold text-indigo-800 flex items-center">
                  <ClipboardList className="h-4 w-4 mr-1.5 text-indigo-600" /> Standard Usage & Dosage Guidelines
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {activeMedicine.instructions}
                </p>
              </div>

              {/* Precautions lists */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
                  <ShieldAlert className="h-4 w-4 mr-1.5 text-red-500" /> Important Precautionary Safeguards
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-500 leading-normal pl-4 list-disc list-outside">
                  {activeMedicine.precautions?.map((pre, idx) => (
                    <li key={idx}><span className="font-semibold text-slate-700">Caution:</span> {pre}</li>
                  ))}
                </ul>
              </div>

              {/* Side effects */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center">
                  <HelpCircle className="h-4 w-4 mr-1.5 text-slate-400" /> Primary Side-Effects
                </h4>
                <div className="flex flex-wrap gap-2 pt-1 font-medium">
                  {activeMedicine.sideEffects?.map((effect, idx) => (
                    <span key={idx} className="bg-orange-50 border border-orange-100 text-orange-850 text-[10px] py-1 px-3 rounded-lg">
                      ⚠ {effect}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <Pill className="h-10 w-10 text-slate-200 mb-2 animate-bounce" />
              <h4 className="text-slate-600 text-xs font-bold">Select formulation</h4>
              <p className="text-slate-400 text-[10px] max-w-xs mt-0.5">Please touch medicine items on the left roster to populate comprehensive clinical guidelines and orders triggers.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
