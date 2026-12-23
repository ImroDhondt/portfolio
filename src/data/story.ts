import type { Localized } from '@/types/content'

/**
 * The short story at the top of each project page.
 *
 * Every line repeats a fact from `data/projects` in fewer words. The full text
 * stays in the "All details" section of the page.
 */
export type StoryVisual =
  | 'drop'
  | 'tiers'
  | 'curve'
  | 'events'
  | 'runtimes'
  | 'coverage'
  | 'contagion'
  | 'patients'
  | 'town'
  | 'tests'
  | 'gates'
  | 'actions'
  | 'trace'
  | 'week'
  | 'device'
  | 'clocks'
  | 'cards'
  | 'library'
  | 'blank'
  | 'pacing'
  | 'loop'

/**
 * How a beat is staged. `wide` puts the visual under the words, `left` and
 * `right` say where the words stand, `field` is a large card in the project
 * colour, `bare` is a visual with its own heading and `voice` is words alone.
 */
export type StoryStaging = 'wide' | 'left' | 'right' | 'field' | 'bare' | 'voice'

export interface StoryBeat {
  id: string
  staging: StoryStaging
  visual?: StoryVisual
  title: Localized
  text?: Localized
  /** Says that a playable drawing is a sketch and not the product. */
  note?: Localized
  /** Adds a link to the contact page. */
  contact?: boolean
}

export interface StoryShot {
  /** Path inside `public`, without a leading slash. */
  src: string
  width: number
  height: number
  alt: Localized
  caption: Localized
}

/** Who did what, in one breath. The full list is in the details. */
export interface StoryCredits {
  others: Localized
  mine: Localized
  shared?: Localized
  theirs?: Localized
}

export interface Story {
  /** The title in lines, for large screens. Joined, it is the project title. */
  title: string[]
  /** Focus of the artwork crop, from the left and from the bottom. */
  focus?: [number, number]
  lead: Localized
  beats: StoryBeat[]
  shots?: StoryShot[]
  /** Id of the beat that the screenshots follow. */
  shotsAfter?: string
  credits?: StoryCredits
}

const stories: Record<string, Story> = {
  'edge-case': {
    title: ['Edge Case'],
    lead: {
      en: 'Every prompt has obvious answers and rare ones. Only the rare ones score well.',
      nl: 'Elke vraag heeft voor de hand liggende antwoorden en zeldzame. Enkel de zeldzame scoren goed.',
    },
    beats: [
      {
        id: 'play',
        staging: 'bare',
        visual: 'drop',
        title: { en: 'Play one round', nl: 'Speel één ronde' },
      },
      {
        id: 'tiers',
        staging: 'wide',
        visual: 'tiers',
        title: { en: 'Six floors, from 10 to 100 points', nl: 'Zes verdiepingen, van 10 tot 100 punten' },
        text: {
          en: 'A daily has seven prompts of 25 seconds each. One accepted answer per prompt counts. The bottom floor holds a single hand-picked answer.',
          nl: 'Een daily telt zeven vragen van elk 25 seconden. Per vraag telt één aanvaard antwoord. Op de onderste verdieping ligt één handgekozen antwoord.',
        },
      },
      {
        id: 'curve',
        staging: 'left',
        visual: 'curve',
        title: { en: 'The bug almost stops on every floor', nl: 'De bug stopt bijna op elke verdieping' },
        text: {
          en: 'You should feel how rare your answer was before you read the number. The motion is measured in layers instead of pixels, so it works on every screen size and can be tested without a browser.',
          nl: 'Je moet voelen hoe zeldzaam je antwoord was voor je het getal leest. De beweging wordt gemeten in lagen in plaats van pixels. Zo werkt ze op elk schermformaat en is ze testbaar zonder browser.',
        },
      },
    ],
    shotsAfter: 'tiers',
    shots: [
      {
        src: 'shots/edge-case/drop.webp',
        width: 1600,
        height: 1000,
        alt: {
          en: 'The drop in Edge Case: the bug hangs in the purple Root Access layer with an answer worth 85 points.',
          nl: 'De val in Edge Case: de bug hangt in de paarse laag Root Access met een antwoord van 85 punten.',
        },
        caption: { en: 'The drop, landed in Root Access', nl: 'De val, geland in Root Access' },
      },
      {
        src: 'shots/edge-case/home.webp',
        width: 1600,
        height: 1000,
        alt: {
          en: 'The home page of Edge Case with three modes: cybersecurity, software engineering and combined.',
          nl: 'De startpagina van Edge Case met drie modi: cybersecurity, software engineering en gecombineerd.',
        },
        caption: { en: 'The home page', nl: 'De startpagina' },
      },
      {
        src: 'shots/edge-case/question.webp',
        width: 1600,
        height: 1000,
        alt: {
          en: 'The question screen asks to name a database. The bug hangs above the input with 23 seconds left.',
          nl: 'Het vraagscherm vraagt om een database te noemen. De bug hangt boven het invoerveld, met nog 23 seconden.',
        },
        caption: { en: 'The question, with the clock running', nl: 'De vraag, terwijl de klok loopt' },
      },
      {
        src: 'shots/edge-case/spot-the-bug.webp',
        width: 1600,
        height: 1000,
        alt: {
          en: 'A round of Spot the Bug: a short Bash script where the player taps the broken line.',
          nl: 'Een ronde Spot the Bug: een kort Bash-script waarin de speler de foute regel aantikt.',
        },
        caption: { en: 'Spot the Bug, the second game', nl: 'Spot the Bug, de tweede game' },
      },
      {
        src: 'shots/edge-case/hub.webp',
        width: 1600,
        height: 1000,
        alt: {
          en: 'The shared start page that lists both daily games.',
          nl: 'De gedeelde startpagina met beide dagelijkse games.',
        },
        caption: { en: 'The page that holds both games', nl: 'De pagina met beide games' },
      },
    ],
    credits: {
      others: { en: 'Jeroen', nl: 'Jeroen' },
      mine: {
        en: 'The interface: the drop, the stack, the home page, the question screen and the results banner.',
        nl: 'De interface: de val, de stack, de startpagina, het vraagscherm en de resultatenbanner.',
      },
      shared: { en: 'The idea, the prompts and the rules.', nl: 'Het idee, de vragen en de regels.' },
      theirs: {
        en: 'Most of the code outside the interface, like answer matching, the daily selection and streaks.',
        nl: 'De meeste code buiten de interface, zoals antwoordmatching, de dagelijkse selectie en streaks.',
      },
    },
  },

  howestprime: {
    title: ['Howestprime'],
    lead: {
      en: 'Booking a seat and paying for a ticket are two different responsibilities. The hard part is what happens when one of them fails.',
      nl: 'Een stoel reserveren en een ticket betalen zijn twee verschillende verantwoordelijkheden. Het moeilijke is wat er gebeurt als één van de twee faalt.',
    },
    beats: [
      {
        id: 'events',
        staging: 'wide',
        visual: 'events',
        title: { en: 'One booking crosses two services', nl: 'Eén boeking gaat door twee services' },
        text: {
          en: 'They share no database. They only send each other events, so each side can fail and recover on its own.',
          nl: 'Ze delen geen databank. Ze sturen elkaar enkel events, dus elke kant kan apart falen en herstellen.',
        },
      },
      {
        id: 'runtimes',
        staging: 'bare',
        visual: 'runtimes',
        title: { en: 'Two runtimes, on purpose', nl: 'Bewust twee runtimes' },
        text: {
          en: 'The contract between them is written in AsyncAPI, not in shared code.',
          nl: 'Het contract ertussen staat in AsyncAPI, niet in gedeelde code.',
        },
      },
      {
        id: 'coverage',
        staging: 'wide',
        visual: 'coverage',
        title: { en: 'CI asks for 95% line coverage', nl: 'CI vraagt 95% lijndekking' },
        text: {
          en: 'The requirement holds for both microservices. The Blazor backoffice has no automated tests yet.',
          nl: 'De vereiste geldt voor beide microservices. De Blazor-backoffice heeft nog geen geautomatiseerde tests.',
        },
      },
      {
        id: 'proud',
        staging: 'voice',
        title: {
          en: 'Getting two microservices to talk through a message broker is the part I am most proud of.',
          nl: 'Twee microservices met elkaar laten praten via een message broker: daar ben ik het meest trots op.',
        },
        text: {
          en: 'It was a course project, and it is finished. The Azure environment is described in Terraform. I do not claim a running production deployment.',
          nl: 'Het was een vakproject en het is afgerond. De Azure-omgeving is beschreven in Terraform. Ik claim geen draaiende productiedeployment.',
        },
      },
    ],
  },

  'freeze-or-sneeze': {
    focus: [0.5, 0.1],
    title: ['Freeze or Sneeze'],
    lead: {
      en: 'You are the doctor of Enamel Town. Read the symptoms, name the illness, choose a treatment, and stop it before it becomes an outbreak.',
      nl: 'Jij bent de dokter van Enamel Town. Lees de symptomen, benoem de ziekte, kies een behandeling en stop ze voor het een uitbraak wordt.',
    },
    beats: [
      {
        id: 'contagion',
        staging: 'wide',
        visual: 'contagion',
        title: { en: 'Patients only check their neighbours', nl: 'Patiënten kijken enkel naar hun buren' },
        text: {
          en: 'Comparing everyone with everyone gets slow as the clinic fills up. With a grid, each patient only looks at the cells around them.',
          nl: 'Iedereen met iedereen vergelijken wordt traag naarmate de kliniek volloopt. Met een raster kijkt elke patiënt enkel naar de vakken rondom.',
        },
        note: {
          en: 'A sketch of the technique, not the game itself. Click to infect someone.',
          nl: 'Een schets van de techniek, niet de game zelf. Klik om iemand te besmetten.',
        },
      },
      {
        id: 'patients',
        staging: 'right',
        visual: 'patients',
        title: { en: 'Every patient is drawn by code', nl: 'Elke patiënt wordt door code getekend' },
        text: {
          en: 'Body, face, hair, clothes and the symptoms you have to spot are vector shapes on a Compose Canvas.',
          nl: 'Lichaam, gezicht, haar, kleding en de symptomen die je moet herkennen zijn vectorvormen op een Compose Canvas.',
        },
      },
      {
        id: 'town',
        staging: 'left',
        visual: 'town',
        title: { en: 'Eight places in Enamel Town', nl: 'Acht plekken in Enamel Town' },
        text: {
          en: 'There are 12 illnesses to recognise and 12 treatments to choose from. The game is made for children of roughly 8 to 12 years old.',
          nl: 'Er zijn 12 ziektes om te herkennen en 12 behandelingen om uit te kiezen. De game is gemaakt voor kinderen van ongeveer 8 tot 12 jaar.',
        },
      },
      {
        id: 'tests',
        staging: 'field',
        visual: 'tests',
        title: { en: '457 unit tests', nl: '457 unittests' },
        text: {
          en: 'One square each, and all of them pass in the analysed project. They run without an emulator, because the simulation is pure Kotlin.',
          nl: 'Eén vakje per test, en in het geanalyseerde project slagen ze allemaal. Ze draaien zonder emulator, omdat de simulatie pure Kotlin is.',
        },
      },
      {
        id: 'slow',
        staging: 'voice',
        title: {
          en: 'Playtesters said it felt slow. Now the characters move faster, and a test keeps it that way.',
          nl: 'Playtesters vonden de game traag. Nu bewegen de personages sneller, en een test houdt dat zo.',
        },
        text: {
          en: 'The game is in public playtest. It is not a Google Play release.',
          nl: 'De game zit in een publieke playtest. Het is geen Google Play-release.',
        },
      },
    ],
    shotsAfter: 'contagion',
    shots: [
      {
        src: 'shots/freeze-or-sneeze/guide-card.webp',
        width: 540,
        height: 1200,
        alt: {
          en: 'A purple collectible card of Hat Kid, a cheering child with a top hat and round glasses.',
          nl: 'Een paarse verzamelkaart van Hat Kid, een juichend kind met een hoge hoed en een ronde bril.',
        },
        caption: { en: 'A card you collect', nl: 'Een kaart om te verzamelen' },
      },
      {
        src: 'shots/freeze-or-sneeze/city.webp',
        width: 540,
        height: 1200,
        alt: {
          en: 'The City Health Map with roads between the pool, the night bus, a hospital and a market.',
          nl: 'De City Health Map met wegen tussen het zwembad, de nachtbus, een ziekenhuis en een markt.',
        },
        caption: { en: 'The map of the city', nl: 'De kaart van de stad' },
      },
      {
        src: 'shots/freeze-or-sneeze/arena-start.webp',
        width: 540,
        height: 1200,
        alt: {
          en: 'The start of a shift: a few patients stand in a small clinic, with one treatment at the bottom.',
          nl: 'Het begin van een shift: enkele patiënten staan in een kleine kliniek, met onderaan één behandeling.',
        },
        caption: { en: 'The start of a shift', nl: 'Het begin van een shift' },
      },
      {
        src: 'shots/freeze-or-sneeze/home.webp',
        width: 540,
        height: 1200,
        alt: {
          en: 'The start screen with a row of patients and a green button to start a shift.',
          nl: 'Het startscherm met een rij patiënten en een groene knop om een shift te starten.',
        },
        caption: { en: 'The start screen', nl: 'Het startscherm' },
      },
      {
        src: 'shots/freeze-or-sneeze/arena-crowd.webp',
        width: 540,
        height: 1212,
        alt: {
          en: 'A clinic full of patients while the town health stands at 51 percent.',
          nl: 'Een kliniek vol patiënten terwijl de gezondheid van de stad op 51 procent staat.',
        },
        caption: { en: 'A clinic that is filling up', nl: 'Een kliniek die volloopt' },
      },
      {
        src: 'shots/freeze-or-sneeze/clinic.webp',
        width: 540,
        height: 1200,
        alt: {
          en: 'The clinic screen with a drawing of the building and a list of upgrades.',
          nl: 'Het kliniekscherm met een tekening van het gebouw en een lijst upgrades.',
        },
        caption: { en: 'Upgrades for the clinic', nl: 'Upgrades voor de kliniek' },
      },
      {
        src: 'shots/freeze-or-sneeze/guide.webp',
        width: 540,
        height: 1200,
        alt: {
          en: 'The guide with an entry for the common cold, its symptoms and its cure.',
          nl: 'De gids met een pagina over verkoudheid, de symptomen en de behandeling.',
        },
        caption: { en: 'The guide with illnesses', nl: 'De gids met ziektes' },
      },
    ],
  },

  'qhse-platform': {
    title: ['QHSE Management', 'Platform'],
    lead: {
      en: 'An audit finding leads to a corrective action. That action has to be verified. And every change must still be traceable afterwards.',
      nl: 'Een auditbevinding leidt tot een corrigerende actie. Die actie moet geverifieerd worden. En elke wijziging moet achteraf nog te volgen zijn.',
    },
    beats: [
      {
        id: 'gates',
        staging: 'wide',
        visual: 'gates',
        title: { en: 'An action cannot skip verification', nl: 'Een actie kan verificatie niet overslaan' },
        text: {
          en: 'The allowed steps are written down once, as data that the interface and the API share. 158 automated tests cover the rules.',
          nl: 'De toegelaten stappen staan één keer beschreven, als data die interface en API delen. 158 geautomatiseerde tests dekken de regels.',
        },
      },
      {
        id: 'actions',
        staging: 'right',
        visual: 'actions',
        title: { en: 'One kind of action for every module', nl: 'Eén soort actie voor elke module' },
        text: {
          en: 'Audits, inspections and incidents all link to the same reusable action. There is no separate action system per module.',
          nl: 'Audits, inspecties en incidenten koppelen aan dezelfde herbruikbare actie. Er is geen apart actiesysteem per module.',
        },
      },
      {
        id: 'trace',
        staging: 'field',
        visual: 'trace',
        title: { en: 'A change and its trace are saved together', nl: 'Een wijziging en haar spoor worden samen bewaard' },
        text: {
          en: 'Both are written in one database transaction, down to the field that changed. That keeps the log consistent with the data.',
          nl: 'Beide worden in één databasetransactie weggeschreven, tot op het veld dat wijzigde. Zo blijft de log consistent met de data.',
        },
      },
      {
        id: 'private',
        staging: 'voice',
        title: {
          en: 'You will find no screenshots here. The platform is built for internal company use.',
          nl: 'Je vindt hier geen schermafbeeldingen. Het platform is gebouwd voor intern bedrijfsgebruik.',
        },
        text: {
          en: 'Ask me directly if you would like a walkthrough.',
          nl: 'Vraag het me gerust als je een rondleiding wil.',
        },
        contact: true,
      },
    ],
  },

  'keepers-of-conflict': {
    title: ['Keepers of', 'Conflict'],
    lead: {
      en: 'A digital card game in the spirit of Hearthstone. It is our final school project at Howest.',
      nl: 'Een digitale kaartgame in de geest van Hearthstone. Het is ons eindproject aan Howest.',
    },
    beats: [
      {
        id: 'cards',
        staging: 'wide',
        visual: 'cards',
        title: { en: 'Four students, one game', nl: 'Vier studenten, één game' },
        text: {
          en: 'I am a developer in a team of four. The game is our shared work.',
          nl: 'Ik ben developer in een team van vier. De game is ons gedeelde werk.',
        },
      },
      {
        id: 'library',
        staging: 'left',
        visual: 'library',
        title: { en: 'A Unity client with a shared library next to it', nl: 'Een Unity-client met een gedeelde library ernaast' },
        text: { en: 'Both are written in C#.', nl: 'Allebei geschreven in C#.' },
      },
      {
        id: 'blank',
        staging: 'field',
        visual: 'blank',
        title: { en: 'This part is not written yet', nl: 'Dit deel is nog niet geschreven' },
        text: {
          en: 'The game is still in development. This page grows along with it.',
          nl: 'De game is nog in ontwikkeling. Deze pagina groeit mee.',
        },
      },
    ],
    credits: {
      others: { en: 'The team', nl: 'Het team' },
      mine: {
        en: 'Part of the team’s work. My own contributions will be listed here as the project takes shape.',
        nl: 'Een deel van het teamwerk. Mijn eigen bijdragen komen hier naarmate het project vorm krijgt.',
      },
      theirs: {
        en: 'The game as a whole is built by all four of us.',
        nl: 'De game als geheel wordt door ons vier gebouwd.',
      },
    },
  },

  adria: {
    title: ['Adria'],
    lead: {
      en: 'Guests in isolation cannot walk up to a reception desk. Everything they would ask for has to be on a screen in the room.',
      nl: 'Gasten in isolatie kunnen niet naar de receptie stappen. Alles wat ze zouden vragen, moet op een scherm in de kamer staan.',
    },
    beats: [
      {
        id: 'week',
        staging: 'wide',
        visual: 'week',
        title: { en: 'You see the clash before you send it', nl: 'Je ziet de overlap voor je iets verstuurt' },
        text: {
          en: 'I built the weekly planner in the frontend. It finds conflicts in the grid itself, so a guest never has to read an API error.',
          nl: 'Ik bouwde de weekplanner in de frontend. Die vindt conflicten in het raster zelf, zodat een gast geen API-fout te zien krijgt.',
        },
        note: {
          en: 'A small version of the idea, not the app itself. Pick a length and choose a slot.',
          nl: 'Een kleine versie van het idee, niet de app zelf. Kies een duur en daarna een slot.',
        },
      },
      {
        id: 'device',
        staging: 'right',
        visual: 'device',
        title: { en: 'The room still answers without its hardware', nl: 'De kamer antwoordt ook zonder haar hardware' },
        text: {
          en: 'The backend looks for an ESP32 on the network. If there is none, it switches to devices kept in memory, so the app stays usable during development and demos.',
          nl: 'De backend zoekt een ESP32 op het netwerk. Is er geen, dan schakelt hij over op toestellen in het geheugen. Zo blijft de app bruikbaar tijdens ontwikkeling en demo’s.',
        },
      },
      {
        id: 'clocks',
        staging: 'field',
        visual: 'clocks',
        title: { en: 'The browser and the server disagree about the time', nl: 'De browser en de server zijn het oneens over de tijd' },
        text: {
          en: 'I wrote the utilities that line both clocks up, so a meal or an activity is planned at the right moment.',
          nl: 'Ik schreef de hulpfuncties die beide klokken gelijkzetten, zodat een maaltijd of activiteit op het juiste moment gepland staat.',
        },
      },
    ],
    credits: {
      others: { en: 'The team', nl: 'Het team' },
      mine: {
        en: 'Most of the frontend: the views, the weekly planner, time handling, theming and animations. Also targeted fixes in the backend.',
        nl: 'Het grootste deel van de frontend: de views, de weekplanner, tijdafhandeling, theming en animaties. Ook gerichte fixes in de backend.',
      },
      shared: {
        en: 'The ESP32 firmware and hardware, the database design and the scope.',
        nl: 'De ESP32-firmware en hardware, het databaseontwerp en de scope.',
      },
      theirs: {
        en: 'The .NET backend as a whole. I contributed to it, I did not build it alone.',
        nl: 'De .NET-backend als geheel. Ik droeg eraan bij, ik bouwde hem niet alleen.',
      },
    },
  },

  'ghost-haunter-incremental': {
    title: ['Ghost Haunter', 'Incremental'],
    focus: [0.46, 0.4],
    lead: {
      en: 'An incremental game in Roblox, and my way into Lua: a language and a platform I had not used before.',
      nl: 'Een incremental game in Roblox, en mijn manier om Lua te leren: een taal en een platform die ik nog niet gebruikt had.',
    },
    beats: [
      {
        id: 'pacing',
        staging: 'wide',
        visual: 'pacing',
        title: { en: 'The pacing of rewards is the whole design', nl: 'Het tempo van beloningen is het hele ontwerp' },
        text: {
          en: 'Get it wrong and nothing looks broken in the code. A player notices right away.',
          nl: 'Zit het fout, dan zie je dat niet in de code. Een speler merkt het meteen.',
        },
        note: {
          en: 'A sketch of the problem, not a part of the game. Drag to change the wait between rewards.',
          nl: 'Een schets van het probleem, geen deel van de game. Sleep om de tijd tussen beloningen te veranderen.',
        },
      },
      {
        id: 'loop',
        staging: 'left',
        visual: 'loop',
        title: { en: 'The loop is not closed yet', nl: 'De lus is nog niet rond' },
        text: {
          en: 'The game is in early development. I will publish a link once there is something worth playing.',
          nl: 'De game is in vroege ontwikkeling. Ik publiceer een link zodra er iets speelbaars is.',
        },
      },
      {
        id: 'graded',
        staging: 'voice',
        title: {
          en: 'Nothing about this project is graded, so only the result speaks.',
          nl: 'Niets aan dit project wordt beoordeeld, dus enkel het resultaat spreekt.',
        },
        text: {
          en: 'I build it on my own, outside of my courses.',
          nl: 'Ik bouw het alleen, buiten mijn lessen.',
        },
      },
    ],
  },
}

/** A project without a story still gets an opening and its details. */
export function findStory(slug: string, title: string, summary: Localized): Story {
  return stories[slug] ?? { title: [title], lead: summary, beats: [] }
}
