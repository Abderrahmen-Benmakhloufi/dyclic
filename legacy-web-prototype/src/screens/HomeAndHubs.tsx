import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp, levelLabel } from '../context/AppContext';
import { getFontCss } from '../components/AppShell';
import type { LearnerLevel } from '../types/dyclic';

function avatarForLevel(level: LearnerLevel): string {
  switch (level) {
    case 'primaire':
      return '/assets/images/ui/avatar_primaire.png';
    case 'secondaire':
      return '/assets/images/ui/avatar_lycee.png';
    case 'moyen':
    default:
      return '/assets/images/ui/avatar_college.png';
  }
}

interface FeatureCardProps {
  image: string;
  title: string;
  description: string;
  onClick: () => void;
  accentColor?: string;
}

function FeatureCard({ image, title, description, onClick, accentColor }: FeatureCardProps) {
  const { palette, settings } = useApp();
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-[18px] border p-4 text-left shadow-[0_3px_10px_rgba(0,0,0,0.04)] transition active:scale-[0.985]"
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        fontFamily: getFontCss(settings.fontFamily),
      }}
    >
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] p-1.5"
        style={{
          backgroundColor: accentColor
            ? accentColor
            : palette.isDark
              ? 'rgba(255,255,255,0.06)'
              : '#F8F7F4',
        }}
      >
        <img src={image} alt="" className="h-10 w-10 object-contain" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[18px] font-bold leading-snug" style={{ color: palette.textPrimary }}>
          {title}
        </p>
        <p className="mt-0.5 text-[15px] leading-snug" style={{ color: palette.textSecondary }}>
          {description}
        </p>
      </div>
      <ChevronRight className="h-6 w-6 shrink-0" style={{ color: palette.primary }} />
    </button>
  );
}

export function HomeScreen() {
  const { settings, palette, navigate } = useApp();

  const openReading = () => {
    if (!settings.hasCompletedCalibration) {
      navigate({ name: 'reading_calibration' });
    } else {
      navigate({ name: 'reading_support' });
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Greeting Header */}
      <div className="flex items-center gap-3.5 pt-1">
        <img
          src={avatarForLevel(settings.learnerLevel)}
          alt="Mascotte Dyclic"
          className="h-12 w-12 shrink-0 rounded-2xl object-contain"
        />
        <div className="min-w-0 flex-1">
          <h1
            className="text-2xl font-bold sm:text-[26px]"
            style={{ color: palette.textPrimary, fontFamily: getFontCss(settings.fontFamily) }}
          >
            Bonjour !
          </h1>
          <p className="text-[16px]" style={{ color: palette.textSecondary }}>
            Que souhaitez-vous faire aujourd’hui ? ({levelLabel(settings.learnerLevel)})
          </p>
        </div>
      </div>

      {/* Section 1 : LECTURE & COMPRÉHENSION */}
      <section className="space-y-3">
        <h2 className="text-[15px] font-bold" style={{ color: palette.textPrimary }}>
          📖 Lecture &amp; Compréhension
        </h2>
        <FeatureCard
          image="/assets/images/ui/feat_reading.png"
          title="M’aider à lire"
          description="Faciliter la lecture et le confort visuel"
          onClick={openReading}
        />
        <FeatureCard
          image="/assets/images/ui/feat_simplify.png"
          title="Simplifier le texte"
          description="Rendre un texte plus court et accessible"
          onClick={() => navigate({ name: 'simplify' })}
        />
        <FeatureCard
          image="/assets/images/ui/feat_tts.png"
          title="Écouter le texte"
          description="Synthèse vocale mot à mot"
          onClick={() => navigate({ name: 'tts' })}
        />
      </section>

      {/* Section 2 : ÉCRITURE & RÉDACTION */}
      <section className="space-y-3">
        <h2 className="text-[15px] font-bold" style={{ color: palette.textPrimary }}>
          ✏️ Écriture &amp; Rédaction
        </h2>
        <FeatureCard
          image="/assets/images/ui/feat_writing.png"
          title="M’aider à écrire"
          description="Corriger et valoriser ma rédaction avec l’IA"
          onClick={() => navigate({ name: 'writing' })}
        />
        <FeatureCard
          image="/assets/images/ui/feat_instructions.png"
          title="Expliquer la consigne"
          description="Comprendre le sujet d’exercice pas à pas"
          onClick={() => navigate({ name: 'instructions_ai' })}
        />
      </section>

      {/* Section 3 : DÉCODAGE & PHONÉTIQUE */}
      <section className="space-y-3">
        <h2 className="text-[15px] font-bold" style={{ color: palette.textPrimary }}>
          🔤 Apprentissage des sons &amp; Décodage
        </h2>
        <FeatureCard
          image="/assets/images/ui/feat_decoding.png"
          title="Aide au décodage & Quiz"
          description="Découvrir comment se prononcent les lettres et les sons"
          onClick={() => navigate({ name: 'decoding' })}
        />
      </section>

      <p
        className="pt-2 text-center text-xs font-semibold opacity-60"
        style={{ color: palette.textSecondary }}
      >
        Dyclic · v1.0.17
      </p>
    </div>
  );
}

export function ReadingHubScreen() {
  const { palette, navigate } = useApp();
  return (
    <div className="space-y-4 pb-24">
      <div
        className="flex items-center gap-3.5 rounded-[20px] border p-4"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: 'rgba(107, 91, 149, 0.12)' }}
        >
          <img src="/assets/images/ui/feat_reading.png" alt="" className="h-9 w-9 object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
            Espace Lecture
          </h1>
          <p className="text-sm" style={{ color: palette.textSecondary }}>
            Adapte l’affichage du texte à tes yeux ou simplifie les phrases complexes.
          </p>
        </div>
      </div>

      <FeatureCard
        image="/assets/images/ui/feat_reading.png"
        title="M’aider à lire"
        description="Syllabes visuelles, lettres miroirs (b/d/p/q), lettres muettes et règle de lecture."
        onClick={() => navigate({ name: 'reading_support' })}
      />
      <FeatureCard
        image="/assets/images/ui/feat_simplify.png"
        title="Simplifier le texte"
        description="Alléger un texte difficile selon la méthode FALC avec résumé et glossaire."
        onClick={() => navigate({ name: 'simplify' })}
      />
      <FeatureCard
        image="/assets/images/ui/feat_decoding.png"
        title="Aide au décodage & Quiz"
        description="Réviser les sons complexes (ch, ph, g, s, c) et s’entraîner par le jeu."
        onClick={() => navigate({ name: 'decoding' })}
      />
    </div>
  );
}

export function ListeningHubScreen() {
  const { palette, navigate } = useApp();
  return (
    <div className="space-y-4 pb-24">
      <div
        className="flex items-center gap-3.5 rounded-[20px] border p-4"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: 'rgba(168, 195, 176, 0.25)' }}
        >
          <img src="/assets/images/ui/feat_tts.png" alt="" className="h-9 w-9 object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
            Espace Écoute
          </h1>
          <p className="text-sm" style={{ color: palette.textSecondary }}>
            Écoute tes cours à voix haute avec suivi mot à mot pour soulager la lecture.
          </p>
        </div>
      </div>

      <FeatureCard
        image="/assets/images/ui/feat_tts.png"
        title="Écouter le texte"
        description="Colle ou écris ton texte et lance la synthèse vocale française avec vitesse réglable."
        onClick={() => navigate({ name: 'tts' })}
      />
      <FeatureCard
        image="/assets/images/ui/quiz_audio_headset.png"
        title="Quiz audio de décodage"
        description="Entraîne ton oreille à distinguer les sons (/g/ vs /ʒ/, /s/ vs /z/, lettres muettes)."
        onClick={() => navigate({ name: 'decoding_quiz' })}
      />
    </div>
  );
}

export function WritingHubScreen() {
  const { palette, navigate } = useApp();
  return (
    <div className="space-y-4 pb-24">
      <div
        className="flex items-center gap-3.5 rounded-[20px] border p-4"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: 'rgba(230, 81, 0, 0.12)' }}
        >
          <img src="/assets/images/ui/feat_writing.png" alt="" className="h-9 w-9 object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
            Espace Écriture
          </h1>
          <p className="text-sm" style={{ color: palette.textSecondary }}>
            Rédige en toute confiance avec l’aide de l’IA et décortique tes consignes scolaires.
          </p>
        </div>
      </div>

      <FeatureCard
        image="/assets/images/ui/feat_writing.png"
        title="M’aider à écrire"
        description="Correction bienveillante de tes textes, détection des confusions et indices pédagogiques."
        onClick={() => navigate({ name: 'writing' })}
      />
      <FeatureCard
        image="/assets/images/ui/feat_instructions.png"
        title="Expliquer la consigne"
        description="Comprendre ce que demande un exercice scolaire pas à pas avec repérage des actions."
        onClick={() => navigate({ name: 'instructions_ai' })}
      />
      <FeatureCard
        image="/assets/images/ui/clipboard_quiz.png"
        title="Banque de consignes scolaires"
        description="Parcourir 17 consignes types décortiquées par cycle (Primaire, Collège, Lycée)."
        onClick={() => navigate({ name: 'instructions_bank' })}
      />
    </div>
  );
}
