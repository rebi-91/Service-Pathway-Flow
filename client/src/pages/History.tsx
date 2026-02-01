import { Layout } from "@/components/ui/Layout";
import { useAssessments } from "@/hooks/use-assessments";
import { format } from "date-fns";
import { Search, FileText, Calendar, Filter } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function History() {
  const { data: assessments, isLoading, error } = useAssessments();
  const [filter, setFilter] = useState("");

  const filteredData = assessments?.filter(a => 
    a.outcome.toLowerCase().includes(filter.toLowerCase()) || 
    a.service.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Assessment History</h1>
            <p className="text-muted-foreground">Log of all completed clinical pathways.</p>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Filter outcomes..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-card border border-white/10 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-card/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
            Failed to load history. Please try again.
          </div>
        ) : filteredData?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 opacity-50" />
            </div>
            <p className="text-lg font-medium">No assessments found</p>
            <p>Start a new assessment to see it here.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredData?.map((assessment, i) => (
              <motion.div
                key={assessment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-white/10 rounded-xl p-6 hover:border-primary/30 transition-colors group"
              >
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`
                        px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide
                        ${assessment.service === 'uti' ? 'bg-blue-500/20 text-blue-300' : 'bg-orange-500/20 text-orange-300'}
                      `}>
                        {assessment.service === 'uti' ? 'UTI Protocol' : 'Impetigo Protocol'}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {assessment.createdAt && format(new Date(assessment.createdAt), "dd MMM yyyy HH:mm")}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">
                      {assessment.outcome}
                    </h3>
                    
                    <div className="text-sm text-muted-foreground">
                      Patient Age: {assessment.ageBand}
                    </div>
                  </div>

                  <div className="flex items-end">
                    <button className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                      View Details &rarr;
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
