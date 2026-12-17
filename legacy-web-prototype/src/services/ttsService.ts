// Web Speech API + bundled MP3 audio service for French DYS support

const AUDIO_WORD_FILES: Record<string, string> = {
  alphabet: 'alphabet.mp3',
  bateau: 'bateau.mp3',
  beaucoup: 'beaucoup.mp3',
  bonjour: 'bonjour.mp3',
  bonbon: 'bonbon.mp3',
  cadeau: 'cadeau.mp3',
  chat: 'chat.mp3',
  cheval: 'cheval.mp3',
  chocolat: 'chocolat.mp3',
  cinéma: 'cinema.mp3',
  cinema: 'cinema.mp3',
  école: 'ecole.mp3',
  ecole: 'ecole.mp3',
  éléphant: 'elephant.mp3',
  elephant: 'elephant.mp3',
  enfant: 'enfant.mp3',
  été: 'ete.mp3',
  ete: 'ete.mp3',
  fête: 'fete.mp3',
  fete: 'fete.mp3',
  fleur: 'fleur.mp3',
  garçon: 'garcon.mp3',
  garcon: 'garcon.mp3',
  gare: 'gare.mp3',
  genou: 'genou.mp3',
  genre: 'genre.mp3',
  girafe: 'girafe.mp3',
  gomme: 'gomme.mp3',
  grand: 'grand.mp3',
  guerre: 'guerre.mp3',
  le: 'le.mp3',
  loup: 'loup.mp3',
  maison: 'maison.mp3',
  mère: 'mere.mp3',
  mere: 'mere.mp3',
  montagne: 'montagne.mp3',
  petit: 'petit.mp3',
  pharmacie: 'pharmacie.mp3',
  photo: 'photo.mp3',
  plaisir: 'plaisir.mp3',
  poisson: 'poisson.mp3',
  porte: 'porte.mp3',
  soleil: 'soleil.mp3',
  table: 'table.mp3',
  zèbre: 'zebre.mp3',
  zebre: 'zebre.mp3',
};

let activeAudio: HTMLAudioElement | null = null;
let fallbackTimer: number | null = null;

function pickFrenchVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('fr-fr')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('fr')) ||
    null
  );
}

export function stopSpeaking(): void {
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakWord(word: string, rate = 1.0): Promise<void> {
  stopSpeaking();
  const clean = word.trim().toLowerCase().replace(/[.,!?;:"'()«»]/g, '');
  const mp3 = AUDIO_WORD_FILES[clean];
  if (mp3) {
    try {
      await new Promise<void>((resolve, reject) => {
        const audio = new Audio(`/assets/audio/${mp3}`);
        audio.playbackRate = Math.max(0.6, Math.min(1.5, rate));
        activeAudio = audio;
        audio.onended = () => {
          activeAudio = null;
          resolve();
        };
        audio.onerror = () => {
          activeAudio = null;
          reject(new Error('Audio failed'));
        };
        audio.play().catch(reject);
      });
      return;
    } catch {
      // Fallback to Web Speech API
    }
  }
  return speakText(word, { rate });
}

export interface SpeakTextOptions {
  rate?: number;
  onWordIndex?: (wordIndex: number) => void;
  onEnd?: () => void;
  startWordIndex?: number;
}

export function speakText(text: string, options: SpeakTextOptions = {}): Promise<void> {
  const { rate = 1.0, onWordIndex, onEnd, startWordIndex = 0 } = options;
  stopSpeaking();

  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    onEnd?.();
    return Promise.resolve();
  }

  const sliceWords = words.slice(startWordIndex);
  const spokenText = sliceWords.join(' ');

  return new Promise<void>((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'fr-FR';
    utterance.rate = Math.max(0.5, Math.min(1.8, rate));
    const voice = pickFrenchVoice();
    if (voice) utterance.voice = voice;

    // Build character offset map for boundary events
    const offsets: number[] = [];
    let cursor = 0;
    for (const w of sliceWords) {
      offsets.push(cursor);
      cursor += w.length + 1;
    }

    let boundaryFired = false;
    let simIndex = 0;

    const advanceFallback = () => {
      if (boundaryFired || simIndex >= sliceWords.length) return;
      onWordIndex?.(startWordIndex + simIndex);
      const currentWord = sliceWords[simIndex];
      simIndex++;
      const ms = Math.max(180, (currentWord.length * 55 + 140) / rate);
      fallbackTimer = window.setTimeout(advanceFallback, ms);
    };

    utterance.onboundary = (ev) => {
      if (ev.name === 'word' || ev.charIndex !== undefined) {
        boundaryFired = true;
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        let found = 0;
        for (let i = 0; i < offsets.length; i++) {
          if (offsets[i] <= ev.charIndex) {
            found = i;
          } else {
            break;
          }
        }
        onWordIndex?.(startWordIndex + found);
      }
    };

    utterance.onstart = () => {
      onWordIndex?.(startWordIndex);
      fallbackTimer = window.setTimeout(() => {
        if (!boundaryFired) {
          simIndex = 1;
          advanceFallback();
        }
      }, 320);
    };

    utterance.onend = () => {
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      onEnd?.();
      resolve();
    };

    utterance.onerror = () => {
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      onEnd?.();
      resolve();
    };

    window.speechSynthesis.speak(utterance);
  });
}

export function getTtsAvailability(): {
  supported: boolean;
  frenchVoicesCount: number;
  voiceNames: string[];
} {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, frenchVoicesCount: 0, voiceNames: [] };
  }
  const voices = window.speechSynthesis.getVoices();
  const fr = voices.filter((v) => v.lang.toLowerCase().startsWith('fr'));
  return {
    supported: true,
    frenchVoicesCount: fr.length,
    voiceNames: fr.map((v) => `${v.name} (${v.lang})`),
  };
}
