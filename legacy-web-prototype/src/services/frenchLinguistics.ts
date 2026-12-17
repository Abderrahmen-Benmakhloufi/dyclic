// French linguistic algorithms ported directly from Dyclic's Dart services:
// - FrenchSyllableService
// - FrenchSilentLetterService
// - FrenchPhonemeService

export interface SoundHighlight {
  type: string;
  label: string;
  soundIpa: string;
  color: string;
  description: string;
  example: string;
  isUnderlined?: boolean;
}

export interface ReadingLegendItem {
  category: 'syllables' | 'rules' | 'sounds' | 'vowel_e' | 'contextual';
  label: string;
  soundIpa: string;
  color: string;
  description: string;
  example: string;
  exampleAudioWord: string;
  isItalic?: boolean;
}

// ── 1. French Syllable Segmentation ─────────────────────────────────────────

const INSEPARABLE_CLUSTERS = new Set([
  'bl', 'cl', 'fl', 'gl', 'pl',
  'br', 'cr', 'dr', 'fr', 'gr', 'pr', 'tr', 'vr',
  'ch', 'ph', 'th', 'gn', 'qu', 'gu',
]);

const VOWEL_GRAPHEMES = [
  'eaux', 'eau', 'œu', 'oeu',
  'aie', 'aies', 'aient', 'ait',
  'aux', 'ai', 'ei', 'au', 'ou', 'eu', 'oi', 'ui',
  'œ', 'æ',
];

const SINGLE_VOWELS = 'aàâäeéèêëiîïoôöuùûüyÿ';

function isVowelChar(ch: string): boolean {
  return ch.length > 0 && SINGLE_VOWELS.includes(ch.toLowerCase());
}

const syllableCache = new Map<string, string[]>();

export function segmentFrenchWord(word: string): string[] {
  if (word.length <= 2) return [word];
  const cached = syllableCache.get(word);
  if (cached) return cached;

  const lower = word.toLowerCase();
  const vowelSpans: Array<{ start: number; end: number }> = [];
  let i = 0;

  while (i < lower.length) {
    let matched = false;
    for (const g of VOWEL_GRAPHEMES) {
      if (lower.startsWith(g, i)) {
        vowelSpans.push({ start: i, end: i + g.length });
        i += g.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    if (isVowelChar(lower[i])) {
      vowelSpans.push({ start: i, end: i + 1 });
    }
    i++;
  }

  if (vowelSpans.length <= 1) {
    return [word];
  }

  const cutIndices: number[] = [];
  for (let k = 0; k < vowelSpans.length - 1; k++) {
    const v1 = vowelSpans[k];
    const v2 = vowelSpans[k + 1];
    const consStart = v1.end;
    const consEnd = v2.start;
    const consLen = consEnd - consStart;

    if (consLen <= 0) {
      cutIndices.push(consStart);
    } else if (consLen === 1) {
      cutIndices.push(consStart);
    } else if (consLen === 2) {
      const pair = lower.slice(consStart, consEnd);
      if (INSEPARABLE_CLUSTERS.has(pair)) {
        cutIndices.push(consStart);
      } else {
        cutIndices.push(consStart + 1);
      }
    } else {
      const lastPair = lower.slice(consEnd - 2, consEnd);
      if (INSEPARABLE_CLUSTERS.has(lastPair)) {
        cutIndices.push(consEnd - 2);
      } else {
        cutIndices.push(consStart + 1);
      }
    }
  }

  const syllables: string[] = [];
  let prev = 0;
  for (const cut of cutIndices) {
    if (cut > prev && cut < word.length) {
      syllables.push(word.slice(prev, cut));
      prev = cut;
    }
  }
  if (prev < word.length) {
    syllables.push(word.slice(prev));
  }

  const result = syllables.length === 0 ? [word] : syllables;
  if (syllableCache.size >= 2000) syllableCache.clear();
  syllableCache.set(word, result);
  return result;
}

// ── 2. French Silent Letters ────────────────────────────────────────────────

const PRONOUNCED_FINAL_EXCEPTIONS = new Set([
  'sept', 'huit', 'ouest', 'brut', 'net', 'dot', 'contact', 'direct',
  'strict', 'correct', 'rapt', 'yacht', 'chut', 'déficit', 'granit',
  'transit', 'kit', 'but',
  'sud', 'bled', 'david', 'madrid', 'cid', 'caïd',
  'bus', 'mars', 'ours', 'virus', 'tennis', 'os', 'plus', 'fils',
  'atlas', 'cactus', 'coulis', 'oasis', 'vis', 'maïs', 'bis', 'sens',
  'laps', 'campus', 'chorus', 'cosinus', 'terminus', 'hélas', 'albatros',
  'rhinocéros', 'ananas', 'albinos', 'iris', 'as', 'lys', 'lis',
  'cap', 'stop', 'cep', 'slip', 'handicap', 'hip',
  'six', 'dix', 'index', 'thorax', 'larynx', 'pharynx', 'lynx', 'inox',
  'prefix', 'suffix', 'boxer',
  'gaz', 'jazz', 'quartz',
  'avec', 'sac', 'lac', 'parc', 'sec', 'pic', 'roc', 'duc',
  'zinc', 'truc', 'clic', 'bloc', 'bouc', 'bac', 'flic', 'tic',
  'troc', 'croc', 'choc',
]);

const SPECIFIC_SILENT_INDICES: Record<string, number[]> = {
  temps: [3, 4],
  corps: [3, 4],
  doigt: [3, 4],
  doigts: [3, 4, 5],
  vingt: [3, 4],
  vingts: [3, 4, 5],
  poids: [3, 4],
  sculpteur: [1],
  sculpteurs: [1, 9],
  sculpter: [1],
  sculpture: [1],
  sculptures: [1, 9],
  compter: [2],
  compte: [2],
  comptes: [2, 6],
  compteur: [2],
  compteurs: [2, 8],
  automne: [2],
  automnes: [2, 7],
  sept: [2],
};

const VERB_MENT_WORDS = new Set([
  'aiment', 'fument', 'arment', 'calment', 'enferment', 'consomment',
  'assomment', 'abîment', 'estiment', 'impriment', 'expriment', 'animent',
  'rythment', 'filment', 'charment', 'blâment', 'diment',
]);

const NOMINAL_ENT_WORDS = new Set([
  'moment', 'moments', 'souvent', 'comment', 'enfant', 'enfants',
  'présent', 'présents', 'parent', 'parents', 'serpent', 'serpents',
  'accent', 'accents', 'argent', 'client', 'clients', 'talent', 'talents',
  'aliment', 'aliments', 'élément', 'éléments', 'document', 'documents',
  'sentiment', 'sentiments', 'mouvement', 'mouvements', 'vêtement', 'vêtements',
  'tourment', 'tourments', 'régiment', 'régiments', 'accident', 'accidents',
  'incident', 'incidents', 'occident', 'orient', 'patient', 'patients',
  'prudent', 'prudents', 'lent', 'lents', 'vent', 'vents',
  'dent', 'dents', 'cent', 'cents', 'agent', 'agents', 'torrent', 'torrents',
  'content', 'contents', 'urgent', 'urgents', 'intelligent', 'intelligents',
  'différent', 'différents', 'excellent', 'excellents', 'violent', 'violents',
  'récent', 'récents', 'fréquent', 'fréquents', 'absent', 'absents',
  'continent', 'continents', 'président', 'présidents', 'sergent', 'sergents',
  'polyvalent', 'polyvalents', 'équivalent', 'équivalents', 'insolent', 'insolents',
  'innocent', 'innocents', 'appartement', 'appartements', 'bâtiment', 'bâtiments',
]);

function isSilentVerbEnding(lower: string): boolean {
  if (lower.length < 5 || !lower.endsWith('ent')) return false;
  if (lower.endsWith('ment')) {
    return VERB_MENT_WORDS.has(lower);
  }
  if (NOMINAL_ENT_WORDS.has(lower)) return false;
  return true;
}

const silentCache = new Map<string, Set<number>>();

export function getSilentLetterIndices(word: string): Set<number> {
  if (!word) return new Set();
  const cached = silentCache.get(word);
  if (cached) return cached;

  const lower = word.toLowerCase();
  const silent = new Set<number>();

  if (SPECIFIC_SILENT_INDICES[lower]) {
    SPECIFIC_SILENT_INDICES[lower].forEach((idx) => silent.add(idx));
    return silent;
  }

  const len = lower.length;
  if (isSilentVerbEnding(lower)) {
    silent.add(len - 3);
    silent.add(len - 2);
    silent.add(len - 1);
    return silent;
  }

  if (len >= 2 && !PRONOUNCED_FINAL_EXCEPTIONS.has(lower)) {
    const last = lower[len - 1];
    const penultimate = lower[len - 2];

    if (last === 's' && len >= 3) {
      if ('dtpgcbx'.includes(penultimate)) {
        silent.add(len - 2);
        silent.add(len - 1);
      } else {
        silent.add(len - 1);
      }
    } else if ('dtpsxzg'.includes(last)) {
      silent.add(len - 1);
    } else if (last === 'c' && 'nr'.includes(penultimate)) {
      silent.add(len - 1);
    }
  }

  if (silentCache.size >= 2000) silentCache.clear();
  silentCache.set(word, silent);
  return silent;
}

// ── 3. French Phonemes, Vowel E, Contextual Letters, Mirror Letters ─────────

const FRENCH_VOWELS_EXT = new Set([
  'a', 'à', 'â', 'ä', 'e', 'é', 'è', 'ê', 'ë',
  'i', 'î', 'ï', 'o', 'ô', 'ö', 'u', 'ù', 'û', 'ü', 'y', 'ÿ',
]);

export const phonemeColors = {
  ch: (isDark: boolean) => (isDark ? '#A78BFA' : '#7C3AED'),
  ph: (isDark: boolean) => (isDark ? '#F472B6' : '#DB2777'),
  ou: (isDark: boolean) => (isDark ? '#F87171' : '#DC2626'),
  on: (isDark: boolean) => (isDark ? '#FB923C' : '#D97706'),
  an: (isDark: boolean) => (isDark ? '#FACC15' : '#A16207'),
  in: (isDark: boolean) => (isDark ? '#4ADE80' : '#059669'),
  oi: (isDark: boolean) => (isDark ? '#2DD4BF' : '#0D9488'),
  au: (isDark: boolean) => (isDark ? '#60A5FA' : '#2563EB'),
  eu: (isDark: boolean) => (isDark ? '#C084FC' : '#9333EA'),
  gn: (isDark: boolean) => (isDark ? '#FBBF24' : '#B45309'),
  ill: (isDark: boolean) => (isDark ? '#38BDF8' : '#0284C7'),
  eFerme: (isDark: boolean) => (isDark ? '#34D399' : '#059669'),
  eOuvert: (isDark: boolean) => (isDark ? '#F87171' : '#DC2626'),
  eCaduc: (isDark: boolean) => (isDark ? '#E2E8F0' : '#78350F'),
  gSoft: (isDark: boolean) => (isDark ? '#A5B4FC' : '#4338CA'),
  gHard: (isDark: boolean) => (isDark ? '#93C5FD' : '#0369A1'),
  cSoft: (isDark: boolean) => (isDark ? '#E879F9' : '#A21CAF'),
  sVoiced: (isDark: boolean) => (isDark ? '#FDBA74' : '#C2410C'),
  sUnvoiced: (isDark: boolean) => (isDark ? '#67E8F9' : '#0891B2'),
  soundZ: (isDark: boolean) => (isDark ? '#E879F9' : '#9333EA'),
  mirrorB: (isDark: boolean) => (isDark ? '#93C5FD' : '#2563EB'),
  mirrorD: (isDark: boolean) => (isDark ? '#F87171' : '#DC2626'),
  mirrorP: (isDark: boolean) => (isDark ? '#34D399' : '#059669'),
  mirrorQ: (isDark: boolean) => (isDark ? '#FFB86C' : '#D97706'),
  silent: (isDark: boolean) => (isDark ? '#64748B' : '#94A3B8'),
};

export function getComplexPhonemes(word: string, isDark = false): Map<number, SoundHighlight> {
  const highlights = new Map<number, SoundHighlight>();
  const lower = word.toLowerCase();
  const len = lower.length;

  const patterns: Array<[string, string, string, string, string, string, string, boolean?]> = [
    ['eau', 'soundAU', 'EAU', '/o/', phonemeColors.au(isDark), 'EAU → son /o/ comme dans bateau', 'bateau, eau'],
    ['ain', 'soundIN', 'AIN', '/ɛ̃/', phonemeColors.in(isDark), 'AIN → son /ɛ̃/ comme dans train', 'train, pain'],
    ['ein', 'soundIN', 'EIN', '/ɛ̃/', phonemeColors.in(isDark), 'EIN → son /ɛ̃/ comme dans plein', 'plein, peinture'],
    ['ill', 'soundILL', 'ILL', '/j/', phonemeColors.ill(isDark), 'ILL → son /j/ comme dans fille', 'fille, bille'],
    ['ail', 'soundILL', 'AIL', '/j/', phonemeColors.ill(isDark), 'AIL → son /j/ comme dans travail', 'travail, émail'],
    ['eil', 'soundILL', 'EIL', '/j/', phonemeColors.ill(isDark), 'EIL → son /j/ comme dans soleil', 'soleil, réveil'],
    ['ch', 'soundCH', 'CH', '/ʃ/', phonemeColors.ch(isDark), 'CH → son /ʃ/ comme dans chat', 'chat, cheval, chocolat', true],
    ['ph', 'soundPH', 'PH', '/f/', phonemeColors.ph(isDark), 'PH → son /f/ comme dans photo', 'photo, éléphant', true],
    ['ou', 'soundOU', 'OU', '/u/', phonemeColors.ou(isDark), 'OU → son /u/ comme dans loup', 'loup, rouge'],
    ['on', 'soundON', 'ON', '/ɔ̃/', phonemeColors.on(isDark), 'ON → son /ɔ̃/ comme dans bonbon', 'bonbon, ballon'],
    ['om', 'soundON', 'OM', '/ɔ̃/', phonemeColors.on(isDark), 'OM → son /ɔ̃/ devant b ou p', 'pompe, ombre'],
    ['an', 'soundAN', 'AN', '/ɑ̃/', phonemeColors.an(isDark), 'AN → son /ɑ̃/ comme dans maman', 'maman, blanc'],
    ['am', 'soundAN', 'AM', '/ɑ̃/', phonemeColors.an(isDark), 'AM → son /ɑ̃/ devant b ou p', 'chambre, lampe'],
    ['en', 'soundAN', 'EN', '/ɑ̃/', phonemeColors.an(isDark), 'EN → son /ɑ̃/ comme dans enfant', 'enfant, vent'],
    ['em', 'soundAN', 'EM', '/ɑ̃/', phonemeColors.an(isDark), 'EM → son /ɑ̃/ devant b ou p', 'temps, ensemble'],
    ['in', 'soundIN', 'IN', '/ɛ̃/', phonemeColors.in(isDark), 'IN → son /ɛ̃/ comme dans lapin', 'lapin, matin'],
    ['im', 'soundIN', 'IM', '/ɛ̃/', phonemeColors.in(isDark), 'IM → son /ɛ̃/ devant b ou p', 'timbre, simple'],
    ['oi', 'soundOI', 'OI', '/wa/', phonemeColors.oi(isDark), 'OI → son /wa/ comme dans roi', 'roi, oiseau, boîte'],
    ['au', 'soundAU', 'AU', '/o/', phonemeColors.au(isDark), 'AU → son /o/ comme dans auto', 'auto, chaud'],
    ['eu', 'soundEU', 'EU', '/ø/', phonemeColors.eu(isDark), 'EU → son /ø/ comme dans bleu', 'bleu, fleur'],
    ['gn', 'soundGN', 'GN', '/ɲ/', phonemeColors.gn(isDark), 'GN → son /ɲ/ comme dans montagne', 'montagne, ligne'],
  ];

  let i = 0;
  while (i < len) {
    let matched = false;
    for (const [pat, type, label, soundIpa, color, description, example, isUnderlined] of patterns) {
      if (i + pat.length <= len && lower.slice(i, i + pat.length) === pat) {
        const hl: SoundHighlight = {
          type,
          label,
          soundIpa,
          color,
          description,
          example,
          isUnderlined,
        };
        for (let k = 0; k < pat.length; k++) {
          highlights.set(i + k, hl);
        }
        i += pat.length;
        matched = true;
        break;
      }
    }
    if (!matched) i++;
  }
  return highlights;
}

export function getVowelEHighlights(word: string, isDark = false): Map<number, SoundHighlight> {
  const highlights = new Map<number, SoundHighlight>();
  const lower = word.toLowerCase();
  const len = lower.length;

  for (let i = 0; i < len; i++) {
    const c = lower[i];
    if (c === 'é') {
      highlights.set(i, {
        type: 'soundEFerme',
        label: 'É',
        soundIpa: '/e/',
        color: phonemeColors.eFerme(isDark),
        description: 'É accent aigu → son /e/ fermé',
        example: 'été, école',
      });
    } else if (c === 'e' && i === len - 2 && (lower[i + 1] === 'r' || lower[i + 1] === 'z') && len > 2) {
      const hl: SoundHighlight = {
        type: 'soundEFerme',
        label: '-er/-ez',
        soundIpa: '/e/',
        color: phonemeColors.eFerme(isDark),
        description: 'Terminaison -er ou -ez → son /e/',
        example: 'parler, aimez',
      };
      highlights.set(i, hl);
      highlights.set(i + 1, hl);
    } else if (c === 'è' || c === 'ê' || c === 'ë') {
      highlights.set(i, {
        type: 'soundEOuvert',
        label: c.toUpperCase(),
        soundIpa: '/ɛ/',
        color: phonemeColors.eOuvert(isDark),
        description: `${c} accentué → son /ɛ/ ouvert`,
        example: 'mère, fête, noël',
      });
    } else if (c === 'e' && len <= 3 && ' le me te se de ne que ce '.includes(` ${lower} `)) {
      highlights.set(i, {
        type: 'soundECaduc',
        label: 'E caduc',
        soundIpa: '/ə/',
        color: phonemeColors.eCaduc(isDark),
        description: 'E simple en syllabe ouverte → son /ə/',
        example: 'le, me, petit',
      });
    }
  }
  return highlights;
}

export function getContextualLetters(word: string, isDark = false): Map<number, SoundHighlight> {
  const highlights = new Map<number, SoundHighlight>();
  const lower = word.toLowerCase();
  const len = lower.length;

  for (let i = 0; i < len; i++) {
    const c = lower[i];
    const next = i + 1 < len ? lower[i + 1] : '';
    const prev = i - 1 >= 0 ? lower[i - 1] : '';

    if (c === 'g') {
      if ('eiyéèê'.includes(next) && next !== '') {
        highlights.set(i, {
          type: 'gSoft',
          label: 'G doux',
          soundIpa: '/ʒ/',
          color: phonemeColors.gSoft(isDark),
          description: 'G devant E, I ou Y → son /ʒ/',
          example: 'girafe, genou, cage',
        });
      } else if (next === 'u' && i + 2 < len && 'eiyéèê'.includes(lower[i + 2])) {
        const hl: SoundHighlight = {
          type: 'gHard',
          label: 'GU',
          soundIpa: '/g/',
          color: phonemeColors.gHard(isDark),
          description: 'GU devant E ou I → son /g/',
          example: 'guerre, bague',
        };
        highlights.set(i, hl);
        highlights.set(i + 1, hl);
      } else {
        highlights.set(i, {
          type: 'gHard',
          label: 'G dur',
          soundIpa: '/g/',
          color: phonemeColors.gHard(isDark),
          description: 'G devant A, O, U ou consonne → son /g/',
          example: 'gare, gomme, grand',
        });
      }
    } else if (c === 'c' || c === 'ç') {
      if (c === 'ç' || ('eiyéèê'.includes(next) && next !== '')) {
        highlights.set(i, {
          type: 'cSoft',
          label: 'C doux',
          soundIpa: '/s/',
          color: phonemeColors.cSoft(isDark),
          description: 'C devant E, I, Y ou Ç → son /s/',
          example: 'cinéma, cerise, garçon',
        });
      }
    } else if (c === 's') {
      const isSurroundedByVowels =
        FRENCH_VOWELS_EXT.has(prev) &&
        FRENCH_VOWELS_EXT.has(next) &&
        (i + 2 >= len || lower[i + 1] !== 's') &&
        (i - 2 < 0 || lower[i - 1] !== 's');

      if (isSurroundedByVowels) {
        highlights.set(i, {
          type: 'sVoiced',
          label: 'S voisé',
          soundIpa: '/z/',
          color: phonemeColors.sVoiced(isDark),
          description: 'S seul entre deux voyelles → son /z/',
          example: 'maison, rose, oiseau',
        });
      } else {
        highlights.set(i, {
          type: 'sUnvoiced',
          label: 'Lettre S',
          soundIpa: '/s/',
          color: phonemeColors.sUnvoiced(isDark),
          description: 'S se prononce /s/ (siffle comme le serpent)',
          example: 'soleil, sac, danse, souris',
        });
      }
    } else if (c === 'z') {
      highlights.set(i, {
        type: 'soundZ',
        label: 'Lettre Z',
        soundIpa: '/z/',
        color: phonemeColors.soundZ(isDark),
        description: "Z se prononce /z/ (bourdonne comme l'abeille)",
        example: 'zèbre, zéro, gaz, pizza',
      });
    }
  }
  return highlights;
}

export function getActiveLegendItems(params: {
  showSyllables: boolean;
  showSilentLetters: boolean;
  showMirrorLetters: boolean;
  showComplexSounds: boolean;
  showVowelE: boolean;
  showContextualLetters: boolean;
  syllableColors: [string, string, string, string];
  syllableColorCount: number;
  isDark: boolean;
}): ReadingLegendItem[] {
  const {
    showSyllables,
    showSilentLetters,
    showMirrorLetters,
    showComplexSounds,
    showVowelE,
    showContextualLetters,
    syllableColors,
    syllableColorCount,
    isDark,
  } = params;

  const list: ReadingLegendItem[] = [];
  const count = Math.max(2, Math.min(4, syllableColorCount));

  if (showSyllables) {
    const ordinals = ['1ère', '2ème', '3ème', '4ème'];
    const exParts = ['or', 'di', 'na', 'teur'];
    for (let i = 0; i < count; i++) {
      list.push({
        category: 'syllables',
        label: `Syllabe ${i + 1}`,
        soundIpa: ordinals[i],
        color: syllableColors[i],
        description: `Syllabe n°${i + 1} en alternance (${count} couleurs distinctes)`,
        example: `ex: ${exParts[i]} dans or-di-na-teur`,
        exampleAudioWord: 'ordinateur',
      });
    }
  }

  if (showSilentLetters) {
    list.push({
      category: 'rules',
      label: 'Lettre muette',
      soundIpa: 'Ø (silence)',
      color: phonemeColors.silent(isDark),
      description: 'Lettre finale ou interne silencieuse (ne se prononce pas)',
      example: 'petit, grand, beaucoup',
      exampleAudioWord: 'petit',
      isItalic: true,
    });
  }

  if (showMirrorLetters) {
    list.push(
      {
        category: 'rules',
        label: 'Lettre b',
        soundIpa: '/b/',
        color: phonemeColors.mirrorB(isDark),
        description: 'Ventre orienté vers la droite [ b ]',
        example: 'bateau, ballon',
        exampleAudioWord: 'bateau',
      },
      {
        category: 'rules',
        label: 'Lettre d',
        soundIpa: '/d/',
        color: phonemeColors.mirrorD(isDark),
        description: 'Ventre orienté vers la gauche [ d ]',
        example: 'dormir, grand',
        exampleAudioWord: 'grand',
      },
      {
        category: 'rules',
        label: 'Lettre p',
        soundIpa: '/p/',
        color: phonemeColors.mirrorP(isDark),
        description: 'Boucle vers le haut et à droite [ p ]',
        example: 'porte, petit',
        exampleAudioWord: 'porte',
      },
      {
        category: 'rules',
        label: 'Lettre q',
        soundIpa: '/k/',
        color: phonemeColors.mirrorQ(isDark),
        description: 'Boucle vers la gauche [ q ]',
        example: 'quatre, coq',
        exampleAudioWord: 'quatre',
      },
    );
  }

  if (showComplexSounds) {
    list.push(
      {
        category: 'sounds',
        label: 'Son CH',
        soundIpa: '/ʃ/',
        color: phonemeColors.ch(isDark),
        description: 'C + H font le son /ʃ/',
        example: 'chat, cheval',
        exampleAudioWord: 'chat',
      },
      {
        category: 'sounds',
        label: 'Son PH',
        soundIpa: '/f/',
        color: phonemeColors.ph(isDark),
        description: 'P + H font le son /f/',
        example: 'photo, éléphant',
        exampleAudioWord: 'photo',
      },
      {
        category: 'sounds',
        label: 'Son OU',
        soundIpa: '/u/',
        color: phonemeColors.ou(isDark),
        description: 'O + U font le son /u/',
        example: 'loup, rouge',
        exampleAudioWord: 'loup',
      },
      {
        category: 'sounds',
        label: 'Son ON / OM',
        soundIpa: '/ɔ̃/',
        color: phonemeColors.on(isDark),
        description: 'Voyelle nasale /ɔ̃/',
        example: 'bonbon, pompe',
        exampleAudioWord: 'bonbon',
      },
      {
        category: 'sounds',
        label: 'Son AN / EN',
        soundIpa: '/ɑ̃/',
        color: phonemeColors.an(isDark),
        description: 'Voyelle nasale /ɑ̃/',
        example: 'enfant, maman',
        exampleAudioWord: 'enfant',
      },
      {
        category: 'sounds',
        label: 'Son OI',
        soundIpa: '/wa/',
        color: phonemeColors.oi(isDark),
        description: 'O + I font le son /wa/',
        example: 'poisson, roi',
        exampleAudioWord: 'poisson',
      },
      {
        category: 'sounds',
        label: 'Son AU / EAU',
        soundIpa: '/o/',
        color: phonemeColors.au(isDark),
        description: 'Son /o/ long',
        example: 'bateau, cadeau',
        exampleAudioWord: 'bateau',
      },
      {
        category: 'sounds',
        label: 'Son GN',
        soundIpa: '/ɲ/',
        color: phonemeColors.gn(isDark),
        description: 'G + N font le son /ɲ/',
        example: 'montagne',
        exampleAudioWord: 'montagne',
      },
    );
  }

  if (showVowelE) {
    list.push(
      {
        category: 'vowel_e',
        label: 'É / -er / -ez',
        soundIpa: '/e/',
        color: phonemeColors.eFerme(isDark),
        description: 'E fermé (bouche souriante)',
        example: 'été, école',
        exampleAudioWord: 'école',
      },
      {
        category: 'vowel_e',
        label: 'È / Ê',
        soundIpa: '/ɛ/',
        color: phonemeColors.eOuvert(isDark),
        description: 'E ouvert (bouche ouverte)',
        example: 'mère, fête',
        exampleAudioWord: 'mère',
      },
      {
        category: 'vowel_e',
        label: 'E caduc',
        soundIpa: '/ə/',
        color: phonemeColors.eCaduc(isDark),
        description: 'E simple en syllabe ouverte',
        example: 'le, me',
        exampleAudioWord: 'le',
      },
    );
  }

  if (showContextualLetters) {
    list.push(
      {
        category: 'contextual',
        label: 'G doux',
        soundIpa: '/ʒ/',
        color: phonemeColors.gSoft(isDark),
        description: 'G devant E, I ou Y se prononce /ʒ/',
        example: 'girafe, genou',
        exampleAudioWord: 'girafe',
      },
      {
        category: 'contextual',
        label: 'G dur',
        soundIpa: '/g/',
        color: phonemeColors.gHard(isDark),
        description: 'G devant A, O, U ou GU se prononce /g/',
        example: 'gare, gomme, guerre',
        exampleAudioWord: 'gare',
      },
      {
        category: 'contextual',
        label: 'C doux',
        soundIpa: '/s/',
        color: phonemeColors.cSoft(isDark),
        description: 'C devant E, I, Y ou Ç se prononce /s/',
        example: 'cinéma, garçon',
        exampleAudioWord: 'cinéma',
      },
      {
        category: 'contextual',
        label: 'Lettre S (/s/)',
        soundIpa: '/s/',
        color: phonemeColors.sUnvoiced(isDark),
        description: 'S se prononce /s/ (siffle comme le serpent)',
        example: 'soleil, poisson',
        exampleAudioWord: 'soleil',
      },
      {
        category: 'contextual',
        label: 'S entre voyelles',
        soundIpa: '/z/',
        color: phonemeColors.sVoiced(isDark),
        description: 'S seul entre 2 voyelles se prononce /z/',
        example: 'maison, plaisir',
        exampleAudioWord: 'maison',
      },
      {
        category: 'contextual',
        label: 'Lettre Z (/z/)',
        soundIpa: '/z/',
        color: phonemeColors.soundZ(isDark),
        description: "Z se prononce /z/ (bourdonne comme l'abeille)",
        example: 'zèbre',
        exampleAudioWord: 'zèbre',
      },
    );
  }

  return list;
}
