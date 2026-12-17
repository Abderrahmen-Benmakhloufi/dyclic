import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  READING_PALETTES,
  type ContrastPreset,
  type DiagnosticLevel,
  type DimensionResult,
  type InstructionItem,
  type LearnerLevel,
  type LearnerProfile,
  type ReadingAidsState,
  type ReadingPalette,
  type ReadingSettings,
  type SimplifyResult,
  type WritingFeedbackResult,
} from '../types/dyclic';

export type NavTab = 'home' | 'reading_hub' | 'listening_hub' | 'writing_hub' | 'profile';

export type ScreenRoute =
  | { name: 'tabs'; tab: NavTab }
  | { name: 'reading_support'; initialText?: string }
  | { name: 'reading_calibration' }
  | { name: 'tts'; initialText?: string }
  | { name: 'simplify'; initialText?: string }
  | { name: 'instructions_ai'; initialPrompt?: string }
  | { name: 'instructions_bank' }
  | { name: 'writing'; initialSubject?: string }
  | { name: 'decoding' }
  | { name: 'decoding_quiz'; ruleId?: string }
  | { name: 'diagnostic' }
  | { name: 'about' };

const DEFAULT_SETTINGS: ReadingSettings = {
  fontSize: 18,
  lineHeight: 1.6,
  letterSpacing: 0.5,
  wordSpacing: 1.5,
  fontFamily: 'Atkinson Hyperlegible',
  contrastPreset: 'creme',
  focusRulerEnabled: false,
  learnerLevel: 'moyen',
  isOnboardingCompleted: true,
  hasCompletedCalibration: false,
  syllableColorCount: 3,
};

const DEFAULT_AIDS: ReadingAidsState = {
  showSyllables: true,
  showSilentLetters: false,
  showMirrorLetters: false,
  showComplexSounds: false,
  showVowelE: false,
  showContextualLetters: false,
  syllableVisualMode: 'translucentBoxes',
};

const BALANCED_PROFILE: LearnerProfile = {
  diagnosticCompleted: false,
  diagnosticSkipped: true,
  answers: {},
  b1ReadingFluencyScore: 30,
  b2SpellingWritingScore: 30,
  b3AuditoryMemoryScore: 30,
  b4CognitiveLoadScore: 30,
  mirrorLetterConfusion: false,
  visualInstability: false,
  avoidsOralReading: false,
  slowReadingSpeed: false,
  poorWordDecoding: false,
  needsVisualSpacing: false,
  cognitiveFatigueHigh: false,
  overwhelmedByText: false,
};

const STORAGE_KEYS = {
  settings: 'dyclic_reading_settings_v1',
  aids: 'dyclic_reading_aids_v1',
  profile: 'dyclic_learner_profile_v1',
  simplifyHistory: 'dyclic_simplify_history_v1',
  instructionHistory: 'dyclic_instruction_history_v1',
  writingHistory: 'dyclic_writing_history_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function readArrayStorage<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function computeProfileFromAnswers(answers: Record<string, number>): LearnerProfile {
  const q = (key: string) => answers[key] ?? 0;
  const b1Max = 30;
  const b1Raw =
    q('q1') + q('q5') + q('q6') + q('q7') + q('q8') + q('q10') +
    q('q11') + q('q13') + q('q14') + q('q17') + q('q18') + q('q19');
  const b2Max = 14;
  const b2Raw = q('q9') + q('q16') + q('q20') + q('q22');
  const b3Max = 12;
  const b3Raw = q('q4') + q('q15') + q('q23');
  const b4Max = 24;
  const b4Raw =
    q('q2') + q('q3') + q('q12') + q('q17') + q('q18') + q('q23') + q('q24');

  const pct = (raw: number, max: number) => Math.max(0, Math.min(100, Math.round((raw / max) * 100)));

  return {
    diagnosticCompleted: true,
    diagnosticSkipped: false,
    answers,
    b1ReadingFluencyScore: pct(b1Raw, b1Max),
    b2SpellingWritingScore: pct(b2Raw, b2Max),
    b3AuditoryMemoryScore: pct(b3Raw, b3Max),
    b4CognitiveLoadScore: pct(b4Raw, b4Max),
    mirrorLetterConfusion: q('q10') >= 2,
    visualInstability: q('q11') >= 2,
    avoidsOralReading: q('q13') >= 2,
    slowReadingSpeed: q('q19') >= 2,
    poorWordDecoding: q('q14') >= 2,
    needsVisualSpacing: q('q5') >= 2,
    cognitiveFatigueHigh: q('q3') >= 3,
    overwhelmedByText: q('q12') >= 3 || q('q24') >= 3,
  };
}

export function getDiagnosticLevel(score: number): DiagnosticLevel {
  if (score <= 25) return 'none';
  if (score <= 50) return 'mild';
  if (score <= 75) return 'moderate';
  return 'severe';
}

export function getProfileDimensions(profile: LearnerProfile): DimensionResult[] {
  return [
    {
      emoji: '📖',
      name: 'Fluidité de lecture',
      score: profile.b1ReadingFluencyScore,
      level: getDiagnosticLevel(profile.b1ReadingFluencyScore),
      flags: [
        ...(profile.slowReadingSpeed ? ['Lecture lente'] : []),
        ...(profile.avoidsOralReading ? ['Évite la lecture orale'] : []),
        ...(profile.mirrorLetterConfusion ? ['Confusion b/d'] : []),
        ...(profile.visualInstability ? ['Lettres mobiles'] : []),
        ...(profile.poorWordDecoding ? ['Déchiffrage difficile'] : []),
        ...(profile.needsVisualSpacing ? ['Grandes lettres'] : []),
      ],
    },
    {
      emoji: '✍️',
      name: 'Orthographe',
      score: profile.b2SpellingWritingScore,
      level: getDiagnosticLevel(profile.b2SpellingWritingScore),
      flags: [],
    },
    {
      emoji: '🧠',
      name: 'Mémoire auditive',
      score: profile.b3AuditoryMemoryScore,
      level: getDiagnosticLevel(profile.b3AuditoryMemoryScore),
      flags: [],
    },
    {
      emoji: '💭',
      name: 'Charge cognitive',
      score: profile.b4CognitiveLoadScore,
      level: getDiagnosticLevel(profile.b4CognitiveLoadScore),
      flags: [
        ...(profile.overwhelmedByText ? ['Textes longs'] : []),
        ...(profile.cognitiveFatigueHigh ? ['Fatigue mentale'] : []),
      ],
    },
  ];
}

interface AppContextValue {
  settings: ReadingSettings;
  palette: ReadingPalette;
  updateSettings: (patch: Partial<ReadingSettings>) => void;
  resetSettings: () => void;
  aids: ReadingAidsState;
  updateAids: (patch: Partial<ReadingAidsState>) => void;
  profile: LearnerProfile;
  saveDiagnosticAnswers: (answers: Record<string, number>) => void;
  resetProfile: () => void;
  route: ScreenRoute;
  navigate: (next: ScreenRoute) => void;
  goBack: () => void;
  settingsSheetOpen: boolean;
  setSettingsSheetOpen: (open: boolean) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  simplifyHistory: SimplifyResult[];
  saveSimplifyResult: (res: SimplifyResult) => void;
  instructionHistory: InstructionItem[];
  saveInstructionResult: (item: InstructionItem) => void;
  writingHistory: WritingFeedbackResult[];
  saveWritingResult: (res: WritingFeedbackResult) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ReadingSettings>(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  );
  const [aids, setAids] = useState<ReadingAidsState>(() =>
    readStorage(STORAGE_KEYS.aids, DEFAULT_AIDS),
  );
  const [profile, setProfile] = useState<LearnerProfile>(() =>
    readStorage(STORAGE_KEYS.profile, BALANCED_PROFILE),
  );
  const [simplifyHistory, setSimplifyHistory] = useState<SimplifyResult[]>(() =>
    readArrayStorage(STORAGE_KEYS.simplifyHistory),
  );
  const [instructionHistory, setInstructionHistory] = useState<InstructionItem[]>(() =>
    readArrayStorage(STORAGE_KEYS.instructionHistory),
  );
  const [writingHistory, setWritingHistory] = useState<WritingFeedbackResult[]>(() =>
    readArrayStorage(STORAGE_KEYS.writingHistory),
  );

  const [historyStack, setHistoryStack] = useState<ScreenRoute[]>([
    { name: 'tabs', tab: 'home' },
  ]);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const route = historyStack[historyStack.length - 1];
  const palette = READING_PALETTES[settings.contrastPreset] ?? READING_PALETTES.creme;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.aids, JSON.stringify(aids));
    } catch {
      // ignore
    }
  }, [aids]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  const updateSettings = (patch: Partial<ReadingSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    setAids(DEFAULT_AIDS);
  };

  const updateAids = (patch: Partial<ReadingAidsState>) => {
    setAids((prev) => ({ ...prev, ...patch }));
  };

  const saveDiagnosticAnswers = (answers: Record<string, number>) => {
    const nextProfile = computeProfileFromAnswers(answers);
    setProfile(nextProfile);
    if (nextProfile.needsVisualSpacing) {
      updateSettings({ fontSize: 20, lineHeight: 1.75, letterSpacing: 1.0, wordSpacing: 2.0 });
    }
    if (nextProfile.mirrorLetterConfusion) {
      updateAids({ showMirrorLetters: true });
    }
  };

  const resetProfile = () => {
    setProfile(BALANCED_PROFILE);
  };

  const navigate = (next: ScreenRoute) => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (next.name === 'tabs') {
      setHistoryStack([next]);
    } else {
      setHistoryStack((prev) => [...prev, next]);
    }
  };

  const goBack = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setHistoryStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: 'tabs', tab: 'home' }]));
  };

  const saveSimplifyResult = (res: SimplifyResult) => {
    setSimplifyHistory((prev) => {
      const next = [res, ...prev.filter((x) => x.id !== res.id)].slice(0, 15);
      try {
        localStorage.setItem(STORAGE_KEYS.simplifyHistory, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const saveInstructionResult = (item: InstructionItem) => {
    setInstructionHistory((prev) => {
      const next = [item, ...prev.filter((x) => x.id !== item.id)].slice(0, 15);
      try {
        localStorage.setItem(STORAGE_KEYS.instructionHistory, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const saveWritingResult = (res: WritingFeedbackResult) => {
    setWritingHistory((prev) => {
      const next = [res, ...prev.filter((x) => x.id !== res.id)].slice(0, 15);
      try {
        localStorage.setItem(STORAGE_KEYS.writingHistory, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        palette,
        updateSettings,
        resetSettings,
        aids,
        updateAids,
        profile,
        saveDiagnosticAnswers,
        resetProfile,
        route,
        navigate,
        goBack,
        settingsSheetOpen,
        setSettingsSheetOpen,
        drawerOpen,
        setDrawerOpen,
        simplifyHistory,
        saveSimplifyResult,
        instructionHistory,
        saveInstructionResult,
        writingHistory,
        saveWritingResult,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function levelLabel(level: LearnerLevel): string {
  switch (level) {
    case 'primaire':
      return 'Primaire';
    case 'secondaire':
      return 'Lycée';
    case 'moyen':
    default:
      return 'Moyen';
  }
}

export function contrastLabel(preset: ContrastPreset): string {
  switch (preset) {
    case 'creme':
      return 'Crème doux';
    case 'clair':
      return 'Clair pur';
    case 'bleu':
      return 'Pastel bleu';
    case 'sombre':
      return 'Nuit douce';
  }
}
