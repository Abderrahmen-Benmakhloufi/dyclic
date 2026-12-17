import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { getFontCss } from '../components/AppShell';
import { contrastLabel, useApp } from '../context/AppContext';
import {
  READING_PALETTES,
  type ContrastPreset,
  type FontFamilyChoice,
} from '../types/dyclic';

export function ReadingCalibrationScreen() {
  const { settings, updateSettings, navigate } = useApp();
  const [step, setStep] = useState(0);

  const [fontFamily, setFontFamily] = useState<FontFamilyChoice>(settings.fontFamily);
  const [fontSize, setFontSize] = useState(settings.fontSize);
  const [lineHeight, setLineHeight] = useState(settings.lineHeight);
  const [letterSpacing, setLetterSpacing] = useState(settings.letterSpacing);
  const [wordSpacing, setWordSpacing] = useState(settings.wordSpacing);
  const [contrastPreset, setContrastPreset] = useState<ContrastPreset>(settings.contrastPreset);

  const pal = READING_PALETTES[contrastPreset];

  const completeCalibration = () => {
    updateSettings({
      fontFamily,
      fontSize,
      lineHeight,
      letterSpacing,
      wordSpacing,
      contrastPreset,
      hasCompletedCalibration: true,
    });
    navigate({ name: 'reading_support' });
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Progress */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-1 gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 flex-1 rounded-full transition-colors"
              style={{
                backgroundColor: i <= step ? pal.primary : pal.border,
              }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={completeCalibration}
          className="text-sm font-bold"
          style={{ color: pal.primary }}
        >
          Passer
        </button>
      </div>

      {/* Live Preview Box */}
      <div
        className="rounded-2xl border p-5 shadow-sm"
        style={{
          backgroundColor: pal.surface,
          borderColor: pal.border,
          color: pal.textPrimary,
          fontFamily: getFontCss(fontFamily),
          fontSize: `${fontSize}px`,
          lineHeight,
          letterSpacing: `${letterSpacing}px`,
          wordSpacing: `${wordSpacing}px`,
        }}
      >
        <p className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: pal.primary, letterSpacing: '0.05em' }}>
          Aperçu en direct
        </p>
        <p>
          Le petit chat observe les oiseaux dans le jardin calme. Chaque mot reste clair, aéré et agréable à lire sans fatigue.
        </p>
      </div>

      {/* Step Content */}
      <div
        className="rounded-2xl border p-5"
        style={{ backgroundColor: pal.surface, borderColor: pal.border, color: pal.textPrimary }}
      >
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Étape 1/3 : Choisis ta police et la taille</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {(['Atkinson Hyperlegible', 'Lexend', 'OpenDyslexic', 'System'] as FontFamilyChoice[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFontFamily(f)}
                  style={{
                    fontFamily: getFontCss(f),
                    backgroundColor: fontFamily === f ? pal.primary : pal.background,
                    color: fontFamily === f ? '#FFF' : pal.textPrimary,
                    borderColor: fontFamily === f ? pal.primary : pal.border,
                  }}
                  className="min-h-[48px] rounded-xl border px-3 text-sm font-bold"
                >
                  {f}
                </button>
              ))}
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Taille du texte</span>
                <span style={{ color: pal.primary }}>{fontSize} px</span>
              </div>
              <input
                type="range"
                min={14}
                max={28}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-[#6B5B95]"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Étape 2/3 : Aère les lignes et les lettres</h2>
            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Interligne</span>
                <span style={{ color: pal.primary }}>{lineHeight.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={1.4}
                max={2.1}
                step={0.05}
                value={lineHeight}
                onChange={(e) => setLineHeight(Number(e.target.value))}
                className="w-full accent-[#6B5B95]"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Espacement des lettres</span>
                <span style={{ color: pal.primary }}>{letterSpacing.toFixed(1)} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={0.25}
                value={letterSpacing}
                onChange={(e) => setLetterSpacing(Number(e.target.value))}
                className="w-full accent-[#6B5B95]"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Espacement des mots</span>
                <span style={{ color: pal.primary }}>{wordSpacing.toFixed(1)} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.5}
                value={wordSpacing}
                onChange={(e) => setWordSpacing(Number(e.target.value))}
                className="w-full accent-[#6B5B95]"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Étape 3/3 : Choisis le thème le plus reposant</h2>
            <div className="grid grid-cols-2 gap-3">
              {(['creme', 'clair', 'bleu', 'sombre'] as ContrastPreset[]).map((p) => {
                const pColors = READING_PALETTES[p];
                const active = contrastPreset === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setContrastPreset(p)}
                    className="flex min-h-[56px] items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold"
                    style={{
                      backgroundColor: pColors.background,
                      color: pColors.textPrimary,
                      borderColor: active ? pal.primary : pColors.border,
                      boxShadow: active ? `0 0 0 2px ${pal.primary}` : undefined,
                    }}
                  >
                    {contrastLabel(p)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="flex min-h-[48px] items-center gap-1 rounded-xl border px-4 font-bold disabled:opacity-40"
          style={{ borderColor: pal.border, backgroundColor: pal.surface, color: pal.textPrimary }}
        >
          <ChevronLeft className="h-5 w-5" />
          Précédent
        </button>

        {step < 2 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="flex min-h-[48px] items-center gap-1 rounded-xl px-6 font-bold text-white"
            style={{ backgroundColor: pal.primary }}
          >
            Suivant
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={completeCalibration}
            className="flex min-h-[48px] items-center gap-2 rounded-xl px-6 font-bold text-white"
            style={{ backgroundColor: pal.primary }}
          >
            <Check className="h-5 w-5" />
            Enregistrer et lire
          </button>
        )}
      </div>
    </div>
  );
}
