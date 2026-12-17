import React, { useMemo, useRef, useState } from 'react';
import {
  getComplexPhonemes,
  getSilentLetterIndices,
  getVowelEHighlights,
  getContextualLetters,
  phonemeColors,
  segmentFrenchWord,
} from '../services/frenchLinguistics';
import { useApp } from '../context/AppContext';
import { getFontCss } from './AppShell';

interface Token {
  text: string;
  isWord: boolean;
  wordIndex: number;
}

function tokenizeFrenchText(input: string): Token[] {
  const tokens: Token[] = [];
  const regex = /([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)|([^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)/g;
  let match: RegExpExecArray | null;
  let wordCounter = 0;

  while ((match = regex.exec(input)) !== null) {
    if (match[1]) {
      tokens.push({ text: match[1], isWord: true, wordIndex: wordCounter++ });
    } else if (match[2]) {
      tokens.push({ text: match[2], isWord: false, wordIndex: -1 });
    }
  }
  return tokens;
}

interface AdaptedTextRendererProps {
  text: string;
  activeWordIndex?: number | null;
  onWordClick?: (word: string, wordIndex: number) => void;
  focusRulerEnabled?: boolean;
  showAids?: boolean;
}

export function AdaptedTextRenderer({
  text,
  activeWordIndex = null,
  onWordClick,
  focusRulerEnabled = false,
  showAids = true,
}: AdaptedTextRendererProps) {
  const { settings, palette, aids } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [rulerY, setRulerY] = useState<number>(84);

  const tokens = useMemo(() => tokenizeFrenchText(text), [text]);
  const isDark = palette.isDark;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!focusRulerEnabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const y = Math.max(24, Math.min(rect.height - 24, e.clientY - rect.top));
    setRulerY(y);
  };

  const renderCharStyle = (
    char: string,
    charIndex: number,
    word: string,
    silentSet: Set<number>,
    complexMap: ReturnType<typeof getComplexPhonemes>,
    vowelEMap: ReturnType<typeof getVowelEHighlights>,
    contextualMap: ReturnType<typeof getContextualLetters>,
  ): React.CSSProperties => {
    const lower = char.toLowerCase();
    const style: React.CSSProperties = {};

    // 1. Silent letters (italic + muted slate)
    if (showAids && aids.showSilentLetters && silentSet.has(charIndex)) {
      style.color = palette.silentColor;
      style.fontStyle = 'italic';
      style.opacity = 0.78;
      return style;
    }

    // 2. Mirror letters b / d / p / q (highest priority semantic color)
    if (showAids && aids.showMirrorLetters) {
      if (lower === 'b') {
        style.color = palette.mirrorColorB;
        style.fontWeight = 700;
        return style;
      }
      if (lower === 'd') {
        style.color = palette.mirrorColorD;
        style.fontWeight = 700;
        return style;
      }
      if (lower === 'p') {
        style.color = palette.mirrorColorP;
        style.fontWeight = 700;
        return style;
      }
      if (lower === 'q') {
        style.color = palette.mirrorColorQ;
        style.fontWeight = 700;
        return style;
      }
    }

    // 3. Complex phonemes
    if (showAids && aids.showComplexSounds) {
      const hl = complexMap.get(charIndex);
      if (hl) {
        style.color = hl.color;
        style.fontWeight = 700;
        if (hl.isUnderlined) {
          style.textDecoration = 'underline';
          style.textUnderlineOffset = '4px';
        }
        return style;
      }
    }

    // 4. Vowel E variations
    if (showAids && aids.showVowelE) {
      const hl = vowelEMap.get(charIndex);
      if (hl) {
        style.color = hl.color;
        style.fontWeight = 700;
        return style;
      }
    }

    // 5. Contextual letters G, C, S, Z
    if (showAids && aids.showContextualLetters) {
      const hl = contextualMap.get(charIndex);
      if (hl) {
        style.color = hl.color;
        style.fontWeight = 700;
        return style;
      }
    }

    return style;
  };

  // Helper to convert hex color to subtle translucent rgba for syllable background boxes
  const hexToAlphaBg = (hex: string, alpha: number) => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return `rgba(107, 91, 149, ${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const countColors = Math.max(2, Math.min(4, settings.syllableColorCount));
  const bandHalf = Math.max(26, settings.fontSize * settings.lineHeight * 0.95);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onClick={handlePointerMove}
      className="relative overflow-hidden rounded-2xl border p-5 sm:p-6 select-text"
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.textPrimary,
        fontFamily: getFontCss(settings.fontFamily),
        fontSize: `${settings.fontSize}px`,
        lineHeight: settings.lineHeight,
        letterSpacing: `${settings.letterSpacing}px`,
        wordSpacing: `${settings.wordSpacing}px`,
      }}
    >
      <div className="relative z-0 whitespace-pre-wrap break-words">
        {tokens.map((tok, tIdx) => {
          if (!tok.isWord) {
            return <React.Fragment key={tIdx}>{tok.text}</React.Fragment>;
          }

          const word = tok.text;
          const isSpoken = activeWordIndex === tok.wordIndex;
          const silentSet = showAids && aids.showSilentLetters ? getSilentLetterIndices(word) : new Set<number>();
          const complexMap = showAids && aids.showComplexSounds ? getComplexPhonemes(word, isDark) : new Map();
          const vowelEMap = showAids && aids.showVowelE ? getVowelEHighlights(word, isDark) : new Map();
          const contextualMap = showAids && aids.showContextualLetters ? getContextualLetters(word, isDark) : new Map();

          const syllables =
            showAids && aids.showSyllables ? segmentFrenchWord(word) : [word];

          let charOffset = 0;

          return (
            <span
              key={tIdx}
              onClick={(e) => {
                e.stopPropagation();
                onWordClick?.(word, tok.wordIndex);
              }}
              role={onWordClick ? 'button' : undefined}
              tabIndex={onWordClick ? 0 : undefined}
              title={onWordClick ? `Cliquer pour écouter « ${word} »` : undefined}
              className={`inline-block rounded-md transition-colors ${
                onWordClick ? 'cursor-pointer hover:opacity-85' : ''
              }`}
              style={{
                backgroundColor: isSpoken ? '#FFF3CD' : undefined,
                color: isSpoken && isDark ? '#1F2937' : undefined,
                boxShadow: isSpoken ? '0 0 0 2px #F59E0B' : undefined,
                padding: isSpoken ? '0 3px' : undefined,
              }}
            >
              {syllables.map((syl, sIdx) => {
                const sylColor = palette.syllableColors[sIdx % countColors];
                const useBoxes = showAids && aids.showSyllables && syllables.length > 1;
                const isBoxMode = aids.syllableVisualMode === 'translucentBoxes';

                const sylStyle: React.CSSProperties = useBoxes
                  ? isBoxMode
                    ? {
                        backgroundColor: hexToAlphaBg(sylColor, isDark ? 0.22 : 0.11),
                        borderRadius: '5px',
                        padding: '0 2px',
                        marginRight: sIdx < syllables.length - 1 ? '1.5px' : undefined,
                      }
                    : {
                        borderBottom: `2.5px solid ${sylColor}`,
                        paddingBottom: '1px',
                        marginRight: sIdx < syllables.length - 1 ? '2px' : undefined,
                      }
                  : {};

                const chars = Array.from(syl);
                const startOffset = charOffset;
                charOffset += chars.length;

                return (
                  <span key={sIdx} style={sylStyle}>
                    {chars.map((ch, cIdx) => {
                      const absIndex = startOffset + cIdx;
                      const cStyle = renderCharStyle(
                        ch,
                        absIndex,
                        word,
                        silentSet,
                        complexMap,
                        vowelEMap,
                        contextualMap,
                      );
                      return (
                        <span key={cIdx} style={cStyle}>
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </span>
          );
        })}
      </div>

      {/* Focus Ruler / Masque de concentration */}
      {focusRulerEnabled && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <div
            className="absolute inset-x-0 top-0 transition-[height] duration-75"
            style={{
              height: `${Math.max(0, rulerY - bandHalf)}px`,
              backgroundColor: isDark ? 'rgba(9, 13, 22, 0.62)' : 'rgba(30, 41, 59, 0.22)',
            }}
          />
          <div
            className="absolute inset-x-0 border-y-2 transition-[top,height] duration-75"
            style={{
              top: `${Math.max(0, rulerY - bandHalf)}px`,
              height: `${bandHalf * 2}px`,
              borderColor: palette.primary,
              backgroundColor: 'transparent',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 transition-[top] duration-75"
            style={{
              top: `${rulerY + bandHalf}px`,
              backgroundColor: isDark ? 'rgba(9, 13, 22, 0.62)' : 'rgba(30, 41, 59, 0.22)',
            }}
          />
        </div>
      )}
    </div>
  );
}

export { phonemeColors };
