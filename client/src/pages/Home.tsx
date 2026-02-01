import { Link } from "wouter";
import { Layout } from "@/components/ui/Layout";
import { ArrowRight, Activity, ShieldAlert, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <Layout>
      <div className="space-y-8">
        <header className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider"
          >
            NHS Pharmacy First
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-display font-bold text-white tracking-tight"
          >
            Clinical Assessment <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
              Protocol System
            </span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl"
          >
            Start a new patient assessment using standardized clinical pathways. 
            Designed for rapid triage and safe outcome determination.
          </motion.p>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8"
        >
          <Card 
            href="/assessment" 
            title="Start Assessment" 
            icon={Activity} 
            description="Begin a new consultation for UTI or Impetigo."
            action="Start Now"
            variant="primary"
          />
          <Card 
            href="/history" 
            title="Patient History" 
            icon={ClipboardList} 
            description="Review past assessments and outcomes."
            action="View Log"
          />
          <Card 
            href="#" 
            title="Protocols" 
            icon={ShieldAlert} 
            description="View clinical guidelines and exclusions."
            action="Read Docs"
          />
        </motion.div>
      </div>
    </Layout>
  );
}

import { LucideIcon, ClipboardList } from "lucide-react";

function Card({ 
  href, 
  title, 
  description, 
  icon: Icon, 
  action, 
  variant = "default" 
}: { 
  href: string; 
  title: string; 
  description: string; 
  icon: LucideIcon; 
  action: string; 
  variant?: "default" | "primary" 
}) {
  const isPrimary = variant === "primary";
  
  return (
    <Link href={href}>
      <div className={`
        group relative overflow-hidden rounded-3xl p-8 h-full
        transition-all duration-300 hover:-translate-y-1
        ${isPrimary 
          ? 'bg-gradient-to-br from-primary to-blue-600 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/40' 
          : 'bg-card border border-white/10 hover:border-white/20 shadow-lg hover:shadow-xl'
        }
      `}>
        <div className={`
          w-12 h-12 rounded-2xl flex items-center justify-center mb-6
          ${isPrimary ? 'bg-white/20 text-white' : 'bg-white/5 text-primary'}
        `}>
          <Icon className="w-6 h-6" />
        </div>
        
        <h3 className={`text-2xl font-bold mb-3 ${isPrimary ? 'text-white' : 'text-foreground'}`}>
          {title}
        </h3>
        
        <p className={`mb-8 leading-relaxed ${isPrimary ? 'text-blue-50' : 'text-muted-foreground'}`}>
          {description}
        </p>
        
        <div className="flex items-center gap-2 font-semibold">
          <span className={isPrimary ? 'text-white' : 'text-primary'}>{action}</span>
          <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isPrimary ? 'text-white' : 'text-primary'}`} />
        </div>

        {/* Decorative background blur */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-colors" />
      </div>
    </Link>
  );
}
