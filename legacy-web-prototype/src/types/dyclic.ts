export type LearnerLevel = 'primaire' | 'moyen' | 'secondaire';
export type ContrastPreset = 'creme' | 'clair' | 'bleu' | 'sombre';
export type FontFamilyChoice = 'Atkinson Hyperlegible' | 'Lexend' | 'OpenDyslexic' | 'System';
export type SyllableVisualMode = 'translucentBoxes' | 'underlines';

export interface ReadingSettings {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  wordSpacing: number;
  fontFamily: FontFamilyChoice;
  contrastPreset: ContrastPreset;
  focusRulerEnabled: boolean;
  learnerLevel: LearnerLevel;
  isOnboardingCompleted: boolean;
  hasCompletedCalibration: boolean;
  syllableColorCount: number;
}

export interface ReadingPalette {
  isDark: boolean;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  primary: string;
  syllableColors: [string, string, string, string];
  silentColor: string;
  mirrorColorB: string;
  mirrorColorD: string;
  mirrorColorP: string;
  mirrorColorQ: string;
}

export const READING_PALETTES: Record<ContrastPreset, ReadingPalette> = {
  creme: {
    isDark: false,
    background: '#F8F7F4',
    surface: '#FFFFFF',
    textPrimary: '#1F2937',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    primary: '#6B5B95',
    syllableColors: ['#1D4ED8', '#6D28D9', '#C2410C', '#0F766E'],
    silentColor: '#94A3B8',
    mirrorColorB: '#2563EB',
    mirrorColorD: '#DC2626',
    mirrorColorP: '#059669',
    mirrorColorQ: '#D97706',
  },
  clair: {
    isDark: false,
    background: '#FFFFFF',
    surface: '#F8FAFC',
    textPrimary: '#000000',
    textSecondary: '#475569',
    border: '#CBD5E1',
    primary: '#4F46E5',
    syllableColors: ['#2563EB', '#7C3AED', '#D97706', '#0D9488'],
    silentColor: '#94A3B8',
    mirrorColorB: '#2563EB',
    mirrorColorD: '#DC2626',
    mirrorColorP: '#059669',
    mirrorColorQ: '#D97706',
  },
  bleu: {
    isDark: false,
    background: '#EFF6FF',
    surface: '#FFFFFF',
    textPrimary: '#1E3A8A',
    textSecondary: '#475569',
    border: '#BFDBFE',
    primary: '#2563EB',
    syllableColors: ['#0D9488', '#7C3AED', '#D97706', '#E11D48'],
    silentColor: '#94A3B8',
    mirrorColorB: '#2563EB',
    mirrorColorD: '#DC2626',
    mirrorColorP: '#059669',
    mirrorColorQ: '#D97706',
  },
  sombre: {
    isDark: true,
    background: '#121826',
    surface: '#1E2638',
    textPrimary: '#F1F5F9',
    textSecondary: '#94A3B8',
    border: '#334155',
    primary: '#A78BFA',
    syllableColors: ['#60A5FA', '#C084FC', '#FBBF24', '#2DD4BF'],
    silentColor: '#64748B',
    mirrorColorB: '#93C5FD',
    mirrorColorD: '#F87171',
    mirrorColorP: '#34D399',
    mirrorColorQ: '#FFB86C',
  },
};

export interface ReadingAidsState {
  showSyllables: boolean;
  showSilentLetters: boolean;
  showMirrorLetters: boolean;
  showComplexSounds: boolean;
  showVowelE: boolean;
  showContextualLetters: boolean;
  syllableVisualMode: SyllableVisualMode;
}

export type DiagnosticLevel = 'none' | 'mild' | 'moderate' | 'severe';

export interface DimensionResult {
  emoji: string;
  name: string;
  score: number;
  level: DiagnosticLevel;
  flags: string[];
}

export interface LearnerProfile {
  diagnosticCompleted: boolean;
  diagnosticSkipped: boolean;
  answers: Record<string, number>;
  b1ReadingFluencyScore: number;
  b2SpellingWritingScore: number;
  b3AuditoryMemoryScore: number;
  b4CognitiveLoadScore: number;
  mirrorLetterConfusion: boolean;
  visualInstability: boolean;
  avoidsOralReading: boolean;
  slowReadingSpeed: boolean;
  poorWordDecoding: boolean;
  needsVisualSpacing: boolean;
  cognitiveFatigueHigh: boolean;
  overwhelmedByText: boolean;
}

export interface InstructionStep {
  stepNumber: number;
  textFr: string;
}

export interface InstructionItem {
  id: string;
  title: string;
  cycle: 'primaire' | 'college' | 'lycee';
  level: string;
  domain: string;
  questionType: 'comprehension' | 'langue' | 'production' | string;
  originalFr: string;
  steps: InstructionStep[];
}

export interface SimplifyWordGloss {
  word: string;
  definitionSimple: string;
}

export interface SimplifyResult {
  id: string;
  cycle: 'primaire' | 'college' | 'lycee';
  originalText: string;
  summary: string;
  simplifiedText: string;
  glosses: SimplifyWordGloss[];
  createdAt: number;
}

export type WritingErrorCategory =
  | 'inversion'
  | 'phonetique'
  | 'regle_lecture'
  | 'grammaire'
  | 'ponctuation';

export interface WritingErrorItem {
  wrongText: string;
  correctedText: string;
  sentenceContext: string;
  category: WritingErrorCategory;
  explanationFr: string;
  tipFr: string;
}

export interface WritingFeedbackResult {
  id: string;
  originalText: string;
  subjectPrompt: string;
  cycle: 'primaire' | 'college' | 'lycee';
  createdAtMs: number;
  encouragementFr: string;
  strengthsFr: string;
  topicRelevanceFr: string;
  correctedFullText: string;
  errors: WritingErrorItem[];
}

export interface ExampleWord {
  word: string;
  highlightIndices: number[];
  note: string;
}

export interface DecodingSubRule {
  soundIpa: string;
  conditionFr: string;
  examples: ExampleWord[];
}

export interface DecodingRule {
  id: string;
  letter: string;
  titleFr: string;
  overviewFr: string;
  subRules: DecodingSubRule[];
}

export type QuizDifficulty = 'decouverte' | 'discrimination' | 'defi';

export interface QuizQuestion {
  ruleId: string;
  difficulty: QuizDifficulty;
  word: string;
  testedLetter: string;
  testedIndices: number[];
  choices: string[];
  correctChoiceIndex: number;
  hintFr: string;
}

export type QuestionType = 'yesNo' | 'frequency' | 'multiChoice';

export interface DiagnosticQuestion {
  id: string;
  text: string;
  type: QuestionType;
  categoryName: string;
  categoryEmoji: string;
  choices?: string[];
}
