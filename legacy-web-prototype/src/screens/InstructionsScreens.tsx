import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  History,
  Loader2,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { speakText, stopSpeaking } from '../services/ttsService';
import type { InstructionItem } from '../types/dyclic';

const SAMPLE_PROMPTS = [
  "Relève dans le texte deux indices qui montrent la tristesse du personnage et justifie ta réponse.",
  "Réécris la phrase suivante en mettant les verbes au futur simple et en accordant les adjectifs.",
  "Rédige un paragraphe argumenté de 10 lignes pour convaincre tes camarades de protéger l'eau.",
];

export function InstructionAiScreen({ initialPrompt }: { initialPrompt?: string }) {
  const { settings, palette, profile, instructionHistory, saveInstructionResult, navigate } = useApp();
  const [questionText, setQuestionText] = useState(initialPrompt ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InstructionItem | null>(null);
  const [speakingStep, setSpeakingStep] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleAnalyze = async (promptToUse = questionText) => {
    const clean = promptToUse.trim();
    if (!clean) {
      setError('Écris ou colle d’abord une consigne d’exercice.');
      return;
    }
    setLoading(true);
    setError(null);
    stopSpeaking();
    setSpeakingStep(null);

    try {
      const resp = await fetch('/api/ai/instruction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: clean,
          learnerLevelCode: settings.learnerLevel,
          profile: {
            isDiagnosticDone: profile.diagnosticCompleted || profile.diagnosticSkipped,
            overwhelmedByText: profile.overwhelmedByText,
            poorWordDecoding: profile.poorWordDecoding,
            cognitiveFatigueHigh: profile.cognitiveFatigueHigh,
            slowReadingSpeed: profile.slowReadingSpeed,
            mirrorLetterConfusion: profile.mirrorLetterConfusion,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Erreur lors de l’analyse.');
      }
      setResult(data as InstructionItem);
      saveInstructionResult(data as InstructionItem);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de joindre le serveur.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSpeakStep = async (stepNum: number, text: string) => {
    if (speakingStep === stepNum) {
      stopSpeaking();
      setSpeakingStep(null);
      return;
    }
    setSpeakingStep(stepNum);
    await speakText(text, { onEnd: () => setSpeakingStep(null) });
  };

  return (
    <div className="space-y-5 pb-16">
      {!result ? (
        <>
          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="mb-3 flex items-center gap-3">
              <img src="/assets/images/ui/feat_instructions.png" alt="" className="h-10 w-10 object-contain" />
              <div>
                <h2 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
                  Expliquer la consigne
                </h2>
                <p className="text-sm" style={{ color: palette.textSecondary }}>
                  Découpe la question en étapes claires et concrètes sans donner la réponse.
                </p>
              </div>
            </div>

            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              rows={4}
              placeholder="Colle ici la consigne de ton exercice ou de ton devoir…"
              className="w-full rounded-xl border p-3.5 text-base outline-none"
              style={{
                backgroundColor: palette.background,
                borderColor: palette.border,
                color: palette.textPrimary,
              }}
            />

            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigate({ name: 'instructions_bank' })}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold"
                style={{ borderColor: palette.border, color: palette.primary }}
              >
                <BookMarked className="h-4 w-4" />
                Consignes types (17)
              </button>

              <button
                type="button"
                disabled={loading || !questionText.trim()}
                onClick={() => handleAnalyze()}
                className="flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-2.5 text-base font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: palette.primary }}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Décorticage…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    <span>Expliquer étape par étape</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sample Prompts */}
          <div className="space-y-2">
            <p className="text-sm font-bold" style={{ color: palette.textSecondary }}>
              Exemples rapides :
            </p>
            <div className="space-y-2">
              {SAMPLE_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuestionText(p)}
                  className="w-full rounded-2xl border p-3.5 text-left text-sm transition hover:opacity-90"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  }}
                >
                  « {p} »
                </button>
              ))}
            </div>
          </div>

          {instructionHistory.length > 0 && (
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold" style={{ color: palette.textSecondary }}>
                <History className="h-4 w-4" />
                Consignes récentes :
              </h3>
              {instructionHistory.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setResult(item)}
                  className="w-full rounded-2xl border p-3.5 text-left"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <p className="text-sm font-bold" style={{ color: palette.primary }}>
                    {item.title}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs" style={{ color: palette.textSecondary }}>
                    {item.originalFr}
                  </p>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <InstructionDetailView
          item={result}
          speakingStep={speakingStep}
          onToggleSpeak={toggleSpeakStep}
          onBack={() => {
            stopSpeaking();
            setSpeakingStep(null);
            setResult(null);
          }}
        />
      )}
    </div>
  );
}

export function InstructionDetailView({
  item,
  speakingStep,
  onToggleSpeak,
  onBack,
}: {
  item: InstructionItem;
  speakingStep: number | null;
  onToggleSpeak: (stepNum: number, text: string) => void;
  onBack: () => void;
}) {
  const { palette, navigate } = useApp();
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border px-4 py-2 text-sm font-bold"
          style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.textPrimary }}
        >
          ← Retour
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'writing', initialSubject: item.originalFr })}
          className="rounded-xl px-4 py-2 text-sm font-bold text-white"
          style={{ backgroundColor: palette.primary }}
        >
          Rédiger la réponse →
        </button>
      </div>

      {/* Original Instruction Card */}
      <div
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className="rounded-lg px-2.5 py-1 text-xs font-bold"
            style={{ backgroundColor: 'rgba(107,91,149,0.14)', color: palette.primary }}
          >
            {item.domain}
          </span>
          <span
            className="rounded-lg px-2.5 py-1 text-xs font-bold"
            style={{ backgroundColor: 'rgba(168,195,176,0.25)', color: palette.textPrimary }}
          >
            {item.level}
          </span>
        </div>
        <h2 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
          {item.title}
        </h2>
        <p className="mt-2 rounded-xl border p-3 text-base" style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}>
          « {item.originalFr} »
        </p>
        <button
          type="button"
          onClick={() => onToggleSpeak(0, item.originalFr)}
          className="mt-3 inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold"
          style={{ borderColor: palette.border, color: palette.primary }}
        >
          <Volume2 className="h-4 w-4" />
          {speakingStep === 0 ? 'Arrêter la lecture' : 'Écouter la consigne'}
        </button>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        <h3 className="text-base font-bold" style={{ color: palette.textPrimary }}>
          📋 Plan d’action étape par étape
        </h3>
        {item.steps.map((s) => {
          const done = Boolean(checkedSteps[s.stepNumber]);
          return (
            <div
              key={s.stepNumber}
              className="flex items-start gap-3 rounded-2xl border p-4 transition"
              style={{
                backgroundColor: palette.surface,
                borderColor: done ? '#5CB85C' : palette.border,
                opacity: done ? 0.8 : 1,
              }}
            >
              <button
                type="button"
                onClick={() => setCheckedSteps((prev) => ({ ...prev, [s.stepNumber]: !done }))}
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: done ? '#5CB85C' : palette.primary }}
                title="Marquer comme fait"
              >
                {done ? <CheckCircle2 className="h-5 w-5" /> : s.stepNumber}
              </button>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-base leading-relaxed ${done ? 'line-through' : ''}`}
                  style={{ color: palette.textPrimary }}
                >
                  {s.textFr}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleSpeak(s.stepNumber, s.textFr)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                style={{ borderColor: palette.border, color: palette.primary }}
                aria-label="Écouter cette étape"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InstructionsBankScreen() {
  const { palette } = useApp();
  const [consignes, setConsignes] = useState<InstructionItem[]>([]);
  const [cycleFilter, setCycleFilter] = useState<'all' | 'primaire' | 'college' | 'lycee'>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<InstructionItem | null>(null);
  const [speakingStep, setSpeakingStep] = useState<number | null>(null);

  useEffect(() => {
    fetch('/assets/data/consignes.json')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setConsignes(data as InstructionItem[]);
      })
      .catch(() => {});
    return () => stopSpeaking();
  }, []);

  if (selected) {
    return (
      <div className="pb-16">
        <InstructionDetailView
          item={selected}
          speakingStep={speakingStep}
          onToggleSpeak={async (stepNum, txt) => {
            if (speakingStep === stepNum) {
              stopSpeaking();
              setSpeakingStep(null);
              return;
            }
            setSpeakingStep(stepNum);
            await speakText(txt, { onEnd: () => setSpeakingStep(null) });
          }}
          onBack={() => {
            stopSpeaking();
            setSpeakingStep(null);
            setSelected(null);
          }}
        />
      </div>
    );
  }

  const filtered = consignes.filter((c) => {
    if (cycleFilter !== 'all' && c.cycle !== cycleFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.originalFr.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4 pb-16">
      <div
        className="space-y-3 rounded-2xl border p-4"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4" style={{ color: palette.textSecondary }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une consigne (ex: justifier, relever, rédiger)…"
            className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm outline-none"
            style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'primaire', label: 'Primaire' },
            { id: 'college', label: 'Collège' },
            { id: 'lycee', label: 'Lycée' },
          ].map((f) => {
            const active = cycleFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setCycleFilter(f.id as typeof cycleFilter)}
                className="rounded-xl border px-3.5 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: active ? palette.primary : palette.background,
                  color: active ? '#FFF' : palette.textPrimary,
                  borderColor: active ? palette.primary : palette.border,
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="w-full rounded-2xl border p-4 text-left transition hover:opacity-90"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase" style={{ color: palette.primary }}>
                {item.cycle} · {item.domain}
              </span>
              <span className="text-xs font-semibold" style={{ color: palette.textSecondary }}>
                {item.steps.length} étapes
              </span>
            </div>
            <p className="text-base font-bold" style={{ color: palette.textPrimary }}>
              {item.title}
            </p>
            <p className="mt-1 line-clamp-2 text-sm" style={{ color: palette.textSecondary }}>
              {item.originalFr}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
