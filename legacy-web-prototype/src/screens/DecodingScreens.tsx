import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Gamepad2,
  Lightbulb,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DECODING_QUIZ_BANK, DECODING_RULES } from '../data/dyclicData';
import { speakWord } from '../services/ttsService';
import type { QuizDifficulty } from '../types/dyclic';

export function DecodingScreen() {
  const { palette, navigate } = useApp();
  const [selectedRuleId, setSelectedRuleId] = useState<string>('all');

  const rulesToShow =
    selectedRuleId === 'all'
      ? DECODING_RULES
      : DECODING_RULES.filter((r) => r.id === selectedRuleId);

  return (
    <div className="space-y-5 pb-16">
      {/* Quiz Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center gap-3.5">
          <img
            src="/assets/images/ui/quiz_audio_headset.png"
            alt=""
            className="h-12 w-12 shrink-0 object-contain"
          />
          <div>
            <h2 className="text-lg font-bold" style={{ color: palette.textPrimary }}>
              Quiz d’entraînement aux sons
            </h2>
            <p className="text-sm" style={{ color: palette.textSecondary }}>
              Teste ton oreille sur les sons G, S, C, CH, PH, E et les lettres muettes.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate({ name: 'decoding_quiz' })}
          className="flex min-h-[48px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-95"
          style={{ backgroundColor: palette.primary }}
        >
          <Gamepad2 className="h-5 w-5" />
          Lancer le quiz
        </button>
      </div>

      {/* Rule Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedRuleId('all')}
          className="rounded-xl border px-3.5 py-2 text-xs font-bold"
          style={{
            backgroundColor: selectedRuleId === 'all' ? palette.primary : palette.surface,
            color: selectedRuleId === 'all' ? '#FFF' : palette.textPrimary,
            borderColor: selectedRuleId === 'all' ? palette.primary : palette.border,
          }}
        >
          Toutes les règles ({DECODING_RULES.length})
        </button>
        {DECODING_RULES.map((rule) => {
          const active = selectedRuleId === rule.id;
          return (
            <button
              key={rule.id}
              type="button"
              onClick={() => setSelectedRuleId(rule.id)}
              className="rounded-xl border px-3.5 py-2 text-xs font-bold"
              style={{
                backgroundColor: active ? palette.primary : palette.surface,
                color: active ? '#FFF' : palette.textPrimary,
                borderColor: active ? palette.primary : palette.border,
              }}
            >
              {rule.letter}
            </button>
          );
        })}
      </div>

      {/* Rules Catalog */}
      <div className="space-y-4">
        {rulesToShow.map((rule) => (
          <div
            key={rule.id}
            className="space-y-3 rounded-2xl border p-4 sm:p-5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-lg font-bold text-white"
                  style={{ backgroundColor: palette.primary }}
                >
                  {rule.letter}
                </span>
                <div>
                  <h3 className="text-base font-bold" style={{ color: palette.textPrimary }}>
                    {rule.titleFr}
                  </h3>
                  <p className="text-sm" style={{ color: palette.textSecondary }}>
                    {rule.overviewFr}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate({ name: 'decoding_quiz', ruleId: rule.id })}
                className="rounded-xl border px-3 py-1.5 text-xs font-bold"
                style={{ borderColor: palette.border, color: palette.primary }}
              >
                Quiz {rule.letter} →
              </button>
            </div>

            <div className="space-y-2.5">
              {rule.subRules.map((sub, sIdx) => (
                <div
                  key={sIdx}
                  className="rounded-xl border p-3.5"
                  style={{ backgroundColor: palette.background, borderColor: palette.border }}
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-lg px-2.5 py-0.5 text-xs font-bold text-white"
                      style={{ backgroundColor: palette.primary }}
                    >
                      Son {sub.soundIpa}
                    </span>
                    <span className="text-sm font-semibold" style={{ color: palette.textPrimary }}>
                      {sub.conditionFr}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {sub.examples.map((ex) => {
                      const hlSet = new Set(ex.highlightIndices);
                      return (
                        <button
                          key={ex.word}
                          type="button"
                          onClick={() => speakWord(ex.word)}
                          title={ex.note}
                          className="flex items-center gap-2 rounded-xl border px-3.5 py-2 text-base font-bold transition active:scale-95"
                          style={{
                            backgroundColor: palette.surface,
                            borderColor: palette.border,
                            color: palette.textPrimary,
                          }}
                        >
                          <span>
                            {Array.from(ex.word).map((ch, idx) => (
                              <span
                                key={idx}
                                style={{
                                  color: hlSet.has(idx) ? palette.primary : undefined,
                                  textDecoration: hlSet.has(idx) ? 'underline' : undefined,
                                  textUnderlineOffset: '3px',
                                }}
                              >
                                {ch}
                              </span>
                            ))}
                          </span>
                          <Volume2 className="h-4 w-4" style={{ color: palette.primary }} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DecodingQuizScreen({ ruleId }: { ruleId?: string }) {
  const { palette } = useApp();
  const [difficulty, setDifficulty] = useState<QuizDifficulty | 'all'>('all');
  const [seed, setSeed] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    void seed;
    let pool = DECODING_QUIZ_BANK;
    if (ruleId) pool = pool.filter((q) => q.ruleId === ruleId);
    if (difficulty !== 'all') pool = pool.filter((q) => q.difficulty === difficulty);
    return [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
  }, [ruleId, difficulty, seed]);

  const current = questions[currentIdx];

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setCurrentIdx(0);
    setSelectedChoice(null);
    setScore(0);
    setFinished(false);
  };

  if (questions.length === 0) {
    return (
      <div
        className="rounded-2xl border p-6 text-center"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <p className="text-base font-bold" style={{ color: palette.textPrimary }}>
          Aucune question pour ce filtre.
        </p>
        <button
          type="button"
          onClick={() => setDifficulty('all')}
          className="mt-3 rounded-xl px-4 py-2 text-sm font-bold text-white"
          style={{ backgroundColor: palette.primary }}
        >
          Voir toutes les questions
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div
        className="space-y-4 rounded-2xl border p-6 text-center"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <img src="/assets/images/ui/trophy_achievement.png" alt="" className="mx-auto h-20 w-20 object-contain" />
        <h2 className="text-2xl font-bold" style={{ color: palette.textPrimary }}>
          Bravo pour ton entraînement !
        </h2>
        <p className="text-lg font-bold" style={{ color: palette.primary }}>
          Score : {score} / {questions.length}
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-2.5 text-base font-bold text-white"
          style={{ backgroundColor: palette.primary }}
        >
          <RotateCcw className="h-5 w-5" />
          Rejouer une série
        </button>
      </div>
    );
  }

  const hlSet = new Set(current.testedIndices);
  const isAnswered = selectedChoice !== null;
  const isCorrect = selectedChoice === current.correctChoiceIndex;

  return (
    <div className="space-y-5 pb-16">
      {/* Difficulty Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Tout' },
            { id: 'decouverte', label: 'Découverte' },
            { id: 'discrimination', label: 'Discrimination' },
            { id: 'defi', label: 'Défi' },
          ].map((d) => {
            const active = difficulty === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDifficulty(d.id as typeof difficulty);
                  setCurrentIdx(0);
                  setSelectedChoice(null);
                  setScore(0);
                  setFinished(false);
                }}
                className="rounded-xl border px-3 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: active ? palette.primary : palette.surface,
                  color: active ? '#FFF' : palette.textPrimary,
                  borderColor: active ? palette.primary : palette.border,
                }}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <span className="text-sm font-bold" style={{ color: palette.primary }}>
          Question {currentIdx + 1} / {questions.length}
        </span>
      </div>

      {/* Question Card */}
      <div
        className="space-y-5 rounded-2xl border p-5 text-center sm:p-6"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <p className="text-sm font-bold uppercase tracking-wide" style={{ color: palette.textSecondary }}>
          Comment se prononce « {current.testedLetter} » dans ce mot ?
        </p>

        <div className="flex items-center justify-center gap-3">
          <p className="text-4xl font-bold tracking-wide" style={{ color: palette.textPrimary }}>
            {Array.from(current.word).map((ch, idx) => (
              <span
                key={idx}
                style={{
                  color: hlSet.has(idx) ? palette.primary : undefined,
                  textDecoration: hlSet.has(idx) ? 'underline' : undefined,
                  textUnderlineOffset: '6px',
                }}
              >
                {ch}
              </span>
            ))}
          </p>
          <button
            type="button"
            onClick={() => speakWord(current.word)}
            className="flex h-12 w-12 items-center justify-center rounded-full text-white shadow-sm transition active:scale-95"
            style={{ backgroundColor: palette.primary }}
            aria-label={`Écouter ${current.word}`}
          >
            <Volume2 className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-2.5 text-left">
          {current.choices.map((choice, cIdx) => {
            const chosen = selectedChoice === cIdx;
            const right = cIdx === current.correctChoiceIndex;
            let border = palette.border;
            let bg = palette.background;
            if (isAnswered) {
              if (right) {
                border = '#5CB85C';
                bg = 'rgba(92, 184, 92, 0.14)';
              } else if (chosen && !right) {
                border = '#D9534F';
                bg = 'rgba(217, 83, 79, 0.14)';
              }
            }

            return (
              <button
                key={cIdx}
                type="button"
                disabled={isAnswered}
                onClick={() => {
                  setSelectedChoice(cIdx);
                  if (cIdx === current.correctChoiceIndex) {
                    setScore((s) => s + 1);
                  }
                }}
                className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-base font-bold transition"
                style={{ backgroundColor: bg, borderColor: border, color: palette.textPrimary }}
              >
                <span>{choice}</span>
                {isAnswered && right && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                {isAnswered && chosen && !right && <XCircle className="h-5 w-5 text-red-600" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="space-y-3 pt-2 text-left">
            <div
              className="flex items-start gap-2.5 rounded-xl border p-3.5 text-sm"
              style={{
                backgroundColor: isCorrect ? 'rgba(92,184,92,0.1)' : 'rgba(245,158,11,0.12)',
                borderColor: isCorrect ? '#5CB85C' : '#F59E0B',
                color: palette.textPrimary,
              }}
            >
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <div>
                <p className="font-bold">{isCorrect ? 'Exact !' : 'À retenir :'}</p>
                <p className="mt-0.5">{current.hintFr}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (currentIdx + 1 < questions.length) {
                  setCurrentIdx((i) => i + 1);
                  setSelectedChoice(null);
                } else {
                  setFinished(true);
                }
              }}
              className="min-h-[48px] w-full rounded-xl px-5 py-2.5 text-base font-bold text-white"
              style={{ backgroundColor: palette.primary }}
            >
              {currentIdx + 1 < questions.length ? 'Question suivante →' : 'Voir mon résultat'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
