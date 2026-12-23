import type { Project } from '@/types/content'

export const keepersOfConflict: Project = {
  slug: 'keepers-of-conflict',
  title: 'Keepers of Conflict',
  tagline: {
    en: 'A digital card game in Unity, inspired by Hearthstone.',
    nl: 'Een digitale kaartgame in Unity, geïnspireerd op Hearthstone.',
  },
  summary: {
    en: 'A digital card game inspired by Hearthstone, built in C# and Unity by a team of four as our final school project.',
    nl: 'Een digitale kaartgame geïnspireerd op Hearthstone, gebouwd in C# en Unity door een team van vier als eindproject op school.',
  },
  description: {
    en: 'Keepers of Conflict is the final school project I am building with three other students at Howest: a digital card game in the spirit of Hearthstone. The game is made in Unity with C#, next to a shared library. It is still in development.',
    nl: 'Keepers of Conflict is het eindproject dat ik met drie andere studenten aan Howest bouw: een digitale kaartgame in de geest van Hearthstone. De game wordt gemaakt in Unity met C#, naast een gedeelde library. Het project is nog in ontwikkeling.',
  },
  categories: ['game', 'team'],
  status: 'active-development',
  featured: true,
  order: 5,
  ownership: 'team',
  team: {
    label: 'Group 20',
    myRole: {
      en: 'Developer in a team of four.',
      nl: 'Developer in een team van vier.',
    },
    notMine: {
      en: ['The game is the shared work of four students. I do not claim it as my own.'],
      nl: ['De game is het gedeelde werk van vier studenten. Ik eis ze niet op als mijn eigen werk.'],
    },
  },
  role: {
    en: 'Developer in a team of four.',
    nl: 'Developer in een team van vier.',
  },
  technologies: ['C#', 'Unity'],
  primaryTech: ['C#', 'Unity'],
  links: {},
  media: { clearance: 'none' },
  confidential: false,
  sections: [
    {
      id: 'overview',
      body: {
        en: 'A digital card game inspired by Hearthstone. We are making it with four students as our final school project at Howest.',
        nl: 'Een digitale kaartgame geïnspireerd op Hearthstone. We maken ze met vier studenten als eindproject aan Howest.',
      },
    },
    {
      id: 'architecture',
      body: {
        en: 'The game client is built in Unity. A shared C# library sits next to it.',
        nl: 'De gameclient is gebouwd in Unity. Daarnaast staat een gedeelde C#-library.',
      },
      code: ['Unity client (C#)', '      |', 'shared library (C#)'].join('\n'),
    },
    {
      id: 'status',
      body: {
        en: 'In active development. This page grows along with the project.',
        nl: 'In actieve ontwikkeling. Deze pagina groeit mee met het project.',
      },
    },
  ],
  evidence: {
    verified: {
      en: ['A Unity and C# team project by four students, in active development.'],
      nl: ['Een teamproject in Unity en C# van vier studenten, in actieve ontwikkeling.'],
    },
    builtByMe: {
      en: ['Part of the team’s work. I will list my own contributions here as the project takes shape.'],
      nl: ['Een deel van het teamwerk. Mijn eigen bijdragen komen hier naarmate het project vorm krijgt.'],
    },
    providedByTeam: {
      en: ['The game as a whole is built by all four of us.'],
      nl: ['De game als geheel wordt door ons vier gebouwd.'],
    },
    limitations: {
      en: ['Still in development: this is not a finished or released game.', 'The repository is private.'],
      nl: ['Nog in ontwikkeling: dit is geen afgewerkte of uitgebrachte game.', 'De repository is privé.'],
    },
    planned: {
      en: ['Finish the project and describe it in full here'],
      nl: ['Het project afwerken en hier volledig beschrijven'],
    },
  },
}
