export interface NewsArticle {
  id: string;
  title: string;
  media: string;
  date: string;
  summary: string;
  url: string;
  categoryId?: string;
}

export interface AccidentCategory {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  borderClass: string;
  badgeClass: string;
  newsCount: number;
  officialCount: number;
  population?: number;
  ratePer100k?: number;
  description: string;
}

export interface ReflectionPrompt {
  id: string;
  question: string;
  explanation: string;
}

export interface IntuitionOption {
  id: string;
  label: string;
  desc?: string;
}

export interface IntuitionQuestion {
  id: string;
  tag: string;
  prompt: string;
  plainNote?: string;
  options: IntuitionOption[];
  realityFact: string;
}

export interface IntuitionAnswerRecord {
  answers: Record<string, string>;
  confidenceLevel: 1 | 2 | 3;
}

export interface NewsObservation {
  readArticleIds: string[];
}

export interface ResearchCase {
  group?: '國旅交通' | '社會安全' | '生活';
  topic?: TopicData;
  id: string;
  title: string;
  subtitle: string;
  period: string;
  region: string;
  categories: AccidentCategory[];
  newsSampleMeta: {
    source: string;
  };
  officialDataMeta: {
    source: string;
  };
  articles: NewsArticle[];
  reflectionPrompts: ReflectionPrompt[];
  intuitionQuestions?: IntuitionQuestion[];
}

export interface TopicSeries {
  title: string;
  unit: string;
  kind: 'line' | 'bar';
  predictionMaximum?: number;
  trendAxis?: { min: number; max: number; step: number };
  knownFirst?: boolean;
  predictionControl?: 'slider';
  points: { label: string; value: number; note?: string }[];
}

export interface TopicData {
  sources: { title: string; url: string }[];
  series: TopicSeries[];
  supportingSeries?: TopicSeries[];
  scope: string;
  finding: string;
  evidence: string;
  missingEvidence: string;
  limitation: string;
  furtherQuestion: string;
  overclaim: string;
  investigation: string;
  readingPrompt: string;
  correctAnswers: Record<string, string>;
}
