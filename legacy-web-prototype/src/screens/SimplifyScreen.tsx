import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  History,
  Loader2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { AdaptedTextRenderer } from '../components/AdaptedTextRenderer';
import { useApp } from '../context/AppContext';
import { FRENCH_CURRICULUM_SAMPLES } from '../data/dyclicData';
import { speakText, speakWord, stopSpeaking } from '../services/ttsService';
import type { SimplifyResult } from '../types/dyclic';

export function SimplifyScreen({ initialText }: { initialText?: string }) {
  const { settings, palette, profile, simplifyHistory, saveSimplifyResult, navigate } = useApp();

  const [rawText, setRawText] = useState<string>(initialText ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimplifyResult | null>(null);
  const [speakingSection, setSpeakingSection] = useState<string | null>(null);

  const handleSimplify = async (textToUse = rawText) => {
    const clean = textToUse.trim();
    if (!clean) {
      setError('Colle ou écris d’abord un texte à simplifier.');
      return;
    }
    setLoading(true);
    setError(null);
    stopSpeaking();
    setSpeakingSection(null);

    try {
      const resp = await fetch('/api/ai/simplify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: clean,
          learnerLevelCode: settings.learnerLevel,
          profile: {
            isDiagnosticDone: profile.diagnosticCompleted || profile.diagnosticSkipped,
            overwhelmedByText: profile.overwhelmedByText,
            mirrorLetterConfusion: profile.mirrorLetterConfusion,
            poorWordDecoding: profile.poorWordDecoding,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Erreur lors de la simplification.');
      }
      setResult(data as SimplifyResult);
      saveSimplifyResult(data as SimplifyResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de joindre le serveur.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSpeak = async (key: string, txt: string) => {
    if (speakingSection === key) {
      stopSpeaking();
      setSpeakingSection(null);
      return;
    }
    setSpeakingSection(key);
    await speakText(txt, {
      onEnd: () => setSpeakingSection(null),
    });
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
              <img src="/assets/images/ui/feat_simplify.png" alt="" className="h-10 w-10 object-contain" />
              <div>
                <h2 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
                  Simplifier un texte (FALC)
                </h2>
                <p className="text-sm" style={{ color: palette.textSecondary }}>
                  Phrases plus courtes, résumé clair et définitions des mots difficiles.
                </p>
              </div>
            </div>

            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={6}
              placeholder="Colle ici un texte difficile, une leçon ou un extrait littéraire…"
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
                onClick={() => {
                  setRawText('');
                  setError(null);
                }}
                className="rounded-xl border px-3.5 py-2 text-xs font-bold"
                style={{ borderColor: palette.border, color: palette.textSecondary }}
              >
                Effacer
              </button>
              <button
                type="button"
                disabled={loading || !rawText.trim()}
                onClick={() => handleSimplify()}
                className="flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-2.5 text-base font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: palette.primary }}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Simplification en cours…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    <span>Simplifier le texte</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Curriculum Samples */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold" style={{ color: palette.textSecondary }}>
              Exemples du programme scolaire (clique pour charger) :
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {FRENCH_CURRICULUM_SAMPLES.map((s) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setRawText(s.text)}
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

          {/* Saved History */}
          {simplifyHistory.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-sm font-bold" style={{ color: palette.textSecondary }}>
                <History className="h-4 w-4" />
                Textes déjà simplifiés :
              </h3>
              <div className="space-y-2">
                {simplifyHistory.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setResult(item)}
                    className="w-full rounded-2xl border p-3.5 text-left transition hover:opacity-90"
                    style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                  >
                    <p className="line-clamp-1 text-sm font-bold" style={{ color: palette.textPrimary }}>
                      {item.summary || item.originalText}
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: palette.textSecondary }}>
                      {item.glosses.length} mot(s) expliqué(s)
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setSpeakingSection(null);
                setResult(null);
              }}
              className="rounded-xl border px-4 py-2 text-sm font-bold"
              style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.textPrimary }}
            >
              ← Simplifier un autre texte
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'reading_support', initialText: result.simplifiedText })}
              className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white"
              style={{ backgroundColor: palette.primary }}
            >
              <BookOpen className="h-4 w-4" />
              Ouvrir avec aides visuelles
            </button>
          </div>

          {/* Summary */}
          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-base font-bold" style={{ color: palette.primary }}>
                📌 L’essentiel en bref
              </h3>
              <button
                type="button"
                onClick={() => toggleSpeak('summary', result.summary)}
                className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold"
                style={{ borderColor: palette.border, color: palette.primary }}
              >
                <Volume2 className="h-4 w-4" />
                {speakingSection === 'summary' ? 'Arrêter' : 'Écouter'}
              </button>
            </div>
            <p className="text-base leading-relaxed" style={{ color: palette.textPrimary }}>
              {result.summary}
            </p>
          </div>

          {/* Simplified Text */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold" style={{ color: palette.textPrimary }}>
                ✨ Texte adapté (FALC)
              </h3>
              <button
                type="button"
                onClick={() => toggleSpeak('simplified', result.simplifiedText)}
                className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  color: palette.primary,
                }}
              >
                <Volume2 className="h-4 w-4" />
                {speakingSection === 'simplified' ? 'Arrêter' : 'Écouter'}
              </button>
            </div>
            <AdaptedTextRenderer
              text={result.simplifiedText}
              onWordClick={(w) => speakWord(w)}
              showAids={true}
            />
          </div>

          {/* Vocabulary Glosses */}
          {result.glosses.length > 0 && (
            <div
              className="space-y-3 rounded-2xl border p-4 sm:p-5"
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
            >
              <h3 className="text-base font-bold" style={{ color: palette.textPrimary }}>
                📖 Mots clés expliqués
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {result.glosses.map((g, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => speakWord(`${g.word}. ${g.definitionSimple}`)}
                    className="rounded-xl border p-3 text-left transition active:scale-[0.99]"
                    style={{ backgroundColor: palette.background, borderColor: palette.border }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: palette.primary }}>
                        {g.word}
                      </span>
                      <Volume2 className="h-4 w-4" style={{ color: palette.primary }} />
                    </div>
                    <p className="mt-1 text-sm" style={{ color: palette.textPrimary }}>
                      {g.definitionSimple}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
