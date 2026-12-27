export interface LessonSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: string;
}

export interface LessonVisualStep {
  label: string;
  detail: string;
}

export interface LessonVisual {
  title: string;
  steps: LessonVisualStep[];
}

export interface LessonExample {
  title: string;
  scenario: string;
  steps: string[];
  answer: string;
}

export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type LessonArchetype = 'incident' | 'construction' | 'comparison' | 'proof' | 'discovery' | 'case';

export interface LessonAnalogy {
  title: string;
  text: string;
}

export interface LessonComparison {
  leftTitle: string;
  rightTitle: string;
  rows: { label: string; left: string; right: string }[];
}

export interface LessonMath {
  title: string;
  expression: string;
  steps: string[];
}

export interface LessonSolved {
  prompt: string;
  steps: string[];
  answer: string;
}

export interface LessonSource {
  title: string;
  url: string;
}

export interface LessonGuide {
  archetype: LessonArchetype;
  summary: string;
  hook: string;
  question: string;
  idea: string;
  analogy: LessonAnalogy;
  realWorld: string;
  misconception: string;
  solved: LessonSolved;
  exam: string;
  labId?: string;
  math?: LessonMath;
  comparison?: LessonComparison;
  sources?: LessonSource[];
}

export interface LessonContent {
  provenance: string;
  intro: string;
  sections: LessonSection[];
  summary?: string;
  archetype?: LessonArchetype;
  hook?: string;
  question?: string;
  analogy?: LessonAnalogy;
  comparison?: LessonComparison;
  math?: LessonMath;
  realWorld?: string;
  misconception?: string;
  solved?: LessonSolved;
  exam?: string;
  labId?: string;
  sources?: LessonSource[];
  visual?: LessonVisual;
  example?: LessonExample;
  quiz?: LessonQuiz;
  takeaways?: string[];
  estimatedMinutes?: number;
  guide?: LessonGuide;
}
