import { assessments, type Assessment, type InsertAssessment } from "@shared/schema";
import { db } from "./db";

export interface IStorage {
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessments(): Promise<Assessment[]>;
}

export class DatabaseStorage implements IStorage {
  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [newAssessment] = await db.insert(assessments).values(assessment).returning();
    return newAssessment;
  }

  async getAssessments(): Promise<Assessment[]> {
    return await db.select().from(assessments).orderBy(assessments.createdAt);
  }
}

export const storage = new DatabaseStorage();
