import type { GameInfo, Project } from '@/types/portfolio';
import predictionLeagueImage from '@/assets/game-prediction-league.webp';

export const EMPTY_GAME: GameInfo = {
  show: true,
  about: '',
  howToPlay: [],
  players: '',
  platform: 'Browser',
  playUrl: '',
  landingUrl: '',
  downloadUrl: '',
  downloadNote: '',
  offline: false,
};

const game = (info: Partial<GameInfo>): GameInfo => ({ ...EMPTY_GAME, ...info });

/**
 * Starting details per game, keyed by slug (see gameSlug). Once a project is
 * saved with game details in Admin -> Projects, the saved version is used and
 * the entry here is ignored.
 */
export const GAME_DEFAULTS: Record<string, GameInfo> = {
  'last-drop': game({
    about:
      'A bluffing game about one bottle of juice. Everyone pours in secret at the same time, the fullest cup wins the round, and every drop you pour is gone for the rest of the match.',
    howToPlay: [
      'Create a room and share the four-letter code, or join with a friend’s. Bots can fill the empty seats.',
      'Each round, hold the button to pour into your cup before the timer ends. Nobody can see how much you pour.',
      'The fullest cup wins the round. Everyone loses what they poured, even the losers.',
      'First to 5 rounds wins. Pour too much and you run dry; pour too little and you fall behind.',
    ],
    players: '2 to 6 players',
  }),
  decrypt: game({
    about:
      'A code-breaking duel dressed as a bank vault. You each hide a four-digit code, then take turns guessing until somebody’s vault swings open.',
    howToPlay: [
      'Set a secret four-digit code with no repeated digits.',
      'Take turns guessing your opponent’s code.',
      'A green pin means a right digit in the right place. An amber pin means a right digit in the wrong place.',
      'Use the pins to narrow it down. The first to get four green pins cracks the vault.',
    ],
    players: 'Solo vs computer, or with friends',
  }),
  'dodge-asteroid': game({
    about:
      'An arcade dodging game where playing safe is the slow way to score. Skim past asteroids to build a combo, sweep up star shards, and see how many sectors deep you get.',
    howToPlay: [
      'Move with the mouse, your finger, the arrow keys or WASD.',
      'Skim a rock without touching it to build your combo. The ring around your ship shows the time left to land the next one.',
      'Fly through star shards for points. Your combo multiplies them.',
      'When a lane lights up red, get out of it: a comet is coming.',
      'Everyone gets the same daily run, and your best attempt of the day counts.',
    ],
    players: '1 player',
    downloadNote: 'Open the game and choose Install app. It then plays offline.',
  }),
  gebeta: game({
    about:
      'The traditional Ethiopian and Eritrean mancala game, in English and Amharic. Play the computer, a friend beside you, or someone far away with a room code.',
    howToPlay: [
      'The six pits in the row closest to you are yours. Every pit starts with 4 seeds.',
      'On your turn, pick up all the seeds in one of your pits and drop them one by one around the board.',
      'If your last seed lands in an opponent’s pit and makes it exactly 2 or 3, you capture that pit, and any pits just before it that also hold 2 or 3.',
      'Capture more than 24 of the 48 seeds to win.',
    ],
    players: '1 or 2 players',
    playUrl: 'https://mattathiasa.github.io/gebeta/play/',
    landingUrl: 'https://mattathiasa.github.io/gebeta/',
  }),
  'fan-battle-arena': game({
    about:
      'Music trivia that settles who the real fan is. Pick an artist, then test yourself alone or go head to head on the same questions.',
    howToPlay: [
      'Pick an artist you think you know.',
      'Play solo at the difficulty you choose, or start a battle: a quick match, or a private room with a game code for a friend.',
      'Answer before the timer runs out. Harder questions, faster answers and streaks are worth more.',
      'The highest score at the end wins the battle.',
    ],
    players: 'Solo or 1 vs 1',
  }),
  clashroller: game({
    about:
      'Draft a crew of characters from anime, cartoons and live action, give each one a job, and watch the two crews fight it out.',
    howToPlay: [
      'Roll the dice to decide who picks first.',
      'Take turns drafting until your crew has 10 characters.',
      'Give each character one of the 10 roles. They fight better in the roles that suit them.',
      'Spend action points to swap roles, then watch the battle play out role against role.',
    ],
    players: 'Solo vs computer, or online',
  }),
  'icon-eleven': game({
    about:
      'Fantasy football where the players are anime characters. Build an eleven on a budget, set your tactics, and watch the match play out.',
    howToPlay: [
      'Choose a formation and fill it with characters. The squad budget means you can’t field eleven superstars.',
      'Watch the chemistry score and move the tactics sliders to suit your team.',
      'Lock your lineup and kick off to watch the match.',
      'Sign in to found a club, sign characters with coins, and join a league against other managers.',
    ],
    players: 'Solo, or a league with others',
    offline: true, // the live site lists 0 characters, so no squad can be built
  }),
  'dance-like-david': game({
    about:
      'A dance party game where your phone is the controller. Hold it while you dance, and its motion sensors score every move on the big screen.',
    howToPlay: [
      'Open the big screen on a TV or laptop and pick a song.',
      'Scan the QR code or type the room code on your phone to join.',
      'Hold the phone in your right hand and copy the moves as they come up.',
      'Each move is graded Perfect, Good, OK or Miss. The best total tops the podium.',
    ],
    players: 'Up to 8 players',
    platform: 'Big screen + phones',
    offline: true, // the Vercel deployment answers 500
  }),
  'prediction-league': game({
    about:
      'Predict Premier League scores, earn points for getting close, and beat your friends in a private league.',
    howToPlay: [
      'Sign in with Google and pick an upcoming fixture.',
      'Predict the score. Predictions lock one hour before kickoff.',
      'An exact score earns 5 points, the right result and goal difference 3, and the right result alone 1. Miss a match and you lose a point.',
      'Create a private league and share its 6-character code to play against friends.',
    ],
    players: 'You and your league',
    platform: 'Android',
    downloadUrl: 'https://github.com/Mattathiasa/prediction_league/releases/download/v1.0.0/app-release.apk',
    downloadNote: 'Android APK, version 1.0.0',
  }),
};

// Games that have no entry in Admin -> Projects yet. Adding a project with the
// same name there replaces the entry here.
const EXTRA_GAMES: Project[] = [
  {
    title: 'Prediction League',
    description: 'Predict Premier League scores and compete with friends in private leagues.',
    longDescription: '',
    image: predictionLeagueImage,
    media: [{ url: predictionLeagueImage, device: 'app', aspect: '1/1', fit: 'contain' }],
    tags: ['Flutter', 'Firebase'],
    techStack: ['Flutter', 'Firebase'],
    challenges: '',
    category: ['Games', 'Mobile'],
    github: 'https://github.com/Mattathiasa/prediction_league',
    demo: '',
    order: 1000,
  },
];

/** "Icon Eleven — Anime Fantasy…" / "Fan Battle Arena (Are You…)" -> the name alone. */
export const gameName = (title: string) => title.split(/\s+[—–-]\s+|\s*[:(]/)[0].trim() || title;

export const gameSlug = (title: string) =>
  gameName(title)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');

/** Details for a project: saved in Admin first, then the defaults above. */
export const gameInfoFor = (project: Pick<Project, 'title' | 'game'>): GameInfo | undefined =>
  project.game ? { ...EMPTY_GAME, ...project.game } : GAME_DEFAULTS[gameSlug(project.title)];

export interface GameEntry {
  slug: string;
  name: string;
  about: string;
  playUrl: string;      // empty when there is nothing to open, or it is offline
  project: Project;
  info: GameInfo;
}

/** Every visible project that is a game, best rated first. */
export function toGames(projects: Project[]): GameEntry[] {
  const known = new Set(projects.map((p) => gameSlug(p.title)));
  return [...projects, ...EXTRA_GAMES.filter((p) => !known.has(gameSlug(p.title)))]
    .filter((p) => p.visible !== false)
    .flatMap((project) => {
      const info =
        gameInfoFor(project) ?? (project.category?.includes('Games') ? EMPTY_GAME : undefined);
      if (!info?.show) return [];
      const playUrl = info.playUrl || project.demo || '';
      return [
        {
          slug: gameSlug(project.title),
          name: gameName(project.title),
          about: info.about || project.description,
          // A demo link that only leads to the landing page isn't a play link.
          playUrl: info.offline || playUrl === info.landingUrl ? '' : playUrl,
          project,
          info,
        },
      ];
    })
    .sort(
      (a, b) =>
        Number(a.info.offline) - Number(b.info.offline) ||
        (b.project.rating ?? 0) - (a.project.rating ?? 0) ||
        a.project.order - b.project.order,
    );
}
