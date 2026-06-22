import React, { useState, useEffect, useRef } from "react";
import { FileText, UploadCloud, Download, Trash2, Calendar, FileType, CheckCircle, AlertCircle, FileCheck, Search, Database, ExternalLink, HelpCircle } from "lucide-react";
import { apiGet, apiPost, apiDelete } from "../utils/api";
import { MedicalReport } from "../types";

export default function MedicalReportManager() {
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");

  // Uploading report state
  const [uploadName, setUploadName] = useState("");
  const [uploadType, setUploadType] = useState<MedicalReport["type"]>("Prescription");
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; type: string; base64: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  // Focus File View state
  const [activeReportViewer, setActiveReportViewer] = useState<MedicalReport | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await apiGet<{ reports: MedicalReport[] }>("/api/reports");
      setReports(data.reports);
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const fileToGiftBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processSelectedFile(file);
  };

  const processSelectedFile = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setUploadErr("File limits exceeded. Please upload files smaller than 5 MB.");
      return;
    }

    try {
      const base64 = await fileToGiftBase64(file);
      const sizeKB = (file.size / 1024).toFixed(1);
      const sizeFormatted = parseFloat(sizeKB) > 1000 
        ? `${(parseFloat(sizeKB) / 1024).toFixed(1)} MB` 
        : `${sizeKB} KB`;

      setSelectedFile({
        name: file.name,
        size: sizeFormatted,
        type: file.type || "application/pdf",
        base64,
      });
      
      // Prefill Name
      if (!uploadName) {
        // Strip file extension for cleaner name
        setUploadName(file.name.replace(/\.[^/.]+$/, ""));
      }
      setUploadErr(null);
    } catch (err) {
      setUploadErr("Failed reading input file.");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processSelectedFile(file);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !uploadName) {
      setUploadErr("Please select a file and provide the medical record reference label.");
      return;
    }

    setUploading(true);
    setUploadErr(null);
    setUploadMsg(null);

    try {
      const payload = {
        name: uploadName,
        type: uploadType,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type,
        fileData: selectedFile.base64,
      };

      await apiPost<{ message: string; report: MedicalReport }>("/api/reports/upload", payload);
      setUploadMsg("Report saved securely corresponding to S3 standards!");
      
      // Reset upload inputs
      setUploadName("");
      setSelectedFile(null);
      fetchReports();

      setTimeout(() => setUploadMsg(null), 3000);
    } catch (err: any) {
      setUploadErr(err.message || "Failed uploading medical report. Retry again.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteReport = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering card view modal
    if (!confirm("Are you sure you want to permanently delete this secure medical report?")) return;
    try {
      await apiDelete(`/api/reports/${id}`);
      fetchReports();
      if (activeReportViewer?.id === id) {
        setActiveReportViewer(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadReport = (report: MedicalReport, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      // Create element anchor to trigger local browser storage fetch download
      const link = document.createElement("a");
      link.href = report.fileData || "data:text/plain;base64,TWVkQ2xvdWQgRG9jdW1lbnQgRGVtbw==";
      link.download = report.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Downing mock file failed:", err);
    }
  };

  const handleViewReportDetails = async (id: string) => {
    try {
      const data = await apiGet<{ report: MedicalReport }>(`/api/reports/${id}`);
      setActiveReportViewer(data.report);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter reports
  const filteredReports = reports.filter((r) => {
    const s = search.toLowerCase();
    const matchSearch = r.name.toLowerCase().includes(s) || r.fileName.toLowerCase().includes(s);
    const matchType = filterType ? r.type === filterType : true;
    return matchSearch && matchType;
  });

  return (
    <div id="medical_report_root" className="max-w-7xl mx-auto space-y-8">
      
      {/* File Viewer Modal */}
      {activeReportViewer && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full flex flex-col p-6 shadow-xl relative animate-scaleIn">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-sky-600 animate-pulse" />
                <div>
                  <h3 className="font-bold text-slate-800 text-sm md:text-base">{activeReportViewer.name}</h3>
                  <p className="text-[10px] text-slate-400">Classified: <span className="font-bold text-sky-700">{activeReportViewer.type}</span> • Size: {activeReportViewer.fileSize}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveReportViewer(null)}
                className="p-1 text-slate-400 hover:text-slate-800 font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-6 my-4 flex-1 select-none min-h-[220px] flex flex-col justify-between items-center text-center">
              
              <div className="py-6 space-y-2">
                <FileType className="h-14 w-14 text-indigo-500 mx-auto" />
                <h4 className="text-sm font-bold text-slate-700">{activeReportViewer.fileName}</h4>
                <p className="text-[10px] text-slate-400 max-w-sm">
                  Document stored securely in HIPAA-compliant container cloud storage on AWS S3 instances. Click below to retrieve and download file locally.
                </p>
              </div>

              {/* View simulation contents if it is an image etc */}
              {activeReportViewer.fileType?.startsWith("image/") && (
                <div className="max-h-44 overflow-hidden rounded-lg border border-slate-200 shadow-sm mt-1">
                  <img
                    src={activeReportViewer.fileData}
                    alt={activeReportViewer.name}
                    referrerPolicy="no-referrer"
                    className="max-h-44 w-auto object-contain cursor-zoom-in"
                  />
                </div>
              )}

              <div className="w-full pt-4 border-t border-slate-200/40 flex items-center justify-center space-x-3">
                <button
                  onClick={() => handleDownloadReport(activeReportViewer)}
                  className="py-1.5 px-4 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download File</span>
                </button>
                <button
                  onClick={(e) => {
                    handleDeleteReport(activeReportViewer.id, e);
                    setActiveReportViewer(null);
                  }}
                  className="py-1.5 px-4 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete File</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Grid Dashboard structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column - upload box */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Uploader Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            
            <div className="flex items-center justify-between border-b border-slate-50 pb-3 mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Secure Report Depositor</h3>
                <p className="text-[10px] text-slate-400">Stores lab records and active prescriptions</p>
              </div>
              <div className="bg-sky-50 text-sky-700 text-[10px] font-bold py-1 px-2.5 rounded-full flex items-center space-x-1.5">
                <Database className="h-3 w-3" />
                <span>AWS S3 Gateway</span>
              </div>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              
              {/* Drop box */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-2 ${
                  dragging
                    ? "border-sky-500 bg-sky-50/50"
                    : selectedFile
                    ? "border-emerald-300 bg-emerald-50/10 hover:bg-emerald-50/20"
                    : "border-slate-200 hover:bg-slate-50/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  className="hidden"
                />

                {selectedFile ? (
                  <>
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
                      <FileCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-900 truncate max-w-[240px]">
                        {selectedFile.name}
                      </h4>
                      <p className="text-[10px] text-emerald-600 font-medium">{selectedFile.size}</p>
                    </div>
                    <span className="text-[9px] text-sky-700 font-bold bg-sky-50 py-0.5 px-2 rounded-md hover:underline">
                      Tap to replace
                    </span>
                  </>
                ) : (
                  <>
                    <div className="p-3 bg-slate-50 text-slate-400 group-hover:text-slate-600 rounded-full">
                      <UploadCloud className="h-6 w-6 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-700">Drag & Drop report here</h4>
                      <p className="text-[10px] text-slate-400 mt-1">Accepts PDF, JPG, PNG, DOC up to 5MB</p>
                    </div>
                    <span className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 py-1 px-3 rounded-lg font-medium shadow-xs">
                      Select File
                    </span>
                  </>
                )}
              </div>

              {/* Upload Input Fields */}
              <div className="space-y-3 pt-2">
                <div>
                  <label htmlFor="upload_name" className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Document Title Label
                  </label>
                  <input
                    id="upload_name"
                    type="text"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    placeholder="Example: Blood Lipid Profile 2026"
                    className="w-full text-xs text-slate-800 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="upload_type" className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Folder Category
                  </label>
                  <select
                    id="upload_type"
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value as MedicalReport["type"])}
                    className="w-full text-xs text-slate-700 bg-slate-50/50 focus:bg-white border border-slate-200 rounded-xl p-3 cursor-pointer h-11"
                    required
                  >
                    <option value="Prescription">Prescription Slip</option>
                    <option value="Lab Report">Lab & Blood Reports</option>
                    <option value="Medical Record">Generic Medical Records</option>
                  </select>
                </div>
              </div>

              {/* Success alert */}
              {uploadMsg && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl p-3 flex items-center space-x-2 leading-relaxed">
                  <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{uploadMsg}</span>
                </div>
              )}

              {/* Error alert */}
              {uploadErr && (
                <div className="bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl p-3 flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{uploadErr}</span>
                </div>
              )}

              {/* Action Upload */}
              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-sky-600 rounded-full animate-spin"></div>
                    <span>Streaming to AWS S3...</span>
                  </>
                ) : (
                  <span>Deposit Secure Record</span>
                )}
              </button>

            </form>

          </div>

          {/* S3 Storage status mock indicator */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/50 text-slate-600 text-xs space-y-2.5 shadow-xs">
            <h4 className="font-bold text-slate-700 flex items-center">
              <Database className="h-4 w-4 mr-1.5 text-indigo-500" /> HIPAA Security Shield Status
            </h4>
            <div className="space-y-1.5 text-[11px] text-slate-500">
              <p className="flex justify-between"><span>Host Server:</span> <span className="font-bold text-slate-700">AWS Cloud S3</span></p>
              <p className="flex justify-between"><span>Hashing Protocol:</span> <span className="font-mono text-slate-700">AES-256 Encrypted</span></p>
              <p className="flex justify-between"><span>Availability Status:</span> <span className="text-emerald-600 font-bold flex items-center"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" /> ONLINE</span></p>
            </div>
          </div>

        </div>

        {/* Right column - reports directory view */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Header search controls */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center gap-3 justify-between">
            
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents and filenames..."
                className="w-full text-xs text-slate-800 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-4 transition-all"
              />
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => setFilterType("")}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  filterType === ""
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType("Prescription")}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  filterType === "Prescription"
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Prescriptions
              </button>
              <button
                onClick={() => setFilterType("Lab Report")}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  filterType === "Lab Report"
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Lab & Bloods
              </button>
            </div>

          </div>

          {/* Directory listings */}
          <div className="space-y-3">
            {loading ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-10 h-10 border-4 border-slate-100 border-t-sky-600 rounded-full animate-spin mb-3"></div>
                <p className="text-slate-400 text-xs text-center">Syncing S3 document databases...</p>
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
                <FileText className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                <h4 className="text-slate-600 text-xs font-bold">No Records Found</h4>
                <p className="text-slate-400 text-[10px] max-w-sm mx-auto mt-1 leading-normal">
                  No records matching search or file parameters. Deposit medical scans, prescription slips or healthcare records in the depository.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReports.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleViewReportDetails(item.id)}
                    className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-sky-100 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                  >
                    
                    <div>
                      {/* Top folder title */}
                      <div className="flex items-start justify-between">
                        <span className={`text-[8px] uppercase tracking-wider font-bold py-0.5 px-2 rounded-full ${
                          item.type === "Prescription"
                            ? "bg-purple-50 text-purple-700 border border-purple-100"
                            : item.type === "Lab Report"
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                            : "bg-teal-50 text-teal-700 border border-teal-100"
                        }`}>
                          {item.type}
                        </span>
                        
                        <div className="flex items-center space-x-1.5 text-[9px] text-slate-400">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(item.uploadedAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Info items */}
                      <div className="mt-3 flex items-start space-x-3">
                        <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-bold text-slate-800 leading-tight">{item.name}</h4>
                          <p className="text-[10px] text-slate-400 font-medium truncate max-w-[160px] md:max-w-[200px]">{item.fileName}</p>
                          <p className="text-[10px] text-slate-500 font-mono italic">{item.fileSize}</p>
                        </div>
                      </div>
                    </div>

                    {/* Download Trash footer */}
                    <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                      <span className="text-[9px] text-slate-400 flex items-center font-mono">
                        ID: {item.id}
                      </span>
                      
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadReport(item);
                          }}
                          className="p-1 px-2 hover:bg-sky-50 text-sky-600 rounded-md transition-all flex items-center space-x-1"
                          title="Download medical document locally"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" />
                          <span className="text-[9px] font-bold">DL</span>
                        </button>
                        <button
                          onClick={(e) => handleDeleteReport(item.id, e)}
                          className="p-1 px-2 hover:bg-red-50 text-red-500 rounded-md transition-all flex items-center space-x-1"
                          title="Purge medical document"
                        >
                          <Trash2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="text-[9px] font-bold">Del</span>
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick legal check */}
          <div className="bg-slate-100/50 rounded-2xl p-5 border border-slate-200/50 text-slate-600 text-xs space-y-2 select-none">
            <h4 className="font-bold text-slate-600 flex items-center">
              <HelpCircle className="h-4 w-4 mr-1.5 text-indigo-500" /> Depository Best Practices
            </h4>
            <p className="leading-relaxed text-slate-400 text-[10px]">
              Upon uploading, reports are searchable across the admin console. Private medical prescriptions can be easily presented during tele-consultations directly with our doctors.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
