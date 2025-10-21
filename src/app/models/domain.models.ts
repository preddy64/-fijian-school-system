// Core domain model interfaces for extended school management features
// These are kept intentionally simple and use optional IDs for localStorage persistence.

export type SchoolType = 'govt' | 'private';

export interface Region {
  id?: string;
  name: string;
  // Simple array of school IDs to avoid nested persistence complexities
  schoolIds: string[];
}

export interface School {
  id?: string;
  name: string;
  regionId: string; // FK to Region
  type: SchoolType;
  studentCount: number;
  committeeMemberIds?: string[]; // Only for private schools
  teacherIds?: string[];
}

export interface CommitteeMember {
  id?: string;
  schoolId: string; // private school
  name: string;
  role: string;
  email?: string;
  phone?: string;
}

export interface Teacher {
  id?: string;
  schoolId: string;
  name: string;
  subjectSpecialty?: string;
  // Govt schools: salaryPaidByGovt = true; Private schools: receivesTeacherGrant = true
  salaryPaidByGovt: boolean;
  receivesTeacherGrant: boolean;
}

export interface CurriculumItem {
  id?: string;
  schoolId: string;
  grade: string; // e.g. 'Year 1', 'Year 2'
  subject: string;
  topic: string;
  objectives: string;
  resources?: string;
}

export interface TeachingScheduleEntry {
  id?: string;
  schoolId: string;
  grade: string;
  week: number; // Week number in term
  day: string; // e.g. 'Monday'
  curriculumItemId?: string; // link to curriculum item
  focus: string; // summary focus for the session
}

export interface LessonPlan {
  id?: string;
  schoolId: string;
  grade: string;
  scheduleEntryId?: string;
  title: string;
  objectives: string;
  activities: string;
  assessmentStrategy?: string;
  resources?: string;
  reflections?: string;
}

export interface AssessmentTemplateDomainCriterion {
  id?: string;
  label: string; // e.g. 'Phonics', 'Comprehension'
  description?: string;
}

export interface AssessmentTemplateDomain {
  id?: string;
  name: string; // e.g. 'Literacy'
  criteria: AssessmentTemplateDomainCriterion[];
}

export interface AssessmentTemplate {
  id?: string;
  schoolId: string;
  name: string;
  grade: string;
  domains: AssessmentTemplateDomain[];
}

export interface AssessmentResultCriterionScore {
  criterionId: string;
  score: number; // e.g. 0-5 scale
  comment?: string;
}

export interface AssessmentResultDomain {
  domainId: string;
  criterionScores: AssessmentResultCriterionScore[];
}

export interface AssessmentResult {
  id?: string;
  templateId: string;
  studentName: string;
  date: string; // ISO date
  domainResults: AssessmentResultDomain[];
}

// Simple utility for generating IDs (could be replaced by UUID library later)
export function genId(prefix: string = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
