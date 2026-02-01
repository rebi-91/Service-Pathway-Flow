import { pgTable, text, serial, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  service: text("service").notNull(), // 'uti' or 'impetigo'
  ageBand: text("age_band").notNull(),
  outcome: text("outcome").notNull(), // The final recommendation
  pathway: jsonb("pathway").notNull(), // The questions asked and answers given
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertAssessmentSchema = createInsertSchema(assessments).omit({ 
  id: true, 
  createdAt: true 
});

// === TYPES ===
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;

// API Types
export type CreateAssessmentRequest = InsertAssessment;
export type AssessmentResponse = Assessment;
