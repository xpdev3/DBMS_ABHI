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

export interface LessonContent {
  provenance: string;
  intro: string;
  sections: LessonSection[];
  visual?: LessonVisual;
  example?: LessonExample;
  quiz?: LessonQuiz;
  takeaways?: string[];
  estimatedMinutes?: number;
}
