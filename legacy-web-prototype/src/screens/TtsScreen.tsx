import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Play, Square, Volume2 } from 'lucide-react';
import { AdaptedTextRenderer } from '../components/AdaptedTextRenderer';
import { useApp } from '../context/AppContext';
import { FRENCH_CURRICULUM_SAMPLES } from '../data/dyclicData';
import { getTtsAvailability, speakText, speakWord, stopSpeaking } from '../services/ttsService';

const STORAGE_KEY = 'dyclic_tts_last_text';

export function TtsScreen({ initialText }: { initialText?: string }) {
  const { palette } = useApp();
  const [text, setText] = useState<string>(() => {
    if (initialText?.trim()) return initialText.trim();
    try {
      return localStorage.getItem(STORAGE_KEY) || FRENCH_CURRICULUM_SAMPLES[0].text;
    } catch {
      return FRENCH_CURRICULUM_SAMPLES[0].text;
    }
  });
  const [rate, setRate] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [showDiag, setShowDiag] = useState<boolean>(false);
  const [diag, setDiag] = useState(() => getTtsAvailability());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, text);
    } catch {
      // ignore
    }
  }, [text]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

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
      rate,
      onWordIndex: (idx) => setActiveWordIndex(idx),
      onEnd: () => {
        setIsPlaying(false);
        setActiveWordIndex(null);
      },
    });
  };

  const handleWordClick = async (word: string, idx: number) => {
    setIsPlaying(false);
    setActiveWordIndex(idx);
    await speakWord(word, rate);
    setActiveWordIndex((prev) => (prev === idx ? null : prev));
  };

  return (
    <div className="space-y-4 pb-16">
      {/* Header Audio Card */}
      <div
        className="flex flex-col items-center gap-4 rounded-2xl border p-5 text-center"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="relative flex h-20 w-20 items-center justify-center">
          {isPlaying && (
            <span
              className="animate-pulse-aura absolute inset-0 rounded-full"
              style={{ backgroundColor: palette.primary }}
            />
          )}
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={!text.trim()}
            className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md transition active:scale-95 disabled:opacity-50"
            style={{ backgroundColor: isPlaying ? '#D9534F' : palette.primary }}
            aria-label={isPlaying ? 'Arrêter la lecture' : 'Écouter le texte'}
          >
            {isPlaying ? <Square className="h-6 w-6 fill-current" /> : <Play className="ml-0.5 h-7 w-7 fill-current" />}
          </button>
        </div>

        <div>
          <h2 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
            {isPlaying ? 'Lecture vocale en cours…' : 'Écouter le texte mot à mot'}
          </h2>
          <p className="mt-1 text-sm" style={{ color: palette.textSecondary }}>
            Chaque mot lu est surligné en jaune. Tu peux aussi cliquer sur un mot précis pour l’entendre.
          </p>
        </div>

        {/* Speed Controls */}
        <div className="flex w-full max-w-sm gap-2">
          {[
            { val: 0.75, label: '0.75× Lent' },
            { val: 1.0, label: '1.0× Normal' },
            { val: 1.25, label: '1.25× Rapide' },
          ].map((opt) => {
            const active = rate === opt.val;
            return (
              <button
                key={opt.val}
                type="button"
                onClick={() => setRate(opt.val)}
                className="min-h-[44px] flex-1 rounded-xl border px-2 text-xs font-bold transition sm:text-sm"
                style={{
                  backgroundColor: active ? palette.primary : palette.background,
                  color: active ? '#FFF' : palette.textPrimary,
                  borderColor: active ? palette.primary : palette.border,
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Synchronized Highlighting Preview */}
      {text.trim() && (
        <AdaptedTextRenderer
          text={text}
          activeWordIndex={activeWordIndex}
          onWordClick={handleWordClick}
          showAids={false}
        />
      )}

      {/* Text Editor */}
      <div
        className="space-y-3 rounded-2xl border p-4"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold" style={{ color: palette.textPrimary }}>
            Texte à écouter :
          </label>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setIsPlaying(false);
              setText('');
            }}
            className="text-xs font-bold"
            style={{ color: palette.textSecondary }}
          >
            Effacer
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => {
            stopSpeaking();
            setIsPlaying(false);
            setActiveWordIndex(null);
            setText(e.target.value);
          }}
          rows={5}
          placeholder="Colle ou écris ici le texte à écouter..."
          className="w-full rounded-xl border p-3.5 text-base outline-none"
          style={{
            backgroundColor: palette.background,
            borderColor: palette.border,
            color: palette.textPrimary,
          }}
        />
      </div>

      {/* Voice Diagnostics */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setDiag(getTtsAvailability());
            setShowDiag((v) => !v);
          }}
          className="flex items-center gap-1.5 text-xs font-bold"
          style={{ color: palette.textSecondary }}
        >
          <Info className="h-3.5 w-3.5" />
          Diagnostic audio du navigateur
        </button>
      </div>

      {showDiag && (
        <div
          className="rounded-2xl border p-4 text-sm"
          style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.textPrimary }}
        >
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              Web Speech API : {diag.supported ? 'Disponible' : 'Non supportée'} ({diag.frenchVoicesCount} voix française(s))
            </span>
          </div>
          {diag.voiceNames.length > 0 && (
            <p className="mt-1 text-xs" style={{ color: palette.textSecondary }}>
              Voix détectées : {diag.voiceNames.slice(0, 4).join(', ')}
            </p>
          )}
          <button
            type="button"
            onClick={() => speakWord('bonjour', rate)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold"
            style={{ borderColor: palette.border, color: palette.primary }}
          >
            <Volume2 className="h-3.5 w-3.5" />
            Tester « Bonjour »
          </button>
        </div>
      )}
    </div>
  );
}
