import type {
  DecodingRule,
  DiagnosticQuestion,
  QuizQuestion,
} from '../types/dyclic';

export interface CurriculumSample {
  cycle: 'primaire' | 'college' | 'lycee';
  title: string;
  label: string;
  text: string;
}

export const FRENCH_CURRICULUM_SAMPLES: CurriculumSample[] = [
  {
    cycle: 'primaire',
    title: 'Le loup et le chien (Jean de La Fontaine)',
    label: 'Fable de La Fontaine',
    text: 'Un loup n’avait que les os et la peau, tant les chiens faisaient bonne garde. Ce loup rencontre un dogue aussi puissant que beau, gras, poli, qui s’était fourvoyé par mégarde. L’attaquer, le mettre en quartiers, sire loup l’eût fait volontiers ; mais il fallait livrer bataille, et le mâtin était de taille à se défendre hardiment.',
  },
  {
    cycle: 'primaire',
    title: 'La vie au château fort au Moyen Âge',
    label: 'Histoire : Le château fort',
    text: 'Au Moyen Âge, les seigneurs résidaient dans d’imposantes forteresses de pierre édifiées pour résister aux assauts ennemis. Les murailles crénelées et les douves profondes constituaient un système défensif redoutable. À l’intérieur de la basse-cour, les artisans et les paysans s’affairaient tandis que le chevalier s’entraînait au maniement des armes.',
  },
  {
    cycle: 'primaire',
    title: 'Le système solaire et la Terre',
    label: 'Sciences : Le système solaire',
    text: 'Le système solaire est constitué d’une étoile centrale colossale, le Soleil, autour de laquelle gravitent huit planètes principales selon des orbites elliptiques régulières. La Terre bénéficie d’une atmosphère protectrice et d’une distance idéale permettant le maintien de l’eau à l’état liquide, condition sine qua non à l’épanouissement de la biosphère.',
  },
  {
    cycle: 'college',
    title: 'Les Misérables (Victor Hugo - Cosette)',
    label: 'Littérature : Les Misérables',
    text: 'Cosette traversait la forêt obscure d’une démarche chancelante, serrant contre sa poitrine un seau de bois démesuré. Le vent glacial s’engouffrait dans ses haillons déchirés et faisait frémir les branchages séculaires avec des bruissements sinistres. La terreur paralysait ses membres engourdis, mais l’injonction impitoyable de la Thénardier résonnait encore à ses oreilles.',
  },
  {
    cycle: 'college',
    title: 'La biodiversité et le réchauffement climatique',
    label: 'SVT : La biodiversité',
    text: 'L’effondrement sans précédent de la biodiversité résulte principalement de la dégradation anthropique des écosystèmes naturels et de l’amplification des gaz à effet de serre. La disparition prématurée des pollinisateurs engendre de lourdes perturbations dans la chaîne trophique, menaçant ainsi la pérennité de la sécurité alimentaire mondiale.',
  },
  {
    cycle: 'college',
    title: 'La Révolution française et la prise de la Bastille',
    label: 'Histoire : 14 Juillet 1789',
    text: 'Le quatorze juillet mil sept cent quatre-vingt-neuf, le peuple parisien exaspéré par les disettes récurrentes et les inégalités criantes de l’Ancien Régime marcha d’un pas résolu vers la forteresse de la Bastille. La capitulation de cette garnison royale marqua symboliquement l’anéantissement de l’absolutisme monarchique et l’émergence de la souveraineté citoyenne.',
  },
  {
    cycle: 'lycee',
    title: 'De l’esprit des lois (Montesquieu)',
    label: 'Philosophie : La séparation des pouvoirs',
    text: 'Pour qu’on ne puisse abuser du pouvoir, il faut que, par la disposition des choses, le pouvoir arrête le pouvoir. Une constitution peut être telle que personne ne sera contraint de faire les choses auxquelles la loi ne l’oblige pas, et à ne point faire celles que la loi lui permet. Lorsque la puissance législative est réunie à la puissance exécutrice, il n’y a point de liberté.',
  },
  {
    cycle: 'lycee',
    title: 'Le Rouge et le Noir (Stendhal)',
    label: 'Roman réaliste : Stendhal',
    text: 'Julien Sorel contemplait l’agitation mondaine du salon parisien avec un mélange indéfinissable d’admiration jalouse et de rancœur prolétarienne. Conscient de son obscurité originelle et de l’hypocrisie régnante imposée par la Restauration, il dissimulait soigneusement ses ambitions jacobines sous un masque d’austérité théologique et de soumission déférente.',
  },
  {
    cycle: 'lycee',
    title: 'L’Intelligence Artificielle et l’éthique contemporaine',
    label: 'Enseignement scientifique : IA & Société',
    text: 'L’omniprésence des architectures neuronales génératives bouleverse les paradigmes épistémologiques traditionnels relatifs à la créativité et à l’autorité intellectuelle. L’automatisation cognitive soulève des dilemmes axiologiques vertigineux quant à l’imputabilité légale des décisions algorithmiques et à l’exacerbation des biais d’entraînement préexistants.',
  },
];

export interface WritingSample {
  cycle: 'primaire' | 'college' | 'lycee';
  label: string;
  subject: string;
  text: string;
}

export const WRITING_SAMPLES: WritingSample[] = [
  {
    cycle: 'primaire',
    label: 'Visite à la ferme',
    subject: 'Décris une visite à la ferme.',
    text: 'Hier, je suis aler à la ferme avec mon père. J ai vu un gran chavel blanc qui manger de l herbe. Il y avais aussi un bato sur la rivière.',
  },
  {
    cycle: 'primaire',
    label: 'Mon chat',
    subject: 'Décris ton animal préféré.',
    text: 'Mon chat s appelle Minou. Il a des poils doux et une longue qeu. Il aime boire du lai et dormire sur le canapé du salon.',
  },
  {
    cycle: 'primaire',
    label: 'La récréation',
    subject: 'Raconte ce que tu fais pendant la récréation.',
    text: 'Quand la cloche sone, je sors vite dans la cour. Mes amis et moi jouons au balon. Parfois, nous faisons la course et nous rigolon beaucoup.',
  },
  {
    cycle: 'primaire',
    label: 'Mon cartable',
    subject: 'Décris ce qu’il y a dans ton cartable.',
    text: 'Dans mon cartabel bleu, je range mes cahiers et ma trousse. J ai trois crayions de couleur, une gome blanche et un livre de fransais.',
  },
  {
    cycle: 'college',
    label: 'Sortie en forêt',
    subject: 'Raconte une sortie en forêt.',
    text: 'La semain dernière, nous avons visiter une foret magnifique. Les arbres étais très haut et les oiseaux chanter dans les branches. Nous avons pris de baux photos.',
  },
  {
    cycle: 'college',
    label: 'Protéger la nature',
    subject: 'Explique pourquoi il faut protéger la nature.',
    text: 'La polution menace nos océans et nos animaux. Chaque citoyen doit jeter ses déchet dans la poubelle et planter des arbres pour gardé l air pur.',
  },
  {
    cycle: 'college',
    label: 'Économiser l’eau',
    subject: 'Explique l’importance d’économiser l’eau.',
    text: 'L eau est une ressource précieuse qui devient rare. Il ne faut pas laisser le robinet ouvert quand on se brosse les dent. Préférer une douche courte permet aussi d évité le gaspillage.',
  },
  {
    cycle: 'college',
    label: 'La solidarité',
    subject: 'Raconte une situation où tu as aidé quelqu’un.',
    text: 'Un jour, mon voisin âgé portait des sacs très lourd devant l immeuble. Je lui ai proposé de l aider jusqu à sa porte. Il m a remercié avec un grand sourir.',
  },
  {
    cycle: 'lycee',
    label: 'Téléphone en classe',
    subject: 'Donne ton avis sur l’utilisation du téléphone en classe.',
    text: 'Le téléphone portable est devenus un outil indispensable dans notre vie quotidien. Cependant, son utilisation en classe peut perturbé la concentration des élève si elle n est pas encadrer.',
  },
  {
    cycle: 'lycee',
    label: 'L’IA à l’école',
    subject: 'Donne ton point de vue sur l’intelligence artificielle à l’école.',
    text: 'L intelligence artificielle offre des outils formidables pour comprendre des notions complexe. Néanmoins, l élève doit resté actif dans son apprentissage et ne pas copier les réponses sans réfléchir.',
  },
  {
    cycle: 'lycee',
    label: 'Climat en danger',
    subject: 'Explique les conséquences du réchauffement climatique.',
    text: 'L augmentation des températures provoque des sécheresses prolongées et la fonte des glacier. Il est urgent de réduire nos émissions polluantes afin de préservé l équilibre de la planète.',
  },
  {
    cycle: 'lycee',
    label: 'Littérature engagée',
    subject: 'L’écrivain doit-il dénoncer les injustices de son époque ?',
    text: 'Depuis le siècle des Lumière, de nombreux auteurs ont mis leur plume au service de la liberté. Voltaire et Victor Hugo ont dénoncer la cruauté et l injustice pour éveillé les consciences des citoyen.',
  },
];

export const DECODING_RULES: DecodingRule[] = [
  {
    id: 'rule_g',
    letter: 'G',
    titleFr: 'La lettre G',
    overviewFr: 'La lettre G peut produire deux sons principaux : /g/ et /ʒ/.',
    subRules: [
      {
        soundIpa: '/g/',
        conditionFr: 'Devant A, O, U ou avec GU devant E et I.',
        examples: [
          { word: 'gare', highlightIndices: [0], note: 'G suivi de A → son /g/' },
          { word: 'gomme', highlightIndices: [0], note: 'G suivi de O → son /g/' },
          { word: 'guerre', highlightIndices: [0, 1], note: 'GU devant E → son /g/' },
        ],
      },
      {
        soundIpa: '/ʒ/',
        conditionFr: 'Devant les voyelles E, I et Y.',
        examples: [
          { word: 'girafe', highlightIndices: [0], note: 'G suivi de I → son /ʒ/' },
          { word: 'genou', highlightIndices: [0], note: 'G suivi de E → son /ʒ/' },
          { word: 'genre', highlightIndices: [0], note: 'G suivi de E → son /ʒ/' },
        ],
      },
    ],
  },
  {
    id: 'rule_s',
    letter: 'S',
    titleFr: 'La lettre S',
    overviewFr: 'La lettre S peut se prononcer /s/ ou /z/.',
    subRules: [
      {
        soundIpa: '/s/',
        conditionFr: 'En début de mot ou avec deux SS entre deux voyelles.',
        examples: [
          { word: 'soleil', highlightIndices: [0], note: 'S au début → son /s/' },
          { word: 'poisson', highlightIndices: [3, 4], note: 'Double SS entre voyelles → son /s/' },
        ],
      },
      {
        soundIpa: '/z/',
        conditionFr: 'Un seul S placé entre deux voyelles.',
        examples: [
          { word: 'maison', highlightIndices: [3], note: 'S entre I et O → son /z/' },
          { word: 'plaisir', highlightIndices: [4], note: 'S entre I et I → son /z/' },
        ],
      },
    ],
  },
  {
    id: 'rule_c',
    letter: 'C',
    titleFr: 'La lettre C',
    overviewFr: 'La lettre C produit principalement le son /k/ ou le son /s/.',
    subRules: [
      {
        soundIpa: '/k/',
        conditionFr: 'Devant les voyelles A, O et U.',
        examples: [{ word: 'cadeau', highlightIndices: [0], note: 'C suivi de A → son /k/' }],
      },
      {
        soundIpa: '/s/',
        conditionFr: 'Devant les voyelles E, I et Y.',
        examples: [
          { word: 'cinéma', highlightIndices: [0], note: 'C suivi de I → son /s/' },
          { word: 'garçon', highlightIndices: [3], note: 'C cédille (ç) → toujours /s/' },
        ],
      },
    ],
  },
  {
    id: 'rule_ch',
    letter: 'CH',
    titleFr: 'Le digraphe CH',
    overviewFr: 'Les lettres C et H assemblées produisent le son /ʃ/.',
    subRules: [
      {
        soundIpa: '/ʃ/',
        conditionFr: 'En début ou milieu de mot français.',
        examples: [
          { word: 'chat', highlightIndices: [0, 1], note: 'CH → son /ʃ/' },
          { word: 'cheval', highlightIndices: [0, 1], note: 'CH → son /ʃ/' },
          { word: 'chocolat', highlightIndices: [0, 1], note: 'CH → son /ʃ/' },
        ],
      },
    ],
  },
  {
    id: 'rule_ph',
    letter: 'PH',
    titleFr: 'Le digraphe PH',
    overviewFr: 'Les lettres P et H assemblées produisent le son /f/.',
    subRules: [
      {
        soundIpa: '/f/',
        conditionFr: 'Dans les mots d’origine grecque.',
        examples: [
          { word: 'photo', highlightIndices: [0, 1], note: 'PH → son /f/' },
          { word: 'pharmacie', highlightIndices: [0, 1], note: 'PH → son /f/' },
          { word: 'éléphant', highlightIndices: [3, 4], note: 'PH → son /f/' },
        ],
      },
    ],
  },
  {
    id: 'rule_e',
    letter: 'E',
    titleFr: 'La voyelle E',
    overviewFr: 'La lettre E possède plusieurs prononciations selon le mot et les accents.',
    subRules: [
      {
        soundIpa: '/ə/',
        conditionFr: 'Dans les petits mots ou en syllabe ouverte.',
        examples: [{ word: 'le', highlightIndices: [1], note: 'E simple prononcé /ə/' }],
      },
      {
        soundIpa: '/e/',
        conditionFr: 'Avec accent aigu (é) ou terminaisons -er / -ez.',
        examples: [{ word: 'été', highlightIndices: [0, 2], note: 'É accent aigu → son /e/ fermé' }],
      },
      {
        soundIpa: '/ɛ/',
        conditionFr: 'Avec accent grave (è) ou circonflexe (ê).',
        examples: [{ word: 'mère', highlightIndices: [1], note: 'È accent grave → son /ɛ/ ouvert' }],
      },
    ],
  },
  {
    id: 'rule_muettes',
    letter: 'Ø',
    titleFr: 'Les lettres muettes',
    overviewFr: 'Certaines lettres écrites à la fin des mots ne se prononcent pas.',
    subRules: [
      {
        soundIpa: 'Muette',
        conditionFr: 'Lettre finale silencieuse dans le mot isolé.',
        examples: [
          { word: 'petit', highlightIndices: [4], note: 'Le T final est muet' },
          { word: 'grand', highlightIndices: [4], note: 'Le D final est muet' },
          { word: 'beaucoup', highlightIndices: [7], note: 'Le P final est muet' },
        ],
      },
    ],
  },
];

export const DECODING_QUIZ_BANK: QuizQuestion[] = [
  {
    ruleId: 'rule_g',
    difficulty: 'decouverte',
    word: 'gare',
    testedLetter: 'G',
    testedIndices: [0],
    choices: ['/g/ comme dans "gâteau"', '/ʒ/ comme dans "jardin"'],
    correctChoiceIndex: 0,
    hintFr: 'G devant A, O, U → son /g/ dur, comme dans "gâteau".',
  },
  {
    ruleId: 'rule_g',
    difficulty: 'decouverte',
    word: 'girafe',
    testedLetter: 'G',
    testedIndices: [0],
    choices: ['/g/ comme dans "gâteau"', '/ʒ/ comme dans "jardin"'],
    correctChoiceIndex: 1,
    hintFr: 'G devant I, E, Y → son /ʒ/ doux, comme dans "jardin".',
  },
  {
    ruleId: 'rule_g',
    difficulty: 'discrimination',
    word: 'genou',
    testedLetter: 'G',
    testedIndices: [0],
    choices: ['/g/ — son dur', '/ʒ/ — son doux'],
    correctChoiceIndex: 1,
    hintFr: 'G suivi de E → son /ʒ/ doux. Pense à "jardin" ou "journal".',
  },
  {
    ruleId: 'rule_g',
    difficulty: 'discrimination',
    word: 'guerre',
    testedLetter: 'GU',
    testedIndices: [0, 1],
    choices: ['/g/ — son dur', '/ʒ/ — son doux'],
    correctChoiceIndex: 0,
    hintFr: 'GU devant E ou I → son /g/ dur (le U est silencieux). Ex : "guitare".',
  },
  {
    ruleId: 'rule_g',
    difficulty: 'defi',
    word: 'danger',
    testedLetter: 'G',
    testedIndices: [3],
    choices: ['/g/ — son dur', '/ʒ/ — son doux', '/k/ — son sourd'],
    correctChoiceIndex: 1,
    hintFr: 'G entre A et E → le son est toujours /ʒ/ car la voyelle qui suit (E) est douce.',
  },
  {
    ruleId: 'rule_s',
    difficulty: 'decouverte',
    word: 'soleil',
    testedLetter: 'S',
    testedIndices: [0],
    choices: ['/s/ comme dans "serpent"', '/z/ comme dans "zèbre"'],
    correctChoiceIndex: 0,
    hintFr: 'S au début d’un mot → toujours /s/. Pense à "sac", "sel", "soleil".',
  },
  {
    ruleId: 'rule_s',
    difficulty: 'decouverte',
    word: 'maison',
    testedLetter: 'S',
    testedIndices: [3],
    choices: ['/s/ comme dans "serpent"', '/z/ comme dans "zèbre"'],
    correctChoiceIndex: 1,
    hintFr: 'Un seul S entre deux voyelles → son /z/. Dans "maison" : i-S-on.',
  },
  {
    ruleId: 'rule_s',
    difficulty: 'discrimination',
    word: 'poisson',
    testedLetter: 'SS',
    testedIndices: [3, 4],
    choices: ['/s/ — sifflement sourd', '/z/ — sifflement sonore'],
    correctChoiceIndex: 0,
    hintFr: 'Double SS entre deux voyelles → toujours /s/. SS sonne comme "serpent".',
  },
  {
    ruleId: 'rule_s',
    difficulty: 'discrimination',
    word: 'plaisir',
    testedLetter: 'S',
    testedIndices: [4],
    choices: ['/s/ — sifflement sourd', '/z/ — sifflement sonore'],
    correctChoiceIndex: 1,
    hintFr: 'Dans "plaisir" : le S est entre I et I → un seul S entre deux voyelles → son /z/.',
  },
  {
    ruleId: 'rule_c',
    difficulty: 'decouverte',
    word: 'cadeau',
    testedLetter: 'C',
    testedIndices: [0],
    choices: ['/k/ comme dans "kiwi"', '/s/ comme dans "serpent"'],
    correctChoiceIndex: 0,
    hintFr: 'C devant A, O, U → son /k/ dur.',
  },
  {
    ruleId: 'rule_c',
    difficulty: 'discrimination',
    word: 'cinéma',
    testedLetter: 'C',
    testedIndices: [0],
    choices: ['/k/ — son dur', '/s/ — son doux'],
    correctChoiceIndex: 1,
    hintFr: 'C devant E, I, Y → son /s/ doux.',
  },
  {
    ruleId: 'rule_c',
    difficulty: 'defi',
    word: 'glace',
    testedLetter: 'C',
    testedIndices: [3],
    choices: ['/k/ — son dur', '/s/ — son doux', 'Son muet'],
    correctChoiceIndex: 1,
    hintFr: 'Dans "glace" : a-C-e → C devant E → son /s/ doux.',
  },
  {
    ruleId: 'rule_ch',
    difficulty: 'decouverte',
    word: 'chat',
    testedLetter: 'CH',
    testedIndices: [0, 1],
    choices: ['/ʃ/ comme dans "cheval"', '/k/ comme dans "kiwi"'],
    correctChoiceIndex: 0,
    hintFr: 'En français, CH se prononce presque toujours /ʃ/. Comme "chanter" ou "chien".',
  },
  {
    ruleId: 'rule_ch',
    difficulty: 'discrimination',
    word: 'chocolat',
    testedLetter: 'CH',
    testedIndices: [0, 1],
    choices: ['/ʃ/ — son CH français', '/k/ — son dur'],
    correctChoiceIndex: 0,
    hintFr: 'CH en français donne le son /ʃ/.',
  },
  {
    ruleId: 'rule_ph',
    difficulty: 'decouverte',
    word: 'photo',
    testedLetter: 'PH',
    testedIndices: [0, 1],
    choices: ['/f/ comme dans "fourmi"', '/p/ comme dans "pomme"'],
    correctChoiceIndex: 0,
    hintFr: 'PH se prononce /f/ en français. C’est comme écrire un "F" grec.',
  },
  {
    ruleId: 'rule_ph',
    difficulty: 'defi',
    word: 'éléphant',
    testedLetter: 'PH',
    testedIndices: [3, 4],
    choices: ['/f/ — son de "fourmi"', '/p/ — son de "pomme"', '/v/ — son de "vache"'],
    correctChoiceIndex: 0,
    hintFr: 'Dans "éléphant" : élé-PH-ant → PH = /f/. Prononce "éléfant".',
  },
  {
    ruleId: 'rule_e',
    difficulty: 'decouverte',
    word: 'été',
    testedLetter: 'É',
    testedIndices: [0, 2],
    choices: ['/e/ fermé — bouche souriante', '/ɛ/ ouvert — bouche plus ouverte'],
    correctChoiceIndex: 0,
    hintFr: 'L’accent aigu É donne toujours le son /e/ fermé. Lèvres légèrement souriantes.',
  },
  {
    ruleId: 'rule_e',
    difficulty: 'decouverte',
    word: 'mère',
    testedLetter: 'È',
    testedIndices: [1],
    choices: ['/e/ fermé — bouche souriante', '/ɛ/ ouvert — bouche plus ouverte'],
    correctChoiceIndex: 1,
    hintFr: 'L’accent grave È donne le son /ɛ/ ouvert. Pense à "terre", "père", "fête".',
  },
  {
    ruleId: 'rule_e',
    difficulty: 'discrimination',
    word: 'fête',
    testedLetter: 'Ê',
    testedIndices: [1],
    choices: ['/e/ fermé', '/ɛ/ ouvert'],
    correctChoiceIndex: 1,
    hintFr: 'L’accent circonflexe Ê donne le son /ɛ/ ouvert, comme "père" ou "terre".',
  },
  {
    ruleId: 'rule_muettes',
    difficulty: 'decouverte',
    word: 'petit',
    testedLetter: 'T',
    testedIndices: [4],
    choices: ['Le T se prononce', 'Le T est muet (silencieux)'],
    correctChoiceIndex: 1,
    hintFr: 'Dans "petit", le T final ne se prononce pas seul. Il devient /t/ en liaison : "petit enfant".',
  },
  {
    ruleId: 'rule_muettes',
    difficulty: 'decouverte',
    word: 'grand',
    testedLetter: 'D',
    testedIndices: [4],
    choices: ['Le D se prononce /d/', 'Le D est muet (silencieux)'],
    correctChoiceIndex: 1,
    hintFr: 'Dans "grand", le D final est muet. On dit "gran".',
  },
  {
    ruleId: 'rule_muettes',
    difficulty: 'discrimination',
    word: 'beaucoup',
    testedLetter: 'P',
    testedIndices: [7],
    choices: ['Le P se prononce /p/', 'Le P est muet (silencieux)'],
    correctChoiceIndex: 1,
    hintFr: 'Dans "beaucoup", le P final est toujours muet.',
  },
];

export const FREQUENCY_LABELS = ['Jamais', 'Rarement', 'Parfois', 'Souvent', 'Toujours'];

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  { id: 'q1', text: "J'ai besoin de plus de temps que mes camarades pour terminer les travaux écrits ou les examens.", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q2', text: "J'ai besoin de plus de temps pour bien comprendre les idées complexes.", type: 'frequency', categoryName: 'Charge cognitive', categoryEmoji: '💭' },
  { id: 'q3', text: "Je me sens mentalement épuisé(e) après de longues séances de lecture ou d'écriture.", type: 'frequency', categoryName: 'Charge cognitive', categoryEmoji: '💭' },
  {
    id: 'q4',
    text: 'Lorsque je reçois des consignes verbales, je :',
    type: 'multiChoice',
    categoryName: 'Mémoire auditive',
    categoryEmoji: '🧠',
    choices: [
      "Les comprends immédiatement et m'en souviens.",
      'Préfère les avoir par écrit.',
      "Ai besoin de les entendre plusieurs fois.",
      "Les oublie souvent si elles ne sont pas répétées plusieurs fois.",
    ],
  },
  { id: 'q5', text: "Je trouve qu'il m'est plus facile de lire lorsque le texte est écrit en gros caractères ou que l'espacement entre les lettres et les lignes est plus important.", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q6', text: "Je confonds parfois des mots qui se ressemblent visuellement, comme « cheval » et « chavel ».", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q7', text: "Il m'arrive de remplacer, sans m'en rendre compte, un mot par un autre qui lui ressemble visuellement.", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q8', text: "Il m'arrive de sauter des mots ou des lignes lorsque je lis.", type: 'frequency', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q9', text: "Il m'arrive d'inverser l'ordre des lettres lorsque j'écris des mots.", type: 'frequency', categoryName: 'Orthographe', categoryEmoji: '✍️' },
  { id: 'q10', text: "Je confonds des lettres qui se ressemblent visuellement, comme « b » et « d ».", type: 'frequency', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q11', text: "J'ai parfois l'impression que les lettres ou les mots bougent sur la page.", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q12', text: "Je me sens dépassé(e) lorsque je lis de longs paragraphes, car le texte me semble trop dense et désordonné.", type: 'frequency', categoryName: 'Charge cognitive', categoryEmoji: '💭' },
  { id: 'q13', text: "J'évite de lire à voix haute parce que cela me stresse.", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q14', text: "J'ai du mal à déchiffrer les mots que je ne connais pas lorsque je lis.", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q15', text: "J'ai besoin d'entendre plusieurs fois une nouvelle information avant de pouvoir m'en souvenir correctement.", type: 'frequency', categoryName: 'Mémoire auditive', categoryEmoji: '🧠' },
  { id: 'q16', text: "J'ai du mal à orthographier les mots dont la prononciation ne correspond pas à l'écriture.", type: 'frequency', categoryName: 'Orthographe', categoryEmoji: '✍️' },
  { id: 'q17', text: "Je préfère lire des articles courts ou des résumés plutôt que de longs rapports.", type: 'yesNo', categoryName: 'Charge cognitive', categoryEmoji: '💭' },
  { id: 'q18', text: "Je perds parfois le fil de l'idée principale lorsque je lis des textes longs.", type: 'yesNo', categoryName: 'Charge cognitive', categoryEmoji: '💭' },
  { id: 'q19', text: "Je lis plus lentement que les personnes de mon âge ou que mes camarades.", type: 'yesNo', categoryName: 'Fluidité de lecture', categoryEmoji: '📖' },
  { id: 'q20', text: "J'ai parfois l'impression que mes écrits sont mal compris à cause de mes erreurs d'orthographe ou de grammaire.", type: 'yesNo', categoryName: 'Orthographe', categoryEmoji: '✍️' },
  { id: 'q22', text: "J'ai du mal à mémoriser certaines règles de grammaire, par exemple la différence entre le son de « g » dans « gare » et celui de « g » dans « girafe ».", type: 'frequency', categoryName: 'Orthographe', categoryEmoji: '✍️' },
  { id: 'q23', text: "J'ai des difficultés à comprendre les consignes.", type: 'frequency', categoryName: 'Mémoire auditive', categoryEmoji: '🧠' },
  { id: 'q24', text: "Je me sens dépassé(e) lorsque je suis confronté(e) à de longs blocs de texte.", type: 'frequency', categoryName: 'Charge cognitive', categoryEmoji: '💭' },
];
