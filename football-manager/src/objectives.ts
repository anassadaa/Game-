import type { GameState, Match } from './game.ts';

/**
 * 4.0: weekly objectives — one goal a week, judged at full time and paid on the spot.
 * The pick is fixed by a text key (seed · season · week), the same trick the press
 * pool uses: the engine's seeded RNG stream is never touched, so a save always
 * rolls the same goal, the same match, the same season. */
export type ObjectiveId = 'win' | 'clean_sheet' | 'score_two' | 'derby_win';
export type Objective = { season: number; week: number; id: ObjectiveId; ok?: boolean; claimed?: boolean };
export type ObjectiveOutcome = { id: ObjectiveId; ok: boolean; cash: number; trust: number; fans: number; morale: number; headline: string };
export type ObjectiveView = { id: ObjectiveId; title: string; reward: string };

/** The win bonus, in £k. Modest, flat, and booked as prize money. */
export const WIN_BONUS = 120;

const BASE: ObjectiveId[] = ['win', 'clean_sheet', 'score_two'];

const hash = (str: string) => {
  let x = 2166136261;
  for (const ch of str) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b) >>> 0; x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35) >>> 0; x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};

/** Plain-English wording for an objective and its reward. */
export function objectiveText(id: ObjectiveId): { title: string; reward: string } {
  switch (id) {
    case 'win': return { title: 'Win the match', reward: `£${WIN_BONUS}k win bonus` };
    case 'clean_sheet': return { title: 'Keep a clean sheet', reward: 'board trust +2' };
    case 'score_two': return { title: 'Score two or more', reward: 'fan mood +2' };
    case 'derby_win': return { title: 'Win the derby', reward: 'squad morale +3' };
  }
}

/** This week's objective. Same save, same goal — derby weeks add the derby to the pool. */
export function weeklyObjective(s: Pick<GameState, 'seed' | 'season' | 'week'>, derby: boolean): Objective {
  const pool: ObjectiveId[] = derby ? [...BASE, 'derby_win'] : BASE;
  const id = pool[Math.floor(hash(`${s.seed}|objective|${s.season}|${s.week}`) * pool.length)]!;
  return { season: s.season, week: s.week, id };
}

export const isObjectiveId = (v: unknown): v is ObjectiveId =>
  v === 'win' || v === 'clean_sheet' || v === 'score_two' || v === 'derby_win';

/** Shape check for saves. Anything odd is dropped, never fatal. */
export function validObjective(v: unknown): v is Objective {
  const o = v as Objective | undefined;
  return (
    !!o && typeof o === 'object' &&
    Number.isInteger(o.season) && o.season >= 1 && o.season <= 1000 &&
    Number.isInteger(o.week) && o.week >= 0 && o.week <= 17 &&
    isObjectiveId(o.id) &&
    (o.ok === undefined || typeof o.ok === 'boolean') &&
    (o.claimed === undefined || typeof o.claimed === 'boolean')
  );
}

/** Judge a stored objective against a full-time score. Null when there is nothing to
 *  judge: missing fields (old saves) and already-claimed goals never pay, and never pay twice.
 *  Each reward moves only its own dial — the win pays cash, nothing else. */
export function judgeObjective(s: Pick<GameState, 'objective'>, m: Pick<Match, 'us' | 'them'>): ObjectiveOutcome | null {
  const o = s.objective;
  if (!o || o.claimed || !isObjectiveId(o.id)) return null;
  const ok = o.id === 'win' || o.id === 'derby_win' ? m.us > m.them : o.id === 'clean_sheet' ? m.them === 0 : m.us >= 2;
  const t = objectiveText(o.id);
  const pay = ok
    ? o.id === 'win'
      ? { cash: WIN_BONUS, trust: 0, fans: 0, morale: 0, headline: `🎯 Weekly goal met: the win! A £${WIN_BONUS}k bonus is banked.` }
      : o.id === 'clean_sheet'
        ? { cash: 0, trust: 2, fans: 0, morale: 0, headline: '🎯 Weekly goal met: clean sheet. The board’s trust rises (+2).' }
        : o.id === 'score_two'
          ? { cash: 0, trust: 0, fans: 2, morale: 0, headline: '🎯 Weekly goal met: goals a-plenty. The terraces approve (+2 fan mood).' }
          : { cash: 0, trust: 0, fans: 0, morale: 3, headline: '🎯 Weekly goal met: the derby is ours! Dressing-room morale +3.' }
    : { cash: 0, trust: 0, fans: 0, morale: 0, headline: `🎯 Weekly goal slipped: ${t.title.toLowerCase()}. Another one lands next week.` };
  return { id: o.id, ok, ...pay };
}

/** What the Home card shows about this week's goal. Null once claimed or stale. */
export function objectiveView(s: Pick<GameState, 'season' | 'week' | 'objective'>): ObjectiveView | null {
  const o = s.objective;
  if (!o || o.claimed || o.season !== s.season || o.week !== s.week || !isObjectiveId(o.id)) return null;
  const t = objectiveText(o.id);
  return { id: o.id, title: t.title, reward: t.reward };
}
