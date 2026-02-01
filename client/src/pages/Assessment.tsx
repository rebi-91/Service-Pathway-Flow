import { useState, useRef, useEffect } from "react";
import { Layout } from "@/components/ui/Layout";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, AlertTriangle, Stethoscope, Baby, User, ChevronRight, Save, RotateCcw } from "lucide-react";
import { useCreateAssessment } from "@/hooks/use-assessments";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Types for the flow
type Step = "service" | "age" | "flow";
type ServiceType = "uti" | "impetigo";
type AgeBand = "<1 year" | "1-15 years" | "16-64 years" | "65+ years";

interface PathwayNode {
  id: string;
  question: string;
  description?: string;
  options: {
    label: "Yes" | "No" | string;
    nextId?: string; // If undefined, it's an outcome
    outcome?: string; // If present, this option leads to an outcome
    variant?: "default" | "danger" | "safe";
  }[];
}

interface PathwayStep {
  nodeId: string;
  question: string;
  answer: string;
}

// --- DATA: CLINICAL PATHWAYS ---
const PATHWAYS: Record<ServiceType, Record<string, PathwayNode>> = {
  uti: {
    start: {
      id: "start",
      question: "NEWS2 Score / Sepsis Risk?",
      description: "Is the patient showing signs of sepsis or have a high NEWS2 score?",
      options: [
        { label: "Yes", outcome: "Urgent Referral / 999", variant: "danger" },
        { label: "No", nextId: "pyelo" }
      ]
    },
    pyelo: {
      id: "pyelo",
      question: "Signs of Pyelonephritis?",
      description: "Kidney pain, rigors, nausea, vomiting, fever?",
      options: [
        { label: "Yes", outcome: "Urgent Referral", variant: "danger" },
        { label: "No", nextId: "exclusions" }
      ]
    },
    exclusions: {
      id: "exclusions",
      question: "Any Exclusions present?",
      description: "Vaginal discharge, Pregnancy, Catheter, Recurrent UTI?",
      options: [
        { label: "Yes", outcome: "Onward Referral (GP)", variant: "default" },
        { label: "No", nextId: "key_symptoms" }
      ]
    },
    key_symptoms: {
      id: "key_symptoms",
      question: "Key Symptoms Assessment",
      description: "Does patient have: Dysuria, Nocturia, or Cloudy urine?",
      options: [
        { label: "None", outcome: "UTI Less Likely - Self Care", variant: "safe" },
        { label: "1 Symptom", nextId: "other_symptoms" },
        { label: "2+ Symptoms", outcome: "UTI Likely - Offer Nitrofurantoin (3 days)", variant: "safe" }
      ]
    },
    other_symptoms: {
      id: "other_symptoms",
      question: "Other Symptoms?",
      description: "Urgency, Frequency, or Haematuria?",
      options: [
        { label: "Yes", outcome: "UTI Equally Likely - Shared Decision / TARGET resources", variant: "default" },
        { label: "No", outcome: "UTI Less Likely - Self Care", variant: "safe" }
      ]
    }
  },
  impetigo: {
    start: {
      id: "start",
      question: "NEWS2 Score / Sepsis Risk?",
      description: "Is the patient showing signs of sepsis or have a high NEWS2 score?",
      options: [
        { label: "Yes", outcome: "Urgent Referral / 999", variant: "danger" },
        { label: "No", nextId: "immune" }
      ]
    },
    immune: {
      id: "immune",
      question: "Complications or Risk?",
      description: "Immunosuppressed & widespread OR Severe complications?",
      options: [
        { label: "Yes", outcome: "Urgent Referral", variant: "danger" },
        { label: "No", nextId: "progression" }
      ]
    },
    progression: {
      id: "progression",
      question: "Typical Progression?",
      description: "Thin-walled vesicle, golden crust?",
      options: [
        { label: "No", outcome: "Consider Alternative Diagnosis", variant: "default" },
        { label: "Yes", nextId: "lesion_count" }
      ]
    },
    lesion_count: {
      id: "lesion_count",
      question: "Lesion Count / Distribution",
      description: "How many lesions are present?",
      options: [
        { label: "≤ 3 (Localised)", outcome: "Offer Hydrogen peroxide 1% (5 days). 2nd line: Fusidic acid.", variant: "safe" },
        { label: "≥ 4 (Widespread)", outcome: "Offer Flucloxacillin (5 days). Penicillin allergy? Clarithromycin.", variant: "safe" }
      ]
    }
  }
};

export default function AssessmentPage() {
  const [step, setStep] = useState<Step>("service");
  const [service, setService] = useState<ServiceType | null>(null);
  const [ageBand, setAgeBand] = useState<AgeBand | null>(null);
  
  // Flow State
  const [history, setHistory] = useState<PathwayStep[]>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string>("start");
  const [outcome, setOutcome] = useState<string | null>(null);
  
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const createMutation = useCreateAssessment();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when history changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, currentNodeId, outcome]);

  const handleServiceSelect = (s: ServiceType) => {
    setService(s);
    setStep("age");
  };

  const handleAgeSelect = (a: AgeBand) => {
    // Validation Logic
    if (service === "uti" && (a === "<1 year" || a === "1-15 years")) {
      toast({
        title: "Ineligible for Service",
        description: "UTI service is only for women aged 16-64 years.",
        variant: "destructive",
      });
      return;
    }
    if (service === "impetigo" && a === "<1 year") {
      toast({
        title: "Ineligible for Service",
        description: "Impetigo service is for patients > 1 year only.",
        variant: "destructive",
      });
      return;
    }

    setAgeBand(a);
    setStep("flow");
    setHistory([]);
    setCurrentNodeId("start");
    setOutcome(null);
  };

  const handleAnswer = (answerLabel: string, nextId?: string, result?: string) => {
    if (!service) return;

    const currentNode = PATHWAYS[service][currentNodeId];
    
    // Add to history
    setHistory(prev => [...prev, {
      nodeId: currentNodeId,
      question: currentNode.question,
      answer: answerLabel
    }]);

    if (result) {
      setOutcome(result);
      setCurrentNodeId("DONE");
    } else if (nextId) {
      setCurrentNodeId(nextId);
    }
  };

  const handleSave = () => {
    if (!service || !ageBand || !outcome) return;

    createMutation.mutate({
      service,
      ageBand,
      outcome,
      pathway: history,
    }, {
      onSuccess: () => {
        toast({
          title: "Assessment Saved",
          description: "Patient record has been created successfully.",
        });
        setLocation("/history");
      },
      onError: (err) => {
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  const handleReset = () => {
    setStep("service");
    setService(null);
    setAgeBand(null);
    setHistory([]);
    setOutcome(null);
    setCurrentNodeId("start");
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Header Breadcrumb */}
        <div className="flex items-center gap-2 mb-8 text-sm text-muted-foreground">
          <span className={step === "service" ? "text-primary font-bold" : ""}>Service</span>
          <ChevronRight className="w-4 h-4" />
          <span className={step === "age" ? "text-primary font-bold" : ""}>Patient Age</span>
          <ChevronRight className="w-4 h-4" />
          <span className={step === "flow" ? "text-primary font-bold" : ""}>Clinical Assessment</span>
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: SERVICE SELECTION */}
          {step === "service" && (
            <motion.div
              key="service"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <h2 className="text-3xl font-display font-bold">Select Service</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ServiceCard 
                  title="Uncomplicated UTI" 
                  subtitle="Women 16-64 years"
                  icon={Stethoscope} 
                  onClick={() => handleServiceSelect("uti")} 
                />
                <ServiceCard 
                  title="Impetigo" 
                  subtitle="Adults and Children >1 year"
                  icon={AlertTriangle} 
                  onClick={() => handleServiceSelect("impetigo")} 
                />
              </div>
            </motion.div>
          )}

          {/* STEP 2: AGE SELECTION */}
          {step === "age" && (
            <motion.div
              key="age"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button onClick={() => setStep("service")} className="p-2 hover:bg-white/5 rounded-full">
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <h2 className="text-3xl font-display font-bold">Patient Age</h2>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(["<1 year", "1-15 years", "16-64 years", "65+ years"] as AgeBand[]).map((age) => (
                  <button
                    key={age}
                    onClick={() => handleAgeSelect(age)}
                    className="p-6 rounded-2xl bg-card border border-white/10 hover:border-primary/50 hover:bg-white/5 text-left transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      {age.includes("year") && !age.includes("16") ? <Baby className="w-5 h-5 text-blue-400" /> : <User className="w-5 h-5 text-primary" />}
                      <span className="text-lg font-semibold group-hover:text-primary transition-colors">{age}</span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 3: FLOW CHART */}
          {step === "flow" && service && (
            <motion.div
              key="flow"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative min-h-[500px]"
            >
              <div className="flex justify-between items-start mb-6 sticky top-0 bg-background/95 backdrop-blur z-10 py-4 border-b border-white/5">
                <div>
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    {service === "uti" ? "UTI Assessment" : "Impetigo Assessment"}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-normal">{ageBand}</span>
                  </h3>
                </div>
                <button onClick={handleReset} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" /> Restart
                </button>
              </div>

              <div className="space-y-8 pb-32 relative">
                {/* Vertical Line Connector */}
                <div className="absolute left-[19px] top-4 bottom-0 w-[2px] bg-white/10 -z-10" />

                {/* History Items */}
                {history.map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-6"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center shrink-0">
                      <Check className="w-5 h-5" />
                    </div>
                    <div className="bg-card/50 border border-white/5 rounded-xl p-4 w-full opacity-60">
                      <p className="text-sm text-muted-foreground mb-1">{item.question}</p>
                      <p className="text-lg font-semibold text-white">{item.answer}</p>
                    </div>
                  </motion.div>
                ))}

                {/* Current Active Question */}
                {!outcome && currentNodeId !== "DONE" && (
                  <div className="flex gap-6">
                    <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-lg shadow-primary/25 z-10">
                      <span className="font-bold">?</span>
                    </div>
                    
                    <div className="w-full space-y-4">
                      <div className="glass-panel rounded-xl p-6 border-primary/20">
                        <h4 className="text-xl font-bold mb-2">{PATHWAYS[service][currentNodeId].question}</h4>
                        {PATHWAYS[service][currentNodeId].description && (
                          <p className="text-muted-foreground mb-6">{PATHWAYS[service][currentNodeId].description}</p>
                        )}
                        
                        <div className="grid gap-3">
                          {PATHWAYS[service][currentNodeId].options.map((option, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleAnswer(option.label, option.nextId, option.outcome)}
                              className={cn(
                                "w-full p-4 rounded-lg text-left font-medium transition-all duration-200 border",
                                option.variant === "danger" 
                                  ? "bg-red-500/10 border-red-500/20 text-red-200 hover:bg-red-500/20 hover:border-red-500"
                                  : "bg-white/5 border-white/10 hover:bg-primary/10 hover:border-primary text-white"
                              )}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Outcome Result */}
                {outcome && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex gap-6"
                  >
                    <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-green-500/25 z-10">
                      <Check className="w-6 h-6" />
                    </div>
                    
                    <div className="w-full">
                      <div className="bg-gradient-to-br from-green-500/20 to-green-900/20 border border-green-500/30 rounded-xl p-8 text-center space-y-4">
                        <h3 className="text-sm font-bold text-green-400 uppercase tracking-widest">Clinical Recommendation</h3>
                        <p className="text-2xl md:text-3xl font-bold text-white leading-tight">{outcome}</p>
                        
                        <div className="pt-6 flex justify-center">
                          <button
                            onClick={handleSave}
                            disabled={createMutation.isPending}
                            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                          >
                            {createMutation.isPending ? (
                              "Saving Record..."
                            ) : (
                              <>
                                <Save className="w-5 h-5" /> Save to History
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={bottomRef} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

function ServiceCard({ title, subtitle, icon: Icon, onClick }: { title: string, subtitle: string, icon: any, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col items-center justify-center p-8 rounded-2xl bg-card border border-white/10 hover:border-primary hover:bg-white/5 transition-all duration-300 text-center space-y-4 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
    >
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2 group-hover:scale-110 transition-transform">
        <Icon className="w-8 h-8" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>
    </button>
  );
}
