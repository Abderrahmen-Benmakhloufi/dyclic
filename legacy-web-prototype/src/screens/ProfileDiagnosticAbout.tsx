import React, { useState } from 'react';
import {
  Brain,
  ChevronRight,
  Info,
  RotateCcw,
  School,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  contrastLabel,
  getProfileDimensions,
  levelLabel,
  useApp,
} from '../context/AppContext';
import { DIAGNOSTIC_QUESTIONS, FREQUENCY_LABELS } from '../data/dyclicData';
import type { DiagnosticLevel, LearnerLevel } from '../types/dyclic';

function levelBadgeColors(level: DiagnosticLevel) {
  switch (level) {
    case 'none':
      return { label: 'Léger / Confortable', bg: '#DFFBE8', text: '#2D7A4F', bar: '#5A9B6E' };
    case 'mild':
      return { label: 'Modéré léger', bg: '#FFF9C4', text: '#8A6A00', bar: '#D4A017' };
    case 'moderate':
      return { label: 'Modéré', bg: '#FFE5CC', text: '#9B5400', bar: '#E07B54' };
    case 'severe':
      return { label: 'Soutien prioritaire', bg: '#FFD6D6', text: '#9B1A1A', bar: '#C0392B' };
  }
}

export function ProfileScreen() {
  const {
    settings,
    palette,
    profile,
    updateSettings,
    setSettingsSheetOpen,
    navigate,
    resetProfile,
  } = useApp();

  const dimensions = getProfileDimensions(profile);
  const cycles: Array<{ id: LearnerLevel; title: string; sub: string; img: string }> = [
    { id: 'primaire', title: 'Primaire', sub: 'École primaire (7–11 ans)', img: '/assets/images/ui/cycle_primaire.png' },
    { id: 'moyen', title: 'Moyen / Collège', sub: '1e–4e AM / Collège', img: '/assets/images/ui/cycle_college.png' },
    { id: 'secondaire', title: 'Lycée', sub: 'Enseignement secondaire', img: '/assets/images/ui/cycle_lycee.png' },
  ];

  return (
    <div className="space-y-5 pb-24">
      {/* Cycle Card */}
      <div
        className="space-y-3 rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center gap-2">
          <School className="h-5 w-5" style={{ color: palette.primary }} />
          <h2 className="text-base font-bold" style={{ color: palette.textPrimary }}>
            Cycle scolaire de l’élève
          </h2>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {cycles.map((c) => {
            const active = settings.learnerLevel === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => updateSettings({ learnerLevel: c.id })}
                className="flex items-center gap-3 rounded-2xl border p-3 text-left transition"
                style={{
                  backgroundColor: active ? 'rgba(107,91,149,0.12)' : palette.background,
                  borderColor: active ? palette.primary : palette.border,
                }}
              >
                <img src={c.img} alt="" className="h-10 w-10 shrink-0 object-contain" />
                <div>
                  <p className="text-sm font-bold" style={{ color: palette.textPrimary }}>
                    {c.title}
                  </p>
                  <p className="text-xs" style={{ color: palette.textSecondary }}>
                    {c.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Diagnostic Profile Card */}
      <div
        className="space-y-4 rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Brain className="h-5 w-5" style={{ color: palette.primary }} />
            <div>
              <h2 className="text-base font-bold" style={{ color: palette.textPrimary }}>
                Profil cognitif
              </h2>
              <p className="text-xs" style={{ color: palette.textSecondary }}>
                {profile.diagnosticCompleted
                  ? 'Bilan personnalisé complété — utilisé pour adapter les aides IA.'
                  : 'Profil équilibré par défaut. Fais le questionnaire (23 questions) pour personnaliser.'}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {profile.diagnosticCompleted && (
              <button
                type="button"
                onClick={resetProfile}
                className="flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold"
                style={{ borderColor: palette.border, color: palette.textSecondary }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Réinitialiser
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate({ name: 'diagnostic' })}
              className="rounded-xl px-4 py-2 text-xs font-bold text-white"
              style={{ backgroundColor: palette.primary }}
            >
              {profile.diagnosticCompleted ? 'Refaire le bilan' : 'Faire le bilan'}
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {dimensions.map((dim) => {
            const colors = levelBadgeColors(dim.level);
            return (
              <div
                key={dim.name}
                className="space-y-2 rounded-xl border p-3.5"
                style={{ backgroundColor: palette.background, borderColor: palette.border }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold" style={{ color: palette.textPrimary }}>
                    {dim.emoji} {dim.name}
                  </span>
                  <span
                    className="rounded-lg px-2 py-0.5 text-[11px] font-bold"
                    style={{ backgroundColor: colors.bg, color: colors.text }}
                  >
                    {colors.label}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/10">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${dim.score}%`, backgroundColor: colors.bar }}
                  />
                </div>
                {dim.flags.length > 0 && (
                  <p className="text-xs" style={{ color: palette.textSecondary }}>
                    Repères : {dim.flags.join(' · ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Typography Summary & Shortcuts */}
      <div
        className="space-y-3 rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5" style={{ color: palette.primary }} />
            <h2 className="text-base font-bold" style={{ color: palette.textPrimary }}>
              Confort visuel actuel
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSettingsSheetOpen(true)}
            className="text-xs font-bold"
            style={{ color: palette.primary }}
          >
            Modifier →
          </button>
        </div>

        <p className="text-sm" style={{ color: palette.textSecondary }}>
          Police <strong>{settings.fontFamily}</strong> · Taille <strong>{settings.fontSize} px</strong> · Interligne{' '}
          <strong>{settings.lineHeight.toFixed(2)}×</strong> · Thème <strong>{contrastLabel(settings.contrastPreset)}</strong>
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => navigate({ name: 'reading_calibration' })}
            className="flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold"
            style={{ borderColor: palette.border, color: palette.primary }}
          >
            <Sparkles className="h-4 w-4" />
            Calibrage guidé en 3 étapes
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'about' })}
            className="flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold"
            style={{ borderColor: palette.border, color: palette.textPrimary }}
          >
            <Info className="h-4 w-4" />
            À propos de Dyclic
          </button>
        </div>
      </div>
    </div>
  );
}

export function DiagnosticScreen() {
  const { palette, saveDiagnosticAnswers, navigate } = useApp();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const q = DIAGNOSTIC_QUESTIONS[idx];
  const progress = Math.round(((idx + 1) / DIAGNOSTIC_QUESTIONS.length) * 100);

  const selectAnswer = (score: number) => {
    const nextAnswers = { ...answers, [q.id]: score };
    setAnswers(nextAnswers);
    if (idx + 1 < DIAGNOSTIC_QUESTIONS.length) {
      setIdx(idx + 1);
    } else {
      saveDiagnosticAnswers(nextAnswers);
      navigate({ name: 'tabs', tab: 'profile' });
    }
  };

  return (
    <div className="space-y-5 pb-16">
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-bold" style={{ color: palette.textSecondary }}>
          <span>
            {q.categoryEmoji} {q.categoryName}
          </span>
          <span>
            Question {idx + 1} / {DIAGNOSTIC_QUESTIONS.length}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progress}%`, backgroundColor: palette.primary }}
          />
        </div>
      </div>

      <div
        className="space-y-5 rounded-2xl border p-5 sm:p-6"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <p className="text-lg font-bold leading-relaxed" style={{ color: palette.textPrimary }}>
          {q.text}
        </p>

        {q.type === 'yesNo' && (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => selectAnswer(2)}
              className="min-h-[54px] rounded-xl border text-base font-bold transition active:scale-95"
              style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
            >
              Oui
            </button>
            <button
              type="button"
              onClick={() => selectAnswer(0)}
              className="min-h-[54px] rounded-xl border text-base font-bold transition active:scale-95"
              style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
            >
              Non
            </button>
          </div>
        )}

        {q.type === 'frequency' && (
          <div className="space-y-2">
            {FREQUENCY_LABELS.map((lbl, scoreIdx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => selectAnswer(scoreIdx)}
                className="flex min-h-[48px] w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-base font-bold transition active:scale-[0.99]"
                style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
              >
                <span>{lbl}</span>
                <ChevronRight className="h-4 w-4" style={{ color: palette.primary }} />
              </button>
            ))}
          </div>
        )}

        {q.type === 'multiChoice' && q.choices && (
          <div className="space-y-2">
            {q.choices.map((choice, cIdx) => {
              const scoreMap = [0, 1, 3, 4];
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => selectAnswer(scoreMap[cIdx] ?? 0)}
                  className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-bold transition active:scale-[0.99]"
                  style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
                >
                  <span>{choice}</span>
                  <ChevronRight className="h-4 w-4 shrink-0" style={{ color: palette.primary }} />
                </button>
              );
            })}
          </div>
        )}

        {idx > 0 && (
          <button
            type="button"
            onClick={() => setIdx((i) => i - 1)}
            className="text-xs font-bold"
            style={{ color: palette.textSecondary }}
          >
            ← Revenir à la question précédente
          </button>
        )}
      </div>
    </div>
  );
}

export function AboutScreen() {
  const { palette, settings } = useApp();
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const copyEmail = (email: string) => {
    navigator.clipboard?.writeText(email).catch(() => {});
    setCopiedEmail(email);
    window.setTimeout(() => setCopiedEmail(null), 3000);
  };

  return (
    <div className="space-y-5 pb-16">
      {/* 1. Hero Card */}
      <div
        className="space-y-4 rounded-2xl border p-5 sm:p-6"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center gap-4">
          <img
            src="/assets/images/logo/AideLecture_Logo_Purple_Transparent.png"
            alt="Logo AideLecture"
            className="h-16 w-16 object-contain"
          />
          <div>
            <h2 className="text-xl font-bold" style={{ color: palette.textPrimary }}>
              AideLecture (Dyclic)
            </h2>
            <p className="text-sm font-semibold" style={{ color: palette.primary }}>
              Version 1.0.17 · Pédagogie &amp; Accessibilité · Cycle : {levelLabel(settings.learnerLevel)}
            </p>
          </div>
        </div>

        <p className="text-base leading-relaxed" style={{ color: palette.textPrimary }}>
          Une application bienveillante conçue pour accompagner les apprenants de FLE rencontrant des difficultés de lecture
        </p>

        <div className="pt-1">
          <a
            href="/landing.html"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold"
            style={{ borderColor: palette.border, color: palette.primary }}
          >
            Voir la page de présentation (5 piliers)
          </a>
        </div>
      </div>

      {/* 2. Team Section */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold" style={{ color: palette.textPrimary }}>
            👥 L’Équipe du projet
          </h3>
          <span
            className="rounded-lg px-2.5 py-1 text-xs font-bold"
            style={{ backgroundColor: palette.surface, color: palette.textSecondary, border: `1px solid ${palette.border}` }}
          >
            3 Contributeurs
          </span>
        </div>

        <div
          className="divide-y rounded-2xl border"
          style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        >
          {/* Fondatrice */}
          <div className="space-y-2 p-4">
            <p className="text-base font-bold" style={{ color: palette.textPrimary }}>
              Baali Douaa Meymouna
            </p>
            <p className="text-xs font-bold" style={{ color: palette.primary }}>
              Fondatrice &amp; Conception pédagogique
            </p>
            <p className="text-xs leading-relaxed" style={{ color: palette.textSecondary }}>
              Diplômée de l’École Normale Supérieure de Bou Saâda en langue française.
            </p>
            <button
              type="button"
              onClick={() => copyEmail('aidelecture@gmail.com')}
              className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95"
              style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
            >
              <span>✉️ aidelecture@gmail.com</span>
            </button>
          </div>

          {/* Accompagnement Scientifique */}
          <div className="space-y-2 p-4">
            <p className="text-xs font-bold text-emerald-700">
              Accompagnement Scientifique &amp; Didactique
            </p>
            <div
              className="rounded-xl p-3"
              style={{ backgroundColor: palette.background }}
            >
              <p className="text-sm font-bold" style={{ color: palette.textPrimary }}>
                Benkouider Lamine
              </p>
              <p className="mt-0.5 text-xs" style={{ color: palette.textSecondary }}>
                Accompagnement scientifique &amp; didactique
              </p>
            </div>
          </div>

          {/* Développeur */}
          <div className="space-y-2 p-4">
            <p className="text-base font-bold" style={{ color: palette.textPrimary }}>
              Benmakhloufi Abderrahmen
            </p>
            <p className="text-xs font-bold text-orange-700">
              Développeur &amp; Concepteur logiciel
            </p>
            <button
              type="button"
              onClick={() => copyEmail('fostoq.dev@gmail.com')}
              className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95"
              style={{ backgroundColor: palette.background, borderColor: palette.border, color: palette.textPrimary }}
            >
              <span>✉️ fostoq.dev@gmail.com</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Engagements & Éthique */}
      <div
        className="space-y-3 rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <h3 className="text-base font-bold" style={{ color: palette.textPrimary }}>
          🛡️ Engagements &amp; Éthique
        </h3>
        <div className="space-y-2 text-sm" style={{ color: palette.textSecondary }}>
          <p>• <strong>100% Confidentiel :</strong> aucun compte obligatoire pour apprendre ; réglages et brouillons restent locaux.</p>
          <p>• <strong>Validation Scientifique &amp; Didactique :</strong> approches probantes de la remédiation cognitive et des troubles DYS.</p>
          <p>• <strong>Inclusion Totale &amp; Gratuité :</strong> sans publicité, au service de chaque apprenant.</p>
        </div>
      </div>

      {/* 4. Contacter l'équipe */}
      <div className="space-y-2 text-center">
        <a
          href="mailto:aidelecture@gmail.com"
          onClick={() => {
            copyEmail('aidelecture@gmail.com');
          }}
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-bold text-white shadow-sm transition active:scale-[0.99]"
          style={{ backgroundColor: palette.primary }}
        >
          ✉️ Contacter l’équipe
        </a>
        {copiedEmail && (
          <p className="text-xs font-bold text-emerald-700">
            ✓ Email copié : {copiedEmail}
          </p>
        )}
      </div>
    </div>
  );
}
