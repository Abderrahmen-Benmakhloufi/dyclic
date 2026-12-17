import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface LearnerProfileInput {
  isDiagnosticDone?: boolean;
  mirrorLetterConfusion?: boolean;
  visualInstability?: boolean;
  avoidsOralReading?: boolean;
  slowReadingSpeed?: boolean;
  poorWordDecoding?: boolean;
  needsVisualSpacing?: boolean;
  cognitiveFatigueHigh?: boolean;
  overwhelmedByText?: boolean;
  b2SpellingWritingScore?: number;
}

function cycleFromLearnerCode(learnerCode?: string): 'primaire' | 'college' | 'lycee' {
  switch ((learnerCode || '').toLowerCase()) {
    case 'primaire':
      return 'primaire';
    case 'secondaire':
    case 'lycee':
      return 'lycee';
    case 'moyen':
    case 'college':
    default:
      return 'college';
  }
}

function cycleLabelFr(cycle: 'primaire' | 'college' | 'lycee'): string {
  switch (cycle) {
    case 'primaire':
      return 'Primaire (École primaire - élève de 7 à 11 ans)';
    case 'lycee':
      return 'Lycée (Enseignement secondaire - élève de 15 à 18 ans)';
    case 'college':
    default:
      return 'Moyen / Collège (Enseignement moyen - élève de 11 à 15 ans)';
  }
}

function buildSimplifyDirectives(profile?: LearnerProfileInput): string {
  if (!profile?.isDiagnosticDone) return '';
  const directives: string[] = [];
  if (profile.overwhelmedByText) {
    directives.push(
      "- L'élève est très vite submergé par les paragraphes denses : coupe les phrases très courtes (maximum 8 à 10 mots par phrase) et saute des lignes entre les idées.",
    );
  }
  if (profile.mirrorLetterConfusion) {
    directives.push(
      "- L'élève a des difficultés de confusion des lettres miroirs (b/d/p/q) : privilégie des structures simples et des mots limpides.",
    );
  }
  if (profile.poorWordDecoding) {
    directives.push(
      "- L'élève a des difficultés de décodage des mots : privilégie des structures transparentes et des mots aux correspondances graphème-phonème régulières.",
    );
  }
  if (directives.length === 0) return '';
  return `\nBESOINS SPÉCIFIQUES DU PROFIL DE L'ÉLÈVE (DYS) :\n${directives.join('\n')}\n`;
}

function buildInstructionDirectives(profile?: LearnerProfileInput): string {
  if (!profile?.isDiagnosticDone) return '';
  const directives: string[] = [];
  if (profile.overwhelmedByText) {
    directives.push(
      "- L'élève a besoin d'un découpage très aéré et progressif : formule des étapes détaillées mais avec des phrases courtes, limpides et bien espacées.",
    );
  }
  if (profile.poorWordDecoding) {
    directives.push(
      "- L'élève a des difficultés de déchiffrage (dyslexie) : utilise des mots très simples et concrets, évite les termes grammaticaux ardus.",
    );
  }
  if (profile.cognitiveFatigueHigh) {
    directives.push(
      "- L'élève subit une fatigue cognitive rapide : chaque étape doit contenir une seule action claire, sans phrases imbriquées.",
    );
  }
  if (profile.slowReadingSpeed) {
    directives.push('- Vitesse de lecture lente : formules concises et mots courts.');
  }
  if (profile.mirrorLetterConfusion) {
    directives.push(
      "- L'élève présente des confusions visuelles de lettres (ex: b/d, p/q) : privilégie des formulations explicites.",
    );
  }
  if (directives.length === 0) return '';
  return `\nProfil personnalisé de l'élève (besoins DYS et accessibilité cognitive) :\n${directives.join('\n')}\n`;
}

function buildWritingDirectives(profile?: LearnerProfileInput): string {
  if (!profile?.isDiagnosticDone) return '';
  const directives: string[] = [];
  if (profile.mirrorLetterConfusion) {
    directives.push(
      '- Attention particulière aux confusions visuelles de lettres (b/d, p/q, m/n) et aux inversions de lettres.',
    );
  }
  if (profile.poorWordDecoding) {
    directives.push(
      "- L'élève a un déchiffrage difficile : explique les règles phonétiques (g/ge, c/ç, ph, eau) avec des mots simples et visuels.",
    );
  }
  if (profile.overwhelmedByText) {
    directives.push(
      "- L'élève est vite submergé par les textes longs : fais des explications TRÈS COURTES (1 à 2 phrases simples par erreur) et bienveillantes.",
    );
  }
  if (profile.cognitiveFatigueHigh) {
    directives.push(
      '- Fatigue cognitive élevée : privilégie les astuces mnémotechniques simples et rapides.',
    );
  }
  if ((profile.b2SpellingWritingScore ?? 0) >= 50) {
    directives.push(
      "- Difficulté importante en orthographe (dysorthographie) : valorise beaucoup les efforts et explique chaque règle sans jugement.",
    );
  }
  if (directives.length === 0) return '';
  return `\nProfil diagnostique de l'élève (troubles DYS) :\n${directives.join('\n')}\n`;
}

function parseJsonSafe(raw: string | undefined): Record<string, unknown> {
  if (!raw || !raw.trim()) {
    throw new Error('Réponse vide reçue de l’IA.');
  }
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
  const startIdx = cleaned.indexOf('{');
  const endIdx = cleaned.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.slice(startIdx, endIdx + 1);
  }
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function formatAiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 401,
      message: "Clé API Gemini manquante ou invalide. Vérifie la configuration dans Settings > Secrets.",
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: "Le service d'IA est temporairement très sollicité. Réessaie dans quelques instants.",
    };
  }
  return {
    status: 500,
    message: msg || "Impossible de joindre le serveur d'IA. Vérifie ta connexion.",
  };
}

// ── POST /api/ai/simplify ──────────────────────────────────────────────────
app.post('/api/ai/simplify', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "La clé GEMINI_API_KEY n'est pas configurée côté serveur (Settings > Secrets).",
      });
    }
    const { rawText, learnerLevelCode, profile } = req.body as {
      rawText?: string;
      learnerLevelCode?: string;
      profile?: LearnerProfileInput;
    };
    const cleanText = (rawText ?? '').trim();
    if (!cleanText) {
      return res.status(400).json({ error: 'Le texte à simplifier ne peut pas être vide.' });
    }

    const cycle = cycleFromLearnerCode(learnerLevelCode);
    const cycleLabel = cycleLabelFr(cycle);
    const profileDirectives = buildSimplifyDirectives(profile);

    const systemInstruction = `Tu es un professeur expert et un spécialiste reconnu des troubles des apprentissages (Dyslexie, Dysorthographie, TDAH).
Ta mission est d'adapter et simplifier des textes scolaires pour un élève francophone selon les normes FALC (Facile À Lire et à Comprendre).

NIVEAU SCOLAIRE DE L'ÉLÈVE : ${cycleLabel}.
${profileDirectives}
PRINCIPES PÉDAGOGIQUES FONDAMENTAUX :
1. RÉSISTANCE À L'APPAUVRISSEMENT LEXICAL :
   - Ne remplace JAMAIS le vocabulaire thématique ou littéraire riche par des mots puérils.
   - Conserve les mots clés importants et explique-les dans le glossaire.
2. ALLÈGEMENT SYNTAXIQUE RIGOUREUX (FALC) :
   - Découpe les longues phrases complexes en plusieurs phrases courtes et indépendantes.
   - Adopte l'ordre canonique : [Sujet] + [Verbe] + [Complément].
   - Évite la voix passive et les tournures impersonnelles.
   - Supprime les doubles négations et les propositions subordonnées imbriquées.
   - Une seule idée principale par phrase.
3. LE RÉSUMÉ (summary) :
   - Rédige un résumé clair et direct en 2 à 4 phrases maximum.
4. LE GLOSSAIRE DU VOCABULAIRE (key_vocabulary_with_glosses) :
   - Repère les 3 à 6 mots les plus difficiles ou spécifiques du texte.
   - Pour chaque mot, donne une définition brève, accessible et en contexte (1 phrase simple).`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: `Simplifie et résume ce texte :\n\n"""\n${cleanText}\n"""`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            simplified_text: { type: 'string' },
            key_vocabulary_with_glosses: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  word: { type: 'string' },
                  definitionSimple: { type: 'string' },
                },
                required: ['word', 'definitionSimple'],
              },
            },
          },
          required: ['summary', 'simplified_text', 'key_vocabulary_with_glosses'],
        },
      },
    });

    const parsed = parseJsonSafe(interaction.output_text);
    const rawGlosses = Array.isArray(parsed.key_vocabulary_with_glosses)
      ? parsed.key_vocabulary_with_glosses
      : [];

    res.json({
      id: `SIMP-${Date.now()}`,
      cycle,
      originalText: cleanText,
      summary: String(parsed.summary ?? ''),
      simplifiedText: String(parsed.simplified_text ?? ''),
      glosses: rawGlosses.map((g: Record<string, unknown>) => ({
        word: String(g.word ?? ''),
        definitionSimple: String(g.definitionSimple ?? g.definition ?? ''),
      })),
      createdAt: Date.now(),
    });
  } catch (err) {
    const formatted = formatAiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ── POST /api/ai/instruction ───────────────────────────────────────────────
app.post('/api/ai/instruction', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "La clé GEMINI_API_KEY n'est pas configurée côté serveur (Settings > Secrets).",
      });
    }
    const { questionText, learnerLevelCode, profile } = req.body as {
      questionText?: string;
      learnerLevelCode?: string;
      profile?: LearnerProfileInput;
    };
    const cleanQuestion = (questionText ?? '').trim();
    if (!cleanQuestion) {
      return res.status(400).json({ error: 'La consigne ne peut pas être vide.' });
    }

    const cycle = cycleFromLearnerCode(learnerLevelCode);
    const cycleLabel = cycleLabelFr(cycle);
    const levelLabel = cycle === 'primaire' ? 'Primaire' : cycle === 'lycee' ? 'Lycée' : 'Moyen';
    const profileDirectives = buildInstructionDirectives(profile);

    const systemInstruction = `Tu es un assistant pédagogique francophone expert en didactique du français et accompagnement des troubles DYS.
Analyse la consigne d'examen pour un élève de niveau ${cycleLabel}.
${profileDirectives}
Règles pédagogiques strictes :
- Fournis une démarche complète, détaillée et progressive en 4 à 6 étapes.
- Chaque étape doit être concrète, actionnable et débuter par un verbe d'action clair à l'impératif ou à l'infinitif.
- Développe chaque étape avec des explications explicites (sans jamais résoudre l'exercice à la place de l'élève).
- Pour le primaire : vocabulaire simple, phrases courtes, explications concrètes.
- Pour le moyen : démarche méthodique, repérage précis des éléments du texte, justification attendue.
- Pour le lycée : démarche analytique rigoureuse, problématisation, argumentation.
- domain doit être exactement l'un de : "Compréhension de l'écrit", "Langue & Grammaire", "Production écrite".
- questionType doit être exactement l'un de : "comprehension", "langue", "production".`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: `Consigne à expliquer : "${cleanQuestion}"`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            domain: { type: 'string' },
            questionType: { type: 'string' },
            steps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  stepNumber: { type: 'integer' },
                  textFr: { type: 'string' },
                },
                required: ['stepNumber', 'textFr'],
              },
            },
          },
          required: ['title', 'domain', 'questionType', 'steps'],
        },
      },
    });

    const parsed = parseJsonSafe(interaction.output_text);
    const rawSteps = Array.isArray(parsed.steps) ? parsed.steps : [];

    res.json({
      id: `AI-${Date.now()}`,
      title: String(parsed.title ?? 'Analyse de consigne'),
      cycle,
      level: levelLabel,
      domain: String(parsed.domain ?? "Compréhension de l'écrit"),
      questionType: String(parsed.questionType ?? 'comprehension'),
      originalFr: cleanQuestion,
      steps: rawSteps.map((s: Record<string, unknown>, idx: number) => ({
        stepNumber: Number(s.stepNumber ?? idx + 1),
        textFr: String(s.textFr ?? ''),
      })),
    });
  } catch (err) {
    const formatted = formatAiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ── POST /api/ai/writing ───────────────────────────────────────────────────
app.post('/api/ai/writing', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "La clé GEMINI_API_KEY n'est pas configurée côté serveur (Settings > Secrets).",
      });
    }
    const { studentText, subjectPrompt, learnerLevelCode, profile } = req.body as {
      studentText?: string;
      subjectPrompt?: string;
      learnerLevelCode?: string;
      profile?: LearnerProfileInput;
    };
    const cleanText = (studentText ?? '').trim();
    if (!cleanText) {
      return res.status(400).json({ error: 'Le texte à analyser ne peut pas être vide.' });
    }

    const cycle = cycleFromLearnerCode(learnerLevelCode);
    const cycleLabel = cycleLabelFr(cycle);
    const profileDirectives = buildWritingDirectives(profile);
    const subjectSection = (subjectPrompt ?? '').trim()
      ? `Sujet / Consigne donnée par le professeur : "${subjectPrompt!.trim()}"\n`
      : 'Aucun sujet spécifique fourni.\n';

    const systemInstruction = `Tu es un professeur de français bienveillant et spécialiste en orthophonie / troubles DYS (dyslexie, dysorthographie).
Tu accompagnes un élève de niveau ${cycleLabel} qui vient d'écrire un texte par lui-même.
Ton objectif N'EST PAS juste de corriger à sa place, mais de l'aider à COMPRENDRE chaque erreur, son origine et comment l'éviter la prochaine fois.
${profileDirectives}
Guide strict pour choisir "category" (en lien avec les troubles DYS) :
- "inversion" : lettres inversées dans un mot (ex: chavel/cheval), confusion visuelle de lettres miroirs (b/d, p/q, m/n, u/n), ou lettre oubliée/ajoutée visuellement.
- "phonetique" : erreur d'orthographe phonétique (ex: écrire "bato" pour "bateau", "famasie" pour "pharmacie") ou lettre muette finale oubliée ("gran" pour "grand").
- "regle_lecture" : règle contextuelle des lettres/sons (g devant e/i vs gu, c devant e/i vs ç, s entre voyelles vs ss, ch, ph, eau/au, on/om, an/am).
- "grammaire" : accords pluriel (-s/-x/-nt), accords féminin (-e), conjugaison des verbes, homophones grammaticaux (a/à, et/est, son/sont, ces/ses, ou/où).
- "ponctuation" : majuscule manquante en début de phrase ou nom propre, point/virgule manquant.

Règle pédagogique prioritaire pour les lettres miroirs :
- Si l'élève commet une confusion ou inversion entre les lettres 'p' et 'q', utilise OBLIGATOIREMENT cette formulation exacte dans "tipFr" ou "explanationFr" :
"Pour ne plus confondre le p et le q, observe leur orientation : le p a sa boucle à droite, tandis que le q a sa boucle à gauche. Prends le temps de regarder chaque lettre avant de la lire ou de l'écrire."

Règles importantes :
- S'il n'y a aucune erreur dans le texte, retourne "errors": [] vide et félicite l'élève.
- Ne modifie pas les idées de l'élève dans correctedFullText, corrige uniquement la langue.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: `${subjectSection}\nTexte écrit par l'élève :\n"""\n${cleanText}\n"""`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            encouragementFr: { type: 'string' },
            strengthsFr: { type: 'string' },
            topicRelevanceFr: { type: 'string' },
            correctedFullText: { type: 'string' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  wrongText: { type: 'string' },
                  correctedText: { type: 'string' },
                  sentenceContext: { type: 'string' },
                  category: { type: 'string' },
                  explanationFr: { type: 'string' },
                  tipFr: { type: 'string' },
                },
                required: [
                  'wrongText',
                  'correctedText',
                  'sentenceContext',
                  'category',
                  'explanationFr',
                  'tipFr',
                ],
              },
            },
          },
          required: [
            'encouragementFr',
            'strengthsFr',
            'topicRelevanceFr',
            'correctedFullText',
            'errors',
          ],
        },
      },
    });

    const parsed = parseJsonSafe(interaction.output_text);
    const rawErrors = Array.isArray(parsed.errors) ? parsed.errors : [];

    res.json({
      id: `WR-${Date.now()}`,
      originalText: cleanText,
      subjectPrompt: (subjectPrompt ?? '').trim(),
      cycle,
      createdAtMs: Date.now(),
      encouragementFr: String(parsed.encouragementFr ?? 'Bravo pour ton effort de rédaction !'),
      strengthsFr: String(parsed.strengthsFr ?? ''),
      topicRelevanceFr: String(parsed.topicRelevanceFr ?? ''),
      correctedFullText: String(parsed.correctedFullText ?? cleanText),
      errors: rawErrors.map((e: Record<string, unknown>) => ({
        wrongText: String(e.wrongText ?? ''),
        correctedText: String(e.correctedText ?? ''),
        sentenceContext: String(e.sentenceContext ?? ''),
        category: String(e.category ?? 'grammaire'),
        explanationFr: String(e.explanationFr ?? ''),
        tipFr: String(e.tipFr ?? ''),
      })),
    });
  } catch (err) {
    const formatted = formatAiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ── Vite dev middleware or static production serving ─────────────────────────
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Dyclic server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
