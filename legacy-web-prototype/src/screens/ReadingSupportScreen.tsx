import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Edit3,
  Eye,
  HelpCircle,
  Info,
  SlidersHorizontal,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { AdaptedTextRenderer } from '../components/AdaptedTextRenderer';
import { useApp } from '../context/AppContext';
import { FRENCH_CURRICULUM_SAMPLES } from '../data/dyclicData';
import { getActiveLegendItems } from '../services/frenchLinguistics';
import { speakText, speakWord, stopSpeaking } from '../services/ttsService';

export function ReadingSupportScreen({ initialText }: { initialText?: string }) {
  const {
    settings,
    palette,
    aids,
    updateAids,
    setSettingsSheetOpen,
    navigate,
  } = useApp();

  const [text, setText] = useState<string>(
    initialText?.trim() || FRENCH_CURRICULUM_SAMPLES[0].text,
  );
  const [isReadingMode, setIsReadingMode] = useState<boolean>(Boolean(initialText?.trim()));
  const [showRuler, setShowRuler] = useState<boolean>(settings.focusRulerEnabled);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [showLegend, setShowLegend] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const legendItems = useMemo(
    () =>
      getActiveLegendItems({
        showSyllables: aids.showSyllables,
        showSilentLetters: aids.showSilentLetters,
        showMirrorLetters: aids.showMirrorLetters,
        showComplexSounds: aids.showComplexSounds,
        showVowelE: aids.showVowelE,
        showContextualLetters: aids.showContextualLetters,
        syllableColors: palette.syllableColors,
        syllableColorCount: settings.syllableColorCount,
        isDark: palette.isDark,
      }),
    [aids, palette, settings.syllableColorCount],
  );

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
      setActiveWordIndex(null);
      return;
    }
    if (!text.trim()) return;
    setIsPlaying(true);
    await speakText(text, {
      rate: speechRate,
      onWordIndex: (idx) => setActiveWordIndex(idx),
      onEnd: () => {
        setIsPlaying(false);
        setActiveWordIndex(null);
      },
    });
  };

  const handleWordClick = async (word: string, wordIdx: number) => {
    setIsPlaying(false);
    setActiveWordIndex(wordIdx);
    await speakWord(word, speechRate);
    setActiveWordIndex((prev) => (prev === wordIdx ? null : prev));
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Mode Switch Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setIsPlaying(false);
              setIsReadingMode(false);
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition"
            style={{
              backgroundColor: !isReadingMode ? palette.primary : 'transparent',
              color: !isReadingMode ? '#FFF' : palette.textSecondary,
            }}
          >
            <Edit3 className="h-4 w-4" />
            Saisir / Coller
          </button>
          <button
            type="button"
            onClick={() => {
              if (text.trim()) setIsReadingMode(true);
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition"
            style={{
              backgroundColor: isReadingMode ? palette.primary : 'transparent',
              color: isReadingMode ? '#FFF' : palette.textSecondary,
            }}
          >
            <BookOpenCheck className="h-4 w-4" />
            Lecture adaptée
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate({ name: 'simplify', initialText: text })}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold"
          style={{ borderColor: palette.border, color: palette.primary }}
        >
          <Sparkles className="h-4 w-4" />
          Simplifier ce texte
        </button>
      </div>

      {!isReadingMode ? (
        <div className="space-y-4">
          <div
            className="rounded-2xl border p-4"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <label className="mb-2 block text-base font-bold" style={{ color: palette.textPrimary }}>
              Colle ou écris ton texte à lire :
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              placeholder="Colle ici un texte d'exercice, une histoire ou une leçon..."
              className="w-full rounded-xl border p-3.5 text-base leading-relaxed outline-none focus:ring-2"
              style={{
                backgroundColor: palette.background,
                borderColor: palette.border,
                color: palette.textPrimary,
              }}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setText('')}
                className="rounded-xl border px-3 py-2 text-xs font-bold"
                style={{ borderColor: palette.border, color: palette.textSecondary }}
              >
                Effacer
              </button>
              <button
                type="button"
                disabled={!text.trim()}
                onClick={() => setIsReadingMode(true)}
                className="min-h-[48px] rounded-xl px-6 py-2.5 text-base font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: palette.primary }}
              >
                Afficher en mode lecture adaptée →
              </button>
            </div>
          </div>

          {/* Quick Sample Texts */}
          <div className="space-y-2">
            <p className="text-sm font-bold" style={{ color: palette.textSecondary }}>
              Ou essaye avec un texte du programme :
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {FRENCH_CURRICULUM_SAMPLES.slice(0, 6).map((sample) => (
                <button
                  key={sample.title}
                  type="button"
                  onClick={() => {
                    setText(sample.text);
                    setIsReadingMode(true);
                  }}
                  className="rounded-2xl border p-3 text-left transition hover:opacity-90"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <p className="text-xs font-bold uppercase" style={{ color: palette.primary }}>
                    {sample.cycle === 'primaire' ? 'Primaire' : sample.cycle === 'college' ? 'Collège' : 'Lycée'}
                  </p>
                  <p className="mt-0.5 text-sm font-bold" style={{ color: palette.textPrimary }}>
                    {sample.label}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Audio & Speed Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <button
              type="button"
              onClick={handleTogglePlay}
              className="flex min-h-[48px] items-center gap-2 rounded-xl px-5 py-2 text-base font-bold text-white transition active:scale-95"
              style={{ backgroundColor: isPlaying ? '#D9534F' : palette.primary }}
            >
              {isPlaying ? <Square className="h-4 w-4 fill-current" /> : <Volume2 className="h-5 w-5" />}
              <span>{isPlaying ? 'Arrêter' : 'Écouter le texte'}</span>
            </button>

            <div className="flex flex-1 items-center justify-end gap-1.5">
              {[0.75, 1.0, 1.25].map((rate) => {
                const active = speechRate === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeechRate(rate)}
                    className="min-h-[42px] flex-1 max-w-[78px] rounded-xl border px-2 text-sm font-bold transition"
                    style={{
                      backgroundColor: active ? palette.primary : palette.background,
                      color: active ? '#FFF' : palette.textPrimary,
                      borderColor: active ? palette.primary : palette.border,
                    }}
                  >
                    {rate}×
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading Aids Chips */}
          <div
            className="space-y-3 rounded-2xl border p-3.5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide" style={{ color: palette.textSecondary }}>
                Repères visuels DYS (clique sur un mot pour l’entendre)
              </p>
              <button
                type="button"
                onClick={() => setShowLegend((v) => !v)}
                className="flex items-center gap-1 text-xs font-bold"
                style={{ color: palette.primary }}
              >
                <Info className="h-3.5 w-3.5" />
                {showLegend ? 'Masquer légende' : 'Voir légende'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <AidChip
                label="Syllabes"
                active={aids.showSyllables}
                onClick={() => updateAids({ showSyllables: !aids.showSyllables })}
              />
              {aids.showSyllables && (
                <button
                  type="button"
                  onClick={() =>
                    updateAids({
                      syllableVisualMode:
                        aids.syllableVisualMode === 'translucentBoxes' ? 'underlines' : 'translucentBoxes',
                    })
                  }
                  className="min-h-[38px] rounded-xl border px-3 text-xs font-bold"
                  style={{
                    borderColor: palette.border,
                    backgroundColor: palette.background,
                    color: palette.primary,
                  }}
                >
                  {aids.syllableVisualMode === 'translucentBoxes' ? '🔲 Blocs doux' : '➖ Souligné'}
                </button>
              )}
              <AidChip
                label="Lettres muettes"
                active={aids.showSilentLetters}
                onClick={() => updateAids({ showSilentLetters: !aids.showSilentLetters })}
              />
              <AidChip
                label="Miroirs b/d/p/q"
                active={aids.showMirrorLetters}
                onClick={() => updateAids({ showMirrorLetters: !aids.showMirrorLetters })}
              />
              <AidChip
                label="Sons complexes"
                active={aids.showComplexSounds}
                onClick={() => updateAids({ showComplexSounds: !aids.showComplexSounds })}
              />
              <AidChip
                label="Voyelle E (é/è)"
                active={aids.showVowelE}
                onClick={() => updateAids({ showVowelE: !aids.showVowelE })}
              />
              <AidChip
                label="G / C / S / Z"
                active={aids.showContextualLetters}
                onClick={() => updateAids({ showContextualLetters: !aids.showContextualLetters })}
              />
            </div>

            {showLegend && legendItems.length > 0 && (
              <div
                className="grid gap-2 border-t pt-3 sm:grid-cols-2"
                style={{ borderColor: palette.border }}
              >
                {legendItems.map((item, idx) => (
                  <button
                    key={`${item.label}-${idx}`}
                    type="button"
                    onClick={() => speakWord(item.exampleAudioWord, speechRate)}
                    className="flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition active:scale-[0.99]"
                    style={{ backgroundColor: palette.background, borderColor: palette.border }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-xs font-bold" style={{ color: palette.textPrimary }}>
                          {item.label} ({item.soundIpa})
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs" style={{ color: palette.textSecondary }}>
                        {item.example}
                      </p>
                    </div>
                    <Volume2 className="h-4 w-4 shrink-0" style={{ color: palette.primary }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reading Canvas */}
          <AdaptedTextRenderer
            text={text}
            activeWordIndex={activeWordIndex}
            onWordClick={handleWordClick}
            focusRulerEnabled={showRuler}
            showAids={true}
          />

          {showRuler && (
            <p className="text-center text-xs font-medium" style={{ color: palette.textSecondary }}>
              Astuce : déplace ton doigt ou ta souris sur le texte pour guider la règle de lecture.
            </p>
          )}

          {/* Cross-feature actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate({ name: 'decoding' })}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold"
              style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.primary }}
            >
              <HelpCircle className="h-4 w-4" />
              Revoir les règles de sons
            </button>
          </div>
        </div>
      )}

      {/* Sticky Bottom Dock */}
      {isReadingMode && (
        <div
          className="fixed inset-x-0 bottom-0 z-20 border-t px-4 py-3 backdrop-blur-md"
          style={{
            backgroundColor: palette.isDark ? 'rgba(30,38,56,0.95)' : 'rgba(255,255,255,0.95)',
            borderColor: palette.border,
          }}
        >
          <div className="mx-auto flex max-w-3xl gap-2.5">
            <button
              type="button"
              onClick={() => setSettingsSheetOpen(true)}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold"
              style={{
                backgroundColor: palette.background,
                borderColor: palette.border,
                color: palette.primary,
              }}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Ajuster police &amp; taille
            </button>
            <button
              type="button"
              onClick={() => setShowRuler((r) => !r)}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition"
              style={{
                backgroundColor: showRuler ? palette.primary : palette.background,
                color: showRuler ? '#FFF' : palette.textPrimary,
                border: `1px solid ${showRuler ? palette.primary : palette.border}`,
              }}
            >
              <Eye className="h-4 w-4" />
              {showRuler ? 'Masquer la règle' : 'Règle de lecture'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AidChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  const { palette } = useApp();
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-bold transition"
      style={{
        backgroundColor: active ? palette.primary : palette.background,
        color: active ? '#FFF' : palette.textPrimary,
        borderColor: active ? palette.primary : palette.border,
      }}
    >
      {label}
    </button>
  );
}
