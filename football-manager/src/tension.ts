import type { Match } from './game.ts';

/**
 * 4.0: tension-aware match-day commentary.
 * Pure functions of the match, the crowd and a small string hash: the engine's
 * seeded RNG is never touched, nothing is written to the match, and the same
 * inputs always produce the same line. A 0–0 at 80' should read like one. */
export type Mood =
  | 'cagey' | 'goalless' | 'level' | 'chaos'
  | 'cruise' | 'holding' | 'chasing'
  | 'half' | 'rout' | 'thumped' | 'won' | 'lost' | 'drawn';
export type Tension = { mood: Mood; label: string; level: number };
export type KeyMoment = { minute: number; side: 'us' | 'them'; text: string };

const hash = (str: string) => {
  let x = 2166136261;
  for (const ch of str) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b) >>> 0; x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35) >>> 0; x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};

const MOOD_LABEL: Record<Mood, string> = {
  cagey: 'CAGEY',
  goalless: 'GOALLESS AND GRIPPING',
  level: 'IN THE BALANCE',
  chaos: 'PURE CHAOS',
  cruise: 'IN CONTROL',
  holding: 'HANGING ON',
  chasing: 'CHASING THE GAME',
  half: 'HALF-TIME',
  rout: 'A ROUT',
  thumped: 'A THUMPING',
  won: 'JOB DONE',
  lost: 'DEFEAT',
  drawn: 'HONOURS EVEN',
};

/** What kind of afternoon this is, from the scoreline and the clock alone. */
export function moodOf(m: Pick<Match, 'minute' | 'us' | 'them' | 'complete'>): Mood {
  const diff = m.us - m.them, total = m.us + m.them;
  if (m.complete) return diff >= 3 ? 'rout' : diff <= -3 ? 'thumped' : diff > 0 ? 'won' : diff < 0 ? 'lost' : 'drawn';
  if (m.minute === 45) return 'half';
  if (diff === 0) return total === 0 ? (m.minute < 65 ? 'cagey' : 'goalless') : total >= 4 ? 'chaos' : 'level';
  if (diff >= 2) return 'cruise';
  if (diff <= -2) return 'chasing';
  return diff === 1 ? (m.minute >= 70 ? 'holding' : 'cruise') : 'chasing';
}

/** How loud the pulse is, 0–100. Chances bred are tension owed; derbies and expectant crowds add heat. */
export function tension(m: Pick<Match, 'minute' | 'us' | 'them' | 'complete' | 'xgUs' | 'xgThem'>, fans: number, derby: boolean): Tension {
  const mood = moodOf(m);
  let level = 20 + m.minute * 0.5 + (m.us + m.them) * 4;
  if (mood === 'cagey') level = 24 + m.minute * 0.42;
  if (mood === 'goalless') level = 58 + m.minute * 0.35;
  if (mood === 'level') level = 62 + m.minute * 0.2;
  if (mood === 'chaos') level = 92;
  if (mood === 'holding') level = 86;
  if (mood === 'chasing') level = 52 + m.minute * 0.42;
  if (mood === 'cruise') level = 34;
  if (mood === 'half') level = 46 + (m.us + m.them) * 4;
  if (m.complete) level = mood === 'won' || mood === 'rout' ? 18 : mood === 'drawn' ? 42 : 52;
  level += Math.min(12, (m.xgUs + m.xgThem) * 3);
  level += derby ? 6 : 0;
  level += (fans - 55) * 0.12;
  return { mood, label: MOOD_LABEL[mood], level: Math.max(5, Math.min(100, Math.round(level))) };
}

type Pool = { any: string[]; late?: string[] };
const POOLS: Record<Exclude<Mood, 'half'>, Pool> = {
  cagey: {
    any: [
      'No goals yet, but every 50-50 tackle sounds like a verdict.',
      'They’re probing for a weakness the way you test a locked door.',
      'Two teams circling. Whoever blinks first pays for it.',
      'Careful, respectful football. The crowd are humming, not singing.',
      'The ball is doing the talking, and so far it’s only whispering.',
    ],
  },
  goalless: {
    any: [
      'Still no goals, and the crowd can’t decide between hope and heartburn.',
      'No goals, and every long throw now arrives with its own drumroll.',
      'Somebody has to blink, and the clock keeps nominating new candidates.',
      'A goalless draw is writing itself, and nobody here wants to read it.',
    ],
  },
  level: {
    any: [
      'All square, and neither defence is in a sharing mood.',
      'One mistake from either back line and this game tips over.',
      'Level, and both benches are living every second of it.',
      'Tight as a drum and twice as loud.',
    ],
  },
  chaos: {
    any: [
      'This stopped being a football match. It’s a coin flip with a crowd.',
      'The game plan has left the building. The game itself is thriving.',
      'Two teams trading punches like the scoreboard owes them money.',
      'Every attack now looks like it ends in the net.',
    ],
  },
  cruise: {
    any: [
      'One end of this ground has gone very quiet — and it isn’t yours.',
      '{us} are in control, and the opposition are playing chess with missing pieces.',
      'Comfortable. The bench has stopped pacing and started planning.',
      'The football is calm and the points are queuing up politely.',
    ],
  },
  holding: {
    any: [
      'Every clearance gets a standing ovation now.',
      'Hearts in mouths, ball in the box, clock moving like treacle. Hold on!',
      'The lead is one goal wide and the minutes are walking, not running.',
      'The crowd has turned twelfth man, twelfth defender and third goalkeeper.',
    ],
  },
  chasing: {
    any: [
      'A goal down and the game is asking questions. Time to start answering.',
      'Chasing now. The next goal decides which half of the ground breathes.',
      'The deficit is small and the mood is one shove from boiling over.',
    ],
    late: [
      'Still time. Just. Keep the deficit polite and the tempo rude.',
      'Behind late on, and the fans are drafting tomorrow’s angry headline.',
      'The clock has picked a side, and it isn’t yours. Get after it.',
    ],
  },
  rout: {
    any: [
      'A rout. One team, one party, and floodlights that can go home early.',
      'The scoreboard has given up being polite. {us} are putting on a show.',
      'This stopped being a contest somewhere around the hour and became a celebration.',
    ],
  },
  thumped: {
    any: [
      'A heavy one. Close the curtains, delete the footage, regroup on Monday.',
      'The less said the better — which won’t stop anyone saying it.',
      'A dark afternoon. {them} take the points, the praise and the bragging rights.',
    ],
  },
  won: {
    any: [
      'Full-time, and the points are yours. The whistle never sounded so sweet.',
      'Job done. The coach can exhale and the fans can sing.',
      'Three points, and the journey home suddenly feels shorter.',
    ],
  },
  lost: {
    any: [
      'No points today. The fix starts on the training ground.',
      'A defeat that stings, and tomorrow’s back page is already written.',
      'Beaten. The scoreboard is honest, which is the least of today’s problems.',
    ],
  },
  drawn: {
    any: [
      'A point apiece, and nobody is quite sure how to feel about it.',
      'All square at the whistle — a point that answers one question and asks two.',
      'A draw. Both sets of fans are practising the word “fine”.',
    ],
  },
};

const HALF: Record<'level' | 'ahead' | 'behind', string[]> = {
  level: [
    'All square. Nobody in this ground is going in early for tea.',
    'Level at the break — honours even, nerves uneven.',
    'Deadlocked at half-time, and the second half is a whole new argument.',
  ],
  ahead: [
    'Ahead at the break. Now for the hard part: keeping it that way.',
    'A lead at half-time — the best and most fragile kind.',
    'You lead at the break, and the kettle upstairs is already gloating.',
  ],
  behind: [
    'Behind at the break. The dressing room needs a plan, not a speech.',
    'A goal down with forty-five minutes to fix it. Deep breaths.',
    'Behind at half-time, and the second half starts as a rescue mission.',
  ],
};

const DERBY: string[] = [
  'Two kits, one city, zero composure. Glorious, horrible stuff.',
  'You can hear the grudge from the car park.',
  'Local pride is carrying the ball further than anyone’s legs can.',
  'Forget the league table — tonight is for the postcode.',
];

function poolFor(m: Pick<Match, 'minute' | 'us' | 'them'>, mood: Mood): string[] {
  if (mood === 'half') return m.us === m.them ? HALF.level : m.us > m.them ? HALF.ahead : HALF.behind;
  const pool = POOLS[mood];
  return m.minute >= 70 && pool.late ? pool.late : pool.any;
}

/** The commentary line for this exact moment. Hash-keyed, so it is stable for a given
 *  match, crowd and mood — and different enough that passages never repeat themselves. */
export function dramaLine(m: Pick<Match, 'minute' | 'us' | 'them' | 'complete' | 'xgUs' | 'xgThem' | 'opponentId'>, fans: number, derby: boolean, us: string, them: string): string {
  const mood = moodOf(m);
  const base = poolFor(m, mood);
  const lines = derby && !m.complete && mood !== 'half' ? [...base, ...DERBY] : base;
  const key = `${m.opponentId}|${m.minute}|${m.us}-${m.them}|${Math.round(m.xgUs * 10)}-${Math.round(m.xgThem * 10)}|${Math.round(fans / 10)}|${mood}`;
  const line = lines[Math.floor(hash(key) * lines.length)] ?? lines[0] ?? 'The match hangs in the balance.';
  return line.split('{us}').join(us).split('{them}').join(them);
}

/** The freshest goal of the current passage, as a key-moment card. Old news fades;
 *  at full-time the drama line takes over. */
export function keyMoment(m: Pick<Match, 'timeline' | 'minute' | 'complete'>): KeyMoment | null {
  if (m.complete) return null;
  const goals = m.timeline.filter((e) => e.kind === 'goal' && e.side !== 'neutral');
  const last = goals[goals.length - 1];
  if (!last || last.minute <= m.minute - 15) return null;
  return { minute: last.minute, side: last.side as 'us' | 'them', text: last.text };
}
