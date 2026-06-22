import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Play, Square, RefreshCw, AlertTriangle, ShieldCheck, HeartPulse, UserCheck, Volume2, VolumeX } from "lucide-react";
import { apiPost } from "../utils/api";
import { DiagnosisResult } from "../types";

// Setup browser Web Speech Recognition safely
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

interface SymptomAnalyzerProps {
  onSelectSpecialist: (specialty: string) => void;
}

export default function SymptomAnalyzer({ onSelectSpecialist }: SymptomAnalyzerProps) {
  const [symptoms, setSymptoms] = useState("");
  const [language, setLanguage] = useState<"English" | "Tamil">("English");
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState<Record<number, boolean>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Initialize browser speech recognition
  useEffect(() => {
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setSymptoms((prev) => (prev ? prev + " " + transcript : transcript));
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error", event.error);
        if (event.error === "not-allowed") {
          setError("Microphone permission denied. Please allow microphrone access in your browser or type manually.");
        } else {
          setError(`Voice input error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      // Cancel speech synthesis upon unmounting
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Sync speech language
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = language === "Tamil" ? "ta-IN" : "en-US";
    }
  }, [language]);

  const toggleListening = () => {
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Please type symptoms manually.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error(err);
        recognitionRef.current?.stop();
        setTimeout(() => recognitionRef.current?.start(), 300);
      }
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setError("Please describe how you are feeling or click the microphone to describe symptoms verbally.");
      return;
    }

    // Stop speaking from previous runs
    stopOralPlayback();

    setLoading(true);
    setError(null);
    setResult(null);
    setIsChecked({});

    try {
      const payload = { symptoms, language };
      const data = await apiPost<DiagnosisResult>("/api/ai/analyze-symptoms", payload);
      setResult(data);
      
      // Auto speak response text
      if (data.speechResponseText) {
        speakOralPlayback(data.speechResponseText, language);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during symptom analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const speakOralPlayback = (text: string, lang: "English" | "Tamil") => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "Tamil" ? "ta-IN" : "en-US";
    
    // Find a matching regional voice if possible
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith(lang === "Tamil" ? "ta" : "en"));
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopOralPlayback = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleReset = () => {
    setSymptoms("");
    setResult(null);
    setError(null);
    setIsChecked({});
    stopOralPlayback();
  };

  const toggleCheck = (idx: number) => {
    setIsChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Map Urgency level to tailwind colors
  const getUrgencyStyles = (level: "Low" | "Medium" | "High" | "Emergency") => {
    switch (level) {
      case "Emergency":
        return {
          banner: "bg-red-50 border-red-200 text-red-800 animate-pulse",
          badge: "bg-red-100 text-red-800",
          icon: <AlertTriangle className="h-6 w-6 text-red-600" />,
          title: "Immediate Medical Care Highly Advised"
        };
      case "High":
        return {
          banner: "bg-orange-50 border-orange-200 text-orange-800",
          badge: "bg-orange-100 text-orange-800",
          icon: <AlertTriangle className="h-6 w-6 text-orange-600" />,
          title: "Timely Clinical Review Recommended"
        };
      case "Medium":
        return {
          banner: "bg-amber-50 border-amber-200 text-amber-800",
          badge: "bg-amber-100 text-amber-800",
          icon: <AlertTriangle className="h-6 w-6 text-amber-600" />,
          title: "Medical Check-up Recommended"
        };
      case "Low":
      default:
        return {
          banner: "bg-sky-50 border-sky-200 text-sky-800",
          badge: "bg-sky-100 text-sky-800",
          icon: <ShieldCheck className="h-6 w-6 text-sky-600" />,
          title: "Self-Care & Mild Observance Advisable"
        };
    }
  };

  const getConfidenceBadge = (prob: "Low" | "Medium" | "High") => {
    switch (prob) {
      case "High":
        return "bg-red-50 border border-red-200 text-red-800 text-xs py-0.5 px-2 rounded-full font-medium inline-block";
      case "Medium":
        return "bg-amber-50 border border-amber-200 text-amber-800 text-xs py-0.5 px-2 rounded-full font-medium inline-block";
      case "Low":
      default:
        return "bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs py-0.5 px-2 rounded-full font-medium inline-block";
    }
  };

  return (
    <div id="symptom_analyzer_root" className="max-w-4xl mx-auto space-y-8">
      {/* Intro Header */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none hidden md:block">
          <HeartPulse className="h-44 w-44 text-sky-600" />
        </div>
        
        <div className="max-w-2xl">
          <span className="bg-sky-50 text-sky-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">AI Clinical Assistant</span>
          <h2 className="text-3xl font-bold font-heading text-slate-800 mt-3 mb-2">Smart AI Symptom Analysis</h2>
          <p className="text-slate-500 leading-relaxed text-sm md:text-base">
            Describe symptoms and experience immediate evaluations, homecare directives, and matches to clinical specialists. Our diagnostic platform utilizes advanced language processing to assist in preliminary healthcare tracking.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Input Console */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold font-heading text-slate-800 mb-4">Provide Symptom Narrative</h3>
            <form onSubmit={handleAnalyze} className="space-y-4">
              
              {/* Language Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Analysis Language / மொழி
                </label>
                <div id="language_select_tabs" className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setLanguage("English")}
                    className={`py-1.5 text-xs font-medium rounded-md transition-all ${
                      language === "English"
                        ? "bg-white text-sky-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    English (US/UK)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("Tamil")}
                    className={`py-1.5 text-xs font-medium rounded-md transition-all ${
                      language === "Tamil"
                        ? "bg-white text-sky-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    தமிழ் (Tamil)
                  </button>
                </div>
              </div>

              {/* Textarea */}
              <div>
                <label htmlFor="symptoms" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Describe how you are feeling
                </label>
                <div className="relative">
                  <textarea
                    id="symptoms"
                    rows={6}
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder={
                      language === "English"
                        ? "Example: I have pain in my lower back radiating to my legs, accompanied by a tingling sensation. It hurts worse when sitting down."
                        : "எடுத்துக்காட்டு: எனக்கு கடந்த இரண்டு நாட்களாக கடுமையான காய்ச்சல் மற்றும் தலைவலி உள்ளது."
                    }
                    className="w-full text-sm border border-slate-200 rounded-xl p-4 pr-12 focus:ring-2 focus:ring-sky-100 focus:border-sky-500 bg-slate-50/50 resize-none transition-all placeholder:text-slate-400"
                  />
                  
                  {/* Voice Button inside textarea */}
                  <button
                    type="button"
                    onClick={toggleListening}
                    title={isListening ? "Stop voice listening" : "Speak your symptoms"}
                    className={`absolute bottom-3 right-3 p-2.5 rounded-full transition-all ${
                      isListening
                        ? "bg-red-500 text-white animate-pulse"
                        : "bg-sky-50 text-sky-600 hover:bg-sky-100"
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Speech Hint */}
              {isListening && (
                <div className="flex items-center space-x-2 bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-700">
                  <div className="flex space-x-1">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <p className="font-medium animate-pulse">
                    {language === "Tamil" ? "மைக் இயக்குகிறது... பேசுங்கள்..." : "Listening speech... Say your symptoms now."}
                  </p>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl p-4 leading-normal">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-2.5 text-center px-4 rounded-xl text-slate-500 bg-slate-100 hover:bg-slate-200 font-medium text-sm transition-all"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-2 py-2.5 px-5 bg-sky-600 hover:bg-sky-700 text-white font-medium text-sm rounded-xl flex items-center justify-center space-x-2 disabled:bg-sky-400 transition-all cursor-pointer shadow-sm"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Evaluating AI...</span>
                    </>
                  ) : (
                    <span>Analyze Symptoms</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Quick Guidance Box */}
          <div className="bg-sky-50/50 rounded-2xl p-5 border border-sky-100 text-slate-600 text-xs space-y-2">
            <h4 className="font-bold text-sky-800 flex items-center">
              <ShieldCheck className="h-4 w-4 mr-1.5" /> Clinician Safety Disclaimer
            </h4>
            <p className="leading-relaxed text-slate-500">
              The recommendations made here are fueled by Artificial Intelligence for primary tracking, triage metrics, and self-care checklists. This platform does not serve as a formal diagnosis. Always seek immediate physical review by qualified physicians for urgent complaints.
            </p>
          </div>
        </div>

        {/* Right Evaluations Panel */}
        <div className="lg:col-span-7 space-y-6">
          {!result && !loading && (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center min-h-[350px]">
              <div className="bg-slate-50 p-4 rounded-full text-slate-300 mb-4">
                <HeartPulse className="h-12 w-12" />
              </div>
              <h3 className="text-lg font-bold font-heading text-slate-700 mb-1">Awaiting Symptoms Input</h3>
              <p className="text-slate-400 text-sm max-w-sm">
                Provide detail feedback of any aches, high temperatures, skin irritations or generic issues on the left console to start our fast clinical assessment module.
              </p>
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center min-h-[350px] space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-sky-100 border-t-sky-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <HeartPulse className="h-6 w-6 text-sky-600 animate-pulse" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-bold font-heading text-slate-700 animate-pulse">Running Clinical Medical Analysis</h3>
                <p className="text-slate-400 text-xs max-w-md mx-auto mt-1 leading-relaxed">
                  Synthesizing complaints using Google Gemini clinical AI reasoning and compiling differential diagnoses profiles, urgency tags, and precautionary checklists.
                </p>
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fadeIn">
              {/* Urgency Alert Card */}
              {(() => {
                const style = getUrgencyStyles(result.urgencyLevel);
                return (
                  <div className={`p-5 rounded-2xl border ${style.banner} flex items-start space-x-4 shadow-sm`}>
                    <div className="p-2 bg-white rounded-xl shadow-xs">{style.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold uppercase tracking-wider">Triage Level:</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider py-0.5 px-2 rounded-full ${style.badge}`}>
                          {result.urgencyLevel}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold font-heading mt-1 text-slate-800">{style.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Evaluated urgency metrics based on symptom inputs. For persistent or breathing complications, bypass web logs for physical emergency rooms.
                      </p>
                    </div>
                  </div>
                );
              })()}

              <div id="ai_analysis_card" className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-6">
                
                {/* Speech Narration Bar */}
                <div className="bg-sky-50/60 rounded-xl p-4 flex items-center justify-between border border-sky-100/50">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${isSpeaking ? "bg-sky-500 text-white animate-bounce" : "bg-sky-100 text-sky-600"}`}>
                      <Volume2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-sky-800">Voice Assistant Response</h4>
                      <p className="text-[10px] text-slate-500 italic truncate max-w-[280px] md:max-w-[360px]">
                        "{result.speechResponseText}"
                      </p>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    {isSpeaking ? (
                      <button
                        onClick={stopOralPlayback}
                        className="py-1 px-3 text-xs bg-slate-200 hover:bg-slate-300 rounded-lg font-medium text-slate-700 transition-all flex items-center space-x-1 cursor-pointer"
                      >
                        <VolumeX className="h-3.5 w-3.5" />
                        <span>Mute</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => speakOralPlayback(result.speechResponseText, language)}
                        className="py-1 px-3 text-xs bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-medium transition-all flex items-center space-x-1 cursor-pointer"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>Listen ({language === "Tamil" ? "தமிழ்" : "Eng"})</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Differential Diagnosis */}
                <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                    <HeartPulse className="h-4 w-4 mr-2 text-indigo-500" /> Possible Conditions
                  </h3>
                  <div className="space-y-4">
                    {result.possibleDiagnosis.map((item, idx) => (
                      <div key={idx} className="p-4 bg-slate-50/80 rounded-xl border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-800 text-sm md:text-base">{item.condition}</h4>
                          <span className={getConfidenceBadge(item.probability)}>
                            Confidence: {item.probability}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-normal">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Precautionary Checklist */}
                <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                    <ShieldCheck className="h-4 w-4 mr-2 text-emerald-500" /> Actionable Home Precautions
                  </h3>
                  <p className="text-[10px] text-slate-400 mb-2">Track your progress below by checking each recommendation:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.precautionaryMeasures.map((measure, idx) => (
                      <div
                        key={idx}
                        onClick={() => toggleCheck(idx)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start space-x-2.5 ${
                          isChecked[idx]
                            ? "bg-emerald-50/50 border-emerald-200 text-slate-500"
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={!!isChecked[idx]}
                          onChange={() => {}} // Swapped via parent click
                          className="mt-0.5 h-3.5 w-3.5 rounded border-gray-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                        />
                        <span className={`text-xs select-none leading-tight ${isChecked[idx] ? "line-through opacity-60" : ""}`}>
                          {measure}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
                    <UserCheck className="h-4 w-4 mr-2 text-sky-500" /> Basic Recommendations
                  </h3>
                  <ul className="space-y-1.5 pl-6 list-disc list-outside text-xs text-slate-600 leading-relaxed">
                    {result.basicRecommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>

                {/* suggested specialist linking */}
                {result.suggestedSpecialists && result.suggestedSpecialists.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Match to Consult Specialists</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Book tele-consultation slots directly with medical specialists matches.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.suggestedSpecialists.map((specialty, idx) => (
                        <button
                          key={idx}
                          onClick={() => onSelectSpecialist(specialty)}
                          className="py-1.5 px-3 bg-sky-50 hover:bg-sky-100 border border-sky-100 text-sky-700 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <span>Consult {specialty}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
