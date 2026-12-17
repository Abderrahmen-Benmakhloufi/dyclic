import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Headphones,
  Home,
  Info,
  Menu,
  PenLine,
  RotateCcw,
  School,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  contrastLabel,
  levelLabel,
  useApp,
  type NavTab,
} from '../context/AppContext';
import {
  READING_PALETTES,
  type ContrastPreset,
  type FontFamilyChoice,
  type LearnerLevel,
} from '../types/dyclic';

export function getFontCss(choice: FontFamilyChoice): string {
  switch (choice) {
    case 'Lexend':
      return "'Lexend', sans-serif";
    case 'OpenDyslexic':
      return "'OpenDyslexic', sans-serif";
    case 'System':
      return 'system-ui, -apple-system, sans-serif';
    case 'Atkinson Hyperlegible':
    default:
      return "'Atkinson Hyperlegible', sans-serif";
  }
}

export function TopAppBar({
  title,
  showBack = false,
  onBack,
  rightExtra,
}: {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightExtra?: React.ReactNode;
}) {
  const { settings, palette, goBack, setDrawerOpen, setSettingsSheetOpen } = useApp();

  return (
    <header
      className="sticky top-0 z-30 border-b px-4 py-3 backdrop-blur-md transition-colors"
      style={{
        backgroundColor: palette.isDark ? 'rgba(18, 24, 38, 0.92)' : 'rgba(248, 247, 244, 0.94)',
        borderColor: palette.border,
        color: palette.textPrimary,
      }}
    >
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {showBack ? (
            <button
              type="button"
              onClick={onBack ?? goBack}
              aria-label="Retour"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition active:scale-95"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.textPrimary,
              }}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menu principal"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition active:scale-95"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.textPrimary,
              }}
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {title ? (
            <h1 className="truncate text-lg font-bold sm:text-xl">{title}</h1>
          ) : (
            <button
              type="button"
              onClick={() => setSettingsSheetOpen(true)}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold transition active:scale-95"
              style={{
                backgroundColor: palette.isDark ? 'rgba(167,139,250,0.16)' : 'rgba(107,91,149,0.12)',
                color: palette.primary,
              }}
            >
              <School className="h-4 w-4 shrink-0" />
              <span>{levelLabel(settings.learnerLevel)}</span>
              <ChevronDown className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {rightExtra}
          <button
            type="button"
            onClick={() => setSettingsSheetOpen(true)}
            aria-label="Réglages de lecture"
            title="Réglages de lecture"
            className="flex h-11 items-center gap-2 rounded-xl border px-3 text-sm font-bold transition active:scale-95"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.border,
              color: palette.primary,
            }}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Réglages</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function BottomNavBar({ activeTab }: { activeTab: NavTab }) {
  const { palette, navigate } = useApp();

  const items: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Accueil', icon: <Home className="h-5 w-5" /> },
    { id: 'reading_hub', label: 'Lecture', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'listening_hub', label: 'Écoute', icon: <Headphones className="h-5 w-5" /> },
    { id: 'writing_hub', label: 'Écriture', icon: <PenLine className="h-5 w-5" /> },
    { id: 'profile', label: 'Profil', icon: <User className="h-5 w-5" /> },
  ];

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-30 border-t px-2 py-1.5 backdrop-blur-md"
      style={{
        backgroundColor: palette.isDark ? 'rgba(30, 38, 56, 0.96)' : 'rgba(255, 255, 255, 0.96)',
        borderColor: palette.border,
      }}
    >
      <div className="mx-auto grid max-w-3xl grid-cols-5 gap-1">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate({ name: 'tabs', tab: item.id })}
              className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-xs font-bold transition active:scale-95"
              style={{
                backgroundColor: isActive
                  ? palette.isDark
                    ? 'rgba(167,139,250,0.16)'
                    : 'rgba(107,91,149,0.12)'
                  : 'transparent',
                color: isActive ? palette.primary : palette.textSecondary,
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AppDrawer() {
  const { drawerOpen, setDrawerOpen, navigate, palette, settings } = useApp();
  if (!drawerOpen) return null;

  const links: Array<{ label: string; sub: string; emoji: string; action: () => void }> = [
    { label: 'Accueil', sub: 'Tous les outils Dyclic', emoji: '🏠', action: () => navigate({ name: 'tabs', tab: 'home' }) },
    { label: 'M’aider à lire', sub: 'Syllabes, lettres miroirs, règle', emoji: '📖', action: () => navigate({ name: 'reading_support' }) },
    { label: 'Écouter le texte', sub: 'Synthèse vocale mot à mot', emoji: '🔊', action: () => navigate({ name: 'tts' }) },
    { label: 'Simplifier le texte', sub: 'Résumé & FALC avec IA', emoji: '📝', action: () => navigate({ name: 'simplify' }) },
    { label: 'M’aider à écrire', sub: 'Correction bienveillante DYS', emoji: '✏️', action: () => navigate({ name: 'writing' }) },
    { label: 'Expliquer la consigne', sub: 'Décomposition pas à pas', emoji: '💡', action: () => navigate({ name: 'instructions_ai' }) },
    { label: 'Banque de consignes', sub: 'Exercices types du programme', emoji: '📚', action: () => navigate({ name: 'instructions_bank' }) },
    { label: 'Aide au décodage & Quiz', sub: 'Sons complexes et lettres', emoji: '🔤', action: () => navigate({ name: 'decoding' }) },
    { label: 'Calibrage de lecture', sub: 'Régler police et confort en 3 étapes', emoji: '🎯', action: () => navigate({ name: 'reading_calibration' }) },
    { label: 'Profil cognitif', sub: 'Questionnaire de profil adapté', emoji: '🧠', action: () => navigate({ name: 'diagnostic' }) },
    { label: 'À propos de Dyclic', sub: 'Mission & approche pédagogique', emoji: 'ℹ️', action: () => navigate({ name: 'about' }) },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto border-r p-5 shadow-xl"
        style={{
          backgroundColor: palette.background,
          borderColor: palette.border,
          color: palette.textPrimary,
        }}
      >
        <div className="mb-5 flex items-center justify-between border-b pb-4" style={{ borderColor: palette.border }}>
          <div className="flex items-center gap-3">
            <img
              src="/assets/images/ui/app_logo_mark.png"
              alt="Logo Dyclic"
              className="h-11 w-11 rounded-xl object-contain"
            />
            <div>
              <p className="text-lg font-bold">Dyclic</p>
              <p className="text-xs font-semibold" style={{ color: palette.primary }}>
                Cycle {levelLabel(settings.learnerLevel)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border"
            style={{ borderColor: palette.border, backgroundColor: palette.surface }}
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          {links.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition hover:opacity-90 active:scale-[0.99]"
              style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}
            >
              <span className="text-xl">{item.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{item.label}</p>
                <p className="truncate text-xs" style={{ color: palette.textSecondary }}>
                  {item.sub}
                </p>
              </div>
            </button>
          ))}
          <a
            href="/landing.html"
            className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition hover:opacity-90"
            style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}
          >
            <span className="text-xl">🌐</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">Page de présentation</p>
              <p className="truncate text-xs" style={{ color: palette.textSecondary }}>
                Les 5 piliers AideLecture
              </p>
            </div>
          </a>
        </div>
      </aside>
    </div>
  );
}

export function ReadingSettingsSheet() {
  const {
    settings,
    palette,
    updateSettings,
    resetSettings,
    settingsSheetOpen,
    setSettingsSheetOpen,
    navigate,
  } = useApp();

  if (!settingsSheetOpen) return null;

  const fonts: Array<{ id: FontFamilyChoice; label: string }> = [
    { id: 'Atkinson Hyperlegible', label: 'Atkinson' },
    { id: 'Lexend', label: 'Lexend' },
    { id: 'OpenDyslexic', label: 'OpenDyslexic' },
    { id: 'System', label: 'Système' },
  ];

  const presets: ContrastPreset[] = ['creme', 'clair', 'bleu', 'sombre'];
  const levels: LearnerLevel[] = ['primaire', 'moyen', 'secondaire'];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Light translucent barrier (~15%) so live text preview stays visible above */}
      <div
        className="fixed inset-0 bg-black/15"
        onClick={() => setSettingsSheetOpen(false)}
      />

      <section
        aria-label="Réglages de lecture en direct"
        className="relative z-10 flex max-h-[56vh] w-full max-w-3xl flex-col rounded-t-3xl border-t shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
          color: palette.textPrimary,
        }}
      >
        {/* Drag handle & Header */}
        <div className="flex items-center justify-between border-b px-5 py-3.5" style={{ borderColor: palette.border }}>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" style={{ color: palette.primary }} />
            <h2 className="text-base font-bold sm:text-lg">Réglages d’affichage (aperçu en direct)</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetSettings}
              className="flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold"
              style={{ borderColor: palette.border, color: palette.textSecondary }}
              title="Réinitialiser"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Réinitialiser
            </button>
            <button
              type="button"
              onClick={() => setSettingsSheetOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border"
              style={{ borderColor: palette.border }}
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable controls */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Cycle scolaire */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: palette.textSecondary }}>
              Niveau scolaire
            </p>
            <div className="grid grid-cols-3 gap-2">
              {levels.map((lvl) => {
                const active = settings.learnerLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateSettings({ learnerLevel: lvl })}
                    className="min-h-[44px] rounded-xl border px-3 py-2 text-sm font-bold transition"
                    style={{
                      backgroundColor: active ? palette.primary : palette.background,
                      color: active ? '#FFFFFF' : palette.textPrimary,
                      borderColor: active ? palette.primary : palette.border,
                    }}
                  >
                    {levelLabel(lvl)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Police */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: palette.textSecondary }}>
              Police adaptée
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {fonts.map((f) => {
                const active = settings.fontFamily === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateSettings({ fontFamily: f.id })}
                    style={{
                      fontFamily: getFontCss(f.id),
                      backgroundColor: active ? palette.primary : palette.background,
                      color: active ? '#FFFFFF' : palette.textPrimary,
                      borderColor: active ? palette.primary : palette.border,
                    }}
                    className="min-h-[44px] rounded-xl border px-3 py-2 text-sm font-bold transition"
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Taille du texte</span>
                <span style={{ color: palette.primary }}>{settings.fontSize} px</span>
              </div>
              <input
                type="range"
                min={14}
                max={28}
                step={1}
                value={settings.fontSize}
                onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
                className="w-full accent-[#6B5B95]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Interligne</span>
                <span style={{ color: palette.primary }}>{settings.lineHeight.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={1.4}
                max={2.1}
                step={0.05}
                value={settings.lineHeight}
                onChange={(e) => updateSettings({ lineHeight: Number(e.target.value) })}
                className="w-full accent-[#6B5B95]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Espacement des lettres</span>
                <span style={{ color: palette.primary }}>{settings.letterSpacing.toFixed(1)} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={0.25}
                value={settings.letterSpacing}
                onChange={(e) => updateSettings({ letterSpacing: Number(e.target.value) })}
                className="w-full accent-[#6B5B95]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>Espacement des mots</span>
                <span style={{ color: palette.primary }}>{settings.wordSpacing.toFixed(1)} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.5}
                value={settings.wordSpacing}
                onChange={(e) => updateSettings({ wordSpacing: Number(e.target.value) })}
                className="w-full accent-[#6B5B95]"
              />
            </div>
          </div>

          {/* Contrast Presets */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: palette.textSecondary }}>
              Thème de contraste anti-éblouissement
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {presets.map((p) => {
                const pal = READING_PALETTES[p];
                const active = settings.contrastPreset === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateSettings({ contrastPreset: p })}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition"
                    style={{
                      backgroundColor: pal.background,
                      color: pal.textPrimary,
                      borderColor: active ? palette.primary : pal.border,
                      boxShadow: active ? `0 0 0 2px ${palette.primary}` : undefined,
                    }}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border"
                      style={{ backgroundColor: pal.primary, borderColor: pal.border }}
                    />
                    {contrastLabel(p)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Syllable color count + Focus Ruler + Calibration link */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3" style={{ borderColor: palette.border }}>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold" style={{ color: palette.textSecondary }}>
                Couleurs syllabes :
              </span>
              {[2, 3, 4].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => updateSettings({ syllableColorCount: cnt })}
                  className="h-9 w-9 rounded-xl border text-sm font-bold"
                  style={{
                    backgroundColor: settings.syllableColorCount === cnt ? palette.primary : palette.background,
                    color: settings.syllableColorCount === cnt ? '#FFF' : palette.textPrimary,
                    borderColor: settings.syllableColorCount === cnt ? palette.primary : palette.border,
                  }}
                >
                  {cnt}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSettingsSheetOpen(false);
                navigate({ name: 'reading_calibration' });
              }}
              className="rounded-xl border px-3 py-2 text-xs font-bold"
              style={{ borderColor: palette.border, color: palette.primary }}
            >
              🎯 Assistant de calibrage en 3 étapes
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
