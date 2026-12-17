import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  History,
  Lightbulb,
  Loader2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WRITING_SAMPLES } from '../data/dyclicData';
import { speakText, stopSpeaking } from '../services/ttsService';
import type {
  WritingErrorCategory,
  WritingFeedbackResult,
} from '../types/dyclic';

const CATEGORY_META: Record<
  WritingErrorCategory,
  { label: string; icon: string; color: string }
> = {
  inversion: { label: 'Inversion / Miroir', icon: '/assets/images/ui/err_inversion.png', color: '#7C3AED' },
  phonetique: { label: 'Phonétique', icon: '/assets/images/ui/err_phonetique.png', color: '#0284C7' },
  regle_lecture: { label: 'Règle de lecture', icon: '/assets/images/ui/err_regle.png', color: '#D97706' },
  grammaire: { label: 'Grammaire', icon: '/assets/images/ui/err_grammaire.png', color: '#DC2626' },
  ponctuation: { label: 'Ponctuation', icon: '/assets/images/ui/err_ponctuation.png', color: '#059669' },
};

export function WritingScreen({ initialSubject }: { initialSubject?: string }) {
  const { settings, palette, profile, writingHistory, saveWritingResult, navigate } = useApp();

  const [subjectPrompt, setSubjectPrompt] = useState(initialSubject ?? '');
  const [studentText, setStudentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WritingFeedbackResult | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleAnalyze = async () => {
    if (!studentText.trim()) {
      setError('Écris ou colle d’abord ton texte avant de demander une analyse.');
      return;
    }
    setLoading(true);
    setError(null);
    stopSpeaking();

    try {
      const resp = await fetch('/api/ai/writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentText: studentText.trim(),
          subjectPrompt: subjectPrompt.trim(),
          learnerLevelCode: settings.learnerLevel,
          profile: {
            isDiagnosticDone: profile.diagnosticCompleted || profile.diagnosticSkipped,
            mirrorLetterConfusion: profile.mirrorLetterConfusion,
            poorWordDecoding: profile.poorWordDecoding,
            overwhelmedByText: profile.overwhelmedByText,
            cognitiveFatigueHigh: profile.cognitiveFatigueHigh,
            b2SpellingWritingScore: profile.b2SpellingWritingScore,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Erreur lors de l’analyse.');
      }
      setResult(data as WritingFeedbackResult);
      saveWritingResult(data as WritingFeedbackResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de joindre le serveur.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <WritingFeedbackView
        result={result}
        onBack={() => {
          stopSpeaking();
          setResult(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-5 pb-16">
      <div
        className="space-y-4 rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center gap-3">
          <img src="/assets/images/ui/feat_writing.png" alt="" className="h-10 w-10 object-contain" />
          <div>
            <h2 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
              M’aider à écrire
            </h2>
            <p className="text-sm" style={{ color: palette.textSecondary }}>
              Valorise tes idées et comprends tes erreurs grâce à des indices adaptés DYS.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold" style={{ color: palette.textPrimary }}>
            Sujet ou consigne (optionnel) :
          </label>
          <input
            type="text"
            value={subjectPrompt}
            onChange={(e) => setSubjectPrompt(e.target.value)}
            placeholder="Ex : Raconte une sortie en forêt…"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
          />
          {subjectPrompt.trim() && (
            <button
              type="button"
              onClick={() => navigate({ name: 'instructions_ai', initialPrompt: subjectPrompt })}
              className="mt-1.5 text-xs font-bold"
              style={{ color: palette.primary }}
            >
              💡 Besoin d’aide pour comprendre cette consigne ?
            </button>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold" style={{ color: palette.textPrimary }}>
            Ton texte :
          </label>
          <textarea
            value={studentText}
            onChange={(e) => setStudentText(e.target.value)}
            rows={6}
            placeholder="Écris ton brouillon ou ton paragraphe ici sans crainte des fautes…"
            className="w-full rounded-xl border p-3.5 text-base outline-none"
            style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setStudentText('');
              setSubjectPrompt('');
              setError(null);
            }}
            className="rounded-xl border px-3.5 py-2 text-xs font-bold"
            style={{ borderColor: palette.border, color: palette.textSecondary }}
          >
            Effacer
          </button>

          <button
            type="button"
            disabled={loading || !studentText.trim()}
            onClick={handleAnalyze}
            className="flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-2.5 text-base font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
            style={{ backgroundColor: palette.primary }}
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Analyse bienveillante…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                <span>Analyser ma rédaction</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Writing Samples with DYS mistakes */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold" style={{ color: palette.textSecondary }}>
          Exemples de textes d’élèves à tester :
        </h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {WRITING_SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setSubjectPrompt(s.subject);
                setStudentText(s.text);
              }}
              className="rounded-2xl border p-3.5 text-left transition hover:opacity-90"
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
            >
              <span
                className="inline-block rounded-md px-2 py-0.5 text-[11px] font-bold uppercase"
                style={{ backgroundColor: 'rgba(107,91,149,0.12)', color: palette.primary }}
              >
                {s.cycle === 'primaire' ? 'Primaire' : s.cycle === 'college' ? 'Collège' : 'Lycée'}
              </span>
              <p className="mt-1 text-sm font-bold" style={{ color: palette.textPrimary }}>
                {s.label}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs" style={{ color: palette.textSecondary }}>
                {s.text}
              </p>
            </button>
          ))}
        </div>
      </div>

      {writingHistory.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center gap-1.5 text-sm font-bold" style={{ color: palette.textSecondary }}>
            <History className="h-4 w-4" />
            Rédactions analysées récemment :
          </h3>
          {writingHistory.slice(0, 5).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setResult(item)}
              className="w-full rounded-2xl border p-3.5 text-left"
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
            >
              <p className="line-clamp-1 text-sm font-bold" style={{ color: palette.textPrimary }}>
                {item.subjectPrompt || item.originalText}
              </p>
              <p className="mt-0.5 text-xs" style={{ color: palette.textSecondary }}>
                {item.errors.length} piste(s) d’amélioration
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function WritingFeedbackView({
  result,
  onBack,
}: {
  result: WritingFeedbackResult;
  onBack: () => void;
}) {
  const { palette, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<WritingErrorCategory | 'all'>('all');
  const [showCorrectedText, setShowCorrectedText] = useState(false);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const toggleSpeak = async (key: string, txt: string) => {
    if (speakingKey === key) {
      stopSpeaking();
      setSpeakingKey(null);
      return;
    }
    setSpeakingKey(key);
    await speakText(txt, { onEnd: () => setSpeakingKey(null) });
  };

  const filteredErrors =
    selectedCategory === 'all'
      ? result.errors
      : result.errors.filter((e) => e.category === selectedCategory);

  const categoriesPresent = Array.from(new Set(result.errors.map((e) => e.category)));

  return (
    <div className="space-y-5 pb-16">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border px-4 py-2 text-sm font-bold"
          style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.textPrimary }}
        >
          ← Nouvelle rédaction
        </button>
      </div>

      {/* Encouraging Card */}
      <div
        className="space-y-3 rounded-2xl border p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-start gap-3.5">
          <img
            src="/assets/images/ui/writing_celebration.png"
            alt=""
            className="h-12 w-12 shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold" style={{ color: palette.primary }}>
              {result.encouragementFr}
            </h2>
            {result.strengthsFr && (
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: palette.textPrimary }}>
                <strong>Points forts :</strong> {result.strengthsFr}
              </p>
            )}
            {result.topicRelevanceFr && (
              <p className="mt-1 text-sm leading-relaxed" style={{ color: palette.textSecondary }}>
                <strong>Respect du sujet :</strong> {result.topicRelevanceFr}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            toggleSpeak('encourage', `${result.encouragementFr}. ${result.strengthsFr}`)
          }
          className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold"
          style={{ borderColor: palette.border, color: palette.primary }}
        >
          <Volume2 className="h-4 w-4" />
          {speakingKey === 'encourage' ? 'Arrêter' : 'Écouter les encouragements'}
        </button>
      </div>

      {/* Error Cards with DYS categories */}
      {result.errors.length === 0 ? (
        <div
          className="rounded-2xl border p-5 text-center"
          style={{ backgroundColor: palette.surface, borderColor: '#5CB85C' }}
        >
          <p className="text-base font-bold text-emerald-700">
            🎉 Bravo ! Aucune erreur détectée dans ce texte.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="text-base font-bold" style={{ color: palette.textPrimary }}>
            🔍 Pistes de progression ({result.errors.length})
          </h3>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="rounded-xl border px-3 py-1.5 text-xs font-bold"
              style={{
                backgroundColor: selectedCategory === 'all' ? palette.primary : palette.surface,
                color: selectedCategory === 'all' ? '#FFF' : palette.textPrimary,
                borderColor: selectedCategory === 'all' ? palette.primary : palette.border,
              }}
            >
              Tous ({result.errors.length})
            </button>
            {categoriesPresent.map((cat) => {
              const meta = CATEGORY_META[cat] ?? CATEGORY_META.grammaire;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className="rounded-xl border px-3 py-1.5 text-xs font-bold"
                  style={{
                    backgroundColor: active ? meta.color : palette.surface,
                    color: active ? '#FFF' : palette.textPrimary,
                    borderColor: active ? meta.color : palette.border,
                  }}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          {filteredErrors.map((err, idx) => {
            const meta = CATEGORY_META[err.category] ?? CATEGORY_META.grammaire;
            return (
              <div
                key={idx}
                className="space-y-2.5 rounded-2xl border p-4"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <img src={meta.icon} alt="" className="h-6 w-6 object-contain" />
                    <span className="text-xs font-bold uppercase" style={{ color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSpeak(`err-${idx}`, `${err.explanationFr}. Astuce : ${err.tipFr}`)}
                    className="flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold"
                    style={{ borderColor: palette.border, color: palette.primary }}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {speakingKey === `err-${idx}` ? 'Arrêter' : 'Écouter'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-base font-bold">
                  <span className="rounded-lg bg-red-100 px-2.5 py-1 text-red-800 line-through">
                    {err.wrongText}
                  </span>
                  <span style={{ color: palette.textSecondary }}>→</span>
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-900">
                    {err.correctedText}
                  </span>
                </div>

                {err.sentenceContext && (
                  <p className="text-xs italic" style={{ color: palette.textSecondary }}>
                    « {err.sentenceContext} »
                  </p>
                )}

                <p className="text-sm leading-relaxed" style={{ color: palette.textPrimary }}>
                  {err.explanationFr}
                </p>

                {err.tipFr && (
                  <div
                    className="flex items-start gap-2 rounded-xl border p-3 text-sm"
                    style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
                  >
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <span>
                      <strong>Astuce :</strong> {err.tipFr}
                    </span>
                  </div>
                )}

                {err.category === 'regle_lecture' && (
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'decoding' })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold"
                    style={{ color: palette.primary }}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Réviser la règle dans Aide au décodage →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Hint-First Collapsible Corrected Text */}
      <div
        className="rounded-2xl border p-4"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <button
          type="button"
          onClick={() => setShowCorrectedText((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            {showCorrectedText ? (
              <EyeOff className="h-5 w-5" style={{ color: palette.primary }} />
            ) : (
              <Eye className="h-5 w-5" style={{ color: palette.primary }} />
            )}
            <div>
              <p className="text-base font-bold" style={{ color: palette.textPrimary }}>
                Voir mon texte entièrement corrigé
              </p>
              <p className="text-xs" style={{ color: palette.textSecondary }}>
                Essaie d’abord de repérer les indices ci-dessus avant de révéler la correction.
              </p>
            </div>
          </div>
          {showCorrectedText ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>

        {showCorrectedText && (
          <div className="mt-4 space-y-3 border-t pt-4" style={{ borderColor: palette.border }}>
            <p
              className="whitespace-pre-wrap rounded-xl border p-4 text-base leading-relaxed"
              style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
            >
              {result.correctedFullText}
            </p>
            <button
              type="button"
              onClick={() => toggleSpeak('full', result.correctedFullText)}
              className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold"
              style={{ borderColor: palette.border, color: palette.primary }}
            >
              <Volume2 className="h-4 w-4" />
              {speakingKey === 'full' ? 'Arrêter' : 'Écouter le texte corrigé'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
