export type SkillImportance = 'High' | 'Medium' | 'Low';
export type SkillDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface MissingSkill {
  name: string;
  importance: SkillImportance;
  why: string;
  difficulty: SkillDifficulty;
  learningTime: string;
}

export interface LearningRoadmapStep {
  title: string;
  detail: string;
}

export interface LearningRoadmap {
  skill: string;
  whyNeeded: string;
  steps: LearningRoadmapStep[];
  resources: { label: string; url: string }[];
  practiceSites: string[];
  suggestedProjects: string[];
  interviewQuestions: string[];
  estimatedPrepTime: string;
}

export interface InterviewQuestion {
  question: string;
  answer: string;
}

export interface InterviewSet {
  technical: InterviewQuestion[];
  hr: InterviewQuestion[];
  project: InterviewQuestion[];
  scenario: InterviewQuestion[];
  coding: InterviewQuestion[];
}

export interface SectionCompleteness {
  section: string;
  present: boolean;
  quality: number; // 0-100
  note: string;
}

export interface AnalysisResult {
  atsScore: number;
  skillMatchPct: number;
  keywordMatchPct: number;
  matchingSkills: string[];
  missingTechnicalSkills: MissingSkill[];
  missingSoftSkills: MissingSkill[];
  missingKeywords: string[];
  experienceGap: string;
  educationMatch: string;
  certificationSuggestions: string[];
  projectsMissing: string[];
  formattingScore: number;
  grammarScore: number;
  sectionCompleteness: SectionCompleteness[];
  strengths: string[];
  weaknesses: string[];
  recruiterFeedback: string;
  hiringProbability: number;
  interviewReadiness: number;
  skillRadar: { skill: string; resume: number; job: number }[];
  keywordMatch: { keyword: string; inResume: boolean; weight: number }[];
  learningRoadmaps: LearningRoadmap[];
  resumeSuggestions: {
    betterSummary: string;
    improvedProjectDescriptions: string[];
    actionVerbs: string[];
    atsKeywords: string[];
    formattingImprovements: string[];
    quantifiableAchievements: string[];
    sectionsToAdd: string[];
    sectionsToRemove: string[];
  };
  interviewPrep: InterviewSet;
  optimizedResume: string;
  estimatedTimeToJobReady: string;
  finalRecommendations: string[];
}

export interface AnalysisRecord {
  id: string;
  user_id: string;
  resume_name: string | null;
  resume_text: string;
  job_title: string | null;
  job_description: string;
  result: AnalysisResult;
  ats_score: number;
  created_at: string;
}
