import type { Project } from '@/types/content'

export const edgeCase: Project = {
  slug: 'edge-case',
  title: 'Edge Case',
  tagline: {
    en: 'A daily trivia game for developers where the rarest answer wins.',
    nl: 'Een dagelijkse trivia-game voor developers waarin het zeldzaamste antwoord wint.',
  },
  summary: {
    en: 'A daily browser game about software engineering and cybersecurity. Name the rarest answer you can think of, then watch it drop through the stack to see how deep it goes.',
    nl: 'Een dagelijkse browsergame over software engineering en cybersecurity. Noem het zeldzaamste antwoord dat je kan bedenken en zie hoe diep het door de stack valt.',
  },
  description: {
    en: 'Edge Case turns developer knowledge into a daily game. Every prompt has obvious answers and rare ones, and only the rare ones score well. I made it together with a fellow student, Jeroen Vileyn. We worked on the whole game together, and the interface is the part I pushed: the drop through the stack, the home page and the question screen. It is live, and we keep adding new puzzle games next to it, like Spot the Bug.',
    nl: 'Edge Case maakt van developerkennis een dagelijkse game. Elke vraag heeft voor de hand liggende en zeldzame antwoorden, en enkel de zeldzame scoren goed. Ik maakte het samen met medestudent Jeroen Vileyn. We werkten samen aan de hele game, en de interface is het deel dat ik gepusht heb: de val door de stack, de startpagina en het vraagscherm. De game staat live, en we blijven er nieuwe puzzelgames aan toevoegen, zoals Spot the Bug.',
  },
  categories: ['web', 'game', 'team'],
  status: 'active-development',
  featured: true,
  order: 4,
  ownership: 'team',
  team: {
    label: 'Duo',
    myRole: {
      en: 'Co-creator of the game. I pushed the interface: the drop animation, the full-page stack, the home page, the question screen and the results banner.',
      nl: 'Medemaker van de game. Ik pushte de interface: de valanimatie, de stack over de volledige pagina, de startpagina, het vraagscherm en de resultatenbanner.',
    },
    notMine: {
      en: [
        'The game is joint work. I did not make it alone.',
        'Most of the code outside the interface was pushed by Jeroen, for a game we worked on together.',
      ],
      nl: [
        'De game is gezamenlijk werk. Ik maakte ze niet alleen.',
        'De meeste code buiten de interface is gepusht door Jeroen, voor een game waar we samen aan werkten.',
      ],
    },
  },
  role: {
    en: 'Co-creator in a team of two, with a focus on the interface and animation.',
    nl: 'Medemaker in een team van twee, met focus op de interface en animatie.',
  },
  technologies: ['React 19', 'TypeScript', 'Vite', 'CSS', 'Vitest', 'GitHub Actions', 'GitHub Pages'],
  primaryTech: ['React 19', 'TypeScript', 'Vite', 'Vitest'],
  links: {
    // The site does not redirect to https yet, so this is the address it answers on.
    live: 'http://puzzles.jeroenvileyn.be/',
    repository: 'https://github.com/jeroenvileyn/cskrillion',
  },
  media: { clearance: 'none' },
  confidential: false,
  sections: [
    {
      id: 'overview',
      body: {
        en: 'A daily has seven prompts of 25 seconds each, on cybersecurity, software engineering, or both. One accepted answer per prompt counts, and it lands in one of six tiers: from Hello World for 10 points down to Zero-Day, a single hand-picked answer worth 100.',
        nl: 'Een daily telt zeven vragen van elk 25 seconden, over cybersecurity, software engineering of allebei. Eén aanvaard antwoord per vraag telt, en dat belandt in een van zes niveaus: van Hello World voor 10 punten tot Zero-Day, één handgekozen antwoord van 100 punten.',
      },
    },
    {
      id: 'problem',
      body: {
        en: 'A score that just appears on screen is dull, and the score is the whole point of this game. The reveal had to make the difference between an obvious and a rare answer something you can feel before you read the number.',
        nl: 'Een score die gewoon op het scherm verschijnt is saai, en net om die score draait deze game. De onthulling moest het verschil tussen een voor de hand liggend en een zeldzaam antwoord voelbaar maken voor je het getal leest.',
      },
    },
    {
      id: 'users',
      body: {
        en: 'Software engineers, security people and students who like to prove they know the odd corner of their field.',
        nl: 'Software engineers, securitymensen en studenten die graag bewijzen dat ze de vreemde hoekjes van hun vak kennen.',
      },
    },
    {
      id: 'built',
      bullets: {
        en: [
          'The drop: a bug carries your answer through one floor per tier, hesitates in every layer and stops where you scored',
          'The full-page stack, with an animated backdrop per tier and real answers in the layer they belong to',
          'The home page as the surface of that same stack, where scrolling is falling',
          'The question screen as the first frame of the drop, so an answer falls from where it hung',
          'The results banner with a drop log that shows how deep each round went',
          'Unit tests for the motion of the drop',
        ],
        nl: [
          'De val: een bug draagt je antwoord door één vloer per niveau, aarzelt in elke laag en stopt waar je scoorde',
          'De stack over de volledige pagina, met een geanimeerde achtergrond per niveau en echte antwoorden in de laag waar ze horen',
          'De startpagina als oppervlak van diezelfde stack, waar scrollen vallen is',
          'Het vraagscherm als eerste beeld van de val, zodat een antwoord valt vanwaar het hing',
          'De resultatenbanner met een logboek dat toont hoe diep elke ronde ging',
          'Unittests voor de beweging van de val',
        ],
      },
    },
    {
      id: 'decisions',
      bullets: {
        en: [
          'Position is measured in layers, not pixels, so the same motion works on every screen size and can be tested without a browser.',
          'The bug almost stops in every layer. Each one should feel like it could be the last.',
          'The drop can be skipped with a click or Enter, and does not play at all when reduced motion is on.',
        ],
        nl: [
          'De positie wordt gemeten in lagen, niet in pixels. Zo werkt dezelfde beweging op elk schermformaat en is ze testbaar zonder browser.',
          'De bug stopt bijna in elke laag. Elke laag moet aanvoelen alsof het de laatste kan zijn.',
          'De val is over te slaan met een klik of Enter, en speelt helemaal niet af wanneer reduced motion aan staat.',
        ],
      },
    },
    {
      id: 'testing',
      body: {
        en: 'Vitest covers the drop animation, the answer matcher, the daily selection and the prompt data. The tests run on every push to main before the site is published.',
        nl: 'Vitest dekt de valanimatie, de antwoordmatcher, de dagelijkse selectie en de vraagdata. De tests lopen bij elke push naar main voor de site gepubliceerd wordt.',
      },
    },
    {
      id: 'deployment',
      body: {
        en: 'Live as a static site without a backend, published to GitHub Pages by a GitHub Actions workflow. History and streaks stay in the browser of the player.',
        nl: 'Live als statische site zonder backend, op GitHub Pages gepubliceerd door een GitHub Actions-workflow. Geschiedenis en streaks blijven in de browser van de speler.',
      },
    },
  ],
  evidence: {
    verified: {
      en: [
        'A React and TypeScript game with 134 prompts in two themes.',
        'Automated tests run before every deploy.',
      ],
      nl: [
        'Een React- en TypeScript-game met 134 vragen in twee thema’s.',
        'Geautomatiseerde tests lopen voor elke deploy.',
      ],
    },
    builtByMe: {
      en: [
        'The drop animation and its tests',
        'The full-page stack and the results banner',
        'The home page and the question screen',
      ],
      nl: [
        'De valanimatie en haar tests',
        'De stack over de volledige pagina en de resultatenbanner',
        'De startpagina en het vraagscherm',
      ],
    },
    providedByTeam: {
      en: ['The game idea, the prompts and the rules, worked on by both of us', 'The answer matching, daily selection and streaks, pushed by Jeroen'],
      nl: ['Het idee, de vragen en de regels van de game, waar we allebei aan werkten', 'De antwoordmatching, dagelijkse selectie en streaks, gepusht door Jeroen'],
    },
    limitations: {
      en: [
        'There are no accounts and no shared scoreboard: progress lives in one browser.',
        'Answers come from a hand-made list, so a correct answer can still be missing.',
      ],
      nl: [
        'Er zijn geen accounts en er is geen gedeeld scorebord: voortgang blijft in één browser.',
        'Antwoorden komen uit een handgemaakte lijst, dus een juist antwoord kan nog ontbreken.',
      ],
    },
    planned: {
      en: ['New puzzle games about software engineering and cybersecurity', 'Add good player suggestions to the answer lists'],
      nl: ['Nieuwe puzzelgames over software engineering en cybersecurity', 'Goede suggesties van spelers toevoegen aan de antwoordlijsten'],
    },
  },
}
