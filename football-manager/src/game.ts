import { oneKeeper } from './cards.ts';
import { LOCK_WEEKS, ROLE_RANK, loanStance, type LoanOffer, buyerStance, dealLocked, dealOf, nextRound, nowWeek, pruneDeals, sellerStance, setDeal, termsStance, towards, unlockStale } from './negotiation.ts';
import { offerRenewal, renewalPlan, wageDemand } from './contracts.ts';
import { aiInjuriesWeek, resetSquadRefs, squadClub, squadDelta } from './aisquads.ts';
import { cornerConv } from './setpieces.ts';
import { repairSlots, slotPeek } from './positions.ts';
import { initValues, targetValue, valuesWeek } from './value.ts';
import { fixNames, genName, regionFor } from './names.ts';
import { aiLeagueMatch, archiveStats, ensureStats, ourLeagueMatch, squadsByClub } from './leaguestats.ts';
import type { LeagueStats, StatArchive } from './leaguestats.ts';
import type { Slot } from './positions.ts';
import { passage, reason, segmentStats, shotStat } from './narrate.ts';
import { INTAKE_WEEK, youthIntake } from './youth.ts';
import { type Difficulty, isDifficulty, level, adaptive } from './difficulty.ts';
import { sharpness, weeklyTraining } from './training.ts';
import type { TrainingReport } from './training.ts';
import { facilities, facilitiesWeek } from './facilities.ts';
import type { Facilities } from './facilities.ts';
import { dressingWeek } from './dressing.ts';
import { addTrophy, seasonAwards } from './stats.ts';
import type { Award, Trophy } from './stats.ts';
import { agentFee, ffpSeason, ffpSpend, releaseClause, saleIncome, sellOnReceipt } from './finance.ts';
import type { Ffp, SellOn, Ledger } from './finance.ts';
import { refreshWageBudget } from './budget.ts';
import { fanSwing, homeGate } from './tickets.ts';
import { commercialWeekly, paySponsor, settleSponsor, sponsorSeasonTurn } from './sponsors.ts';
import { checkAchievements, noteMatch, seasonRecords } from './records.ts';
import { induct } from './hof.ts';
import { fanEffects, fanNote, fanWeek } from './fans.ts';
import { isDerby, noteDerby } from './derby.ts';
import { judgeObjective, validObjective, weeklyObjective } from './objectives.ts';
import { judgeScenario } from './scenario.ts';
import { managerWeek, voteRisk } from './managers.ts';
import { delegateSelect, delegateWeek, delegated } from './delegate.ts';
import { investorWeek } from './investors.ts';
import { migratePay, walletWeek, dividendSeason, salaryReview, moveWallet, myStake, sharePrice, wallet } from './wallet.ts';
import { investmentWeek, leaveInvestmentJob, joinInvestmentJob, investmentStrength, investmentTransferBlock, investmentTransferPayment, makeTransfer } from './investments.ts';
import type { WageBudget } from './budget.ts';
import { book, closeLedger, ledger, seasonPayout, sync, weekNet } from './finance.ts';
import { developRival, retires, spawnRegen } from './regens.ts';
import type { Retiree } from './regens.ts';
import { jobsWeek, repSacked, repSeason, reputation, reputationOffers, stature } from './jobs.ts';
import type { Vacancy } from './jobs.ts';
import { scoutsWeek } from './scouts.ts';
import { loansReturn, loansWeek } from './loans.ts';
import { fillXI, topUpBench } from './lineup.ts';
import { buildReview, recordResult, type Result, type SeasonReview } from './fixtures.ts';
import { shoutEffect, type ShoutId } from './shouts.ts';
import { captainWeek, formSwing, hidden, leaderEdge, ppmEffect, revealWeek } from './traits.ts';
import { dropSuspended, matchCards, resetCards, settleCards, type Card } from './cards.ts';
import { recordTrend, type TrendPoint } from './trends.ts';
import { injuryWeek, matchInjuries, migrateInjuries } from './injuries.ts';
import { midweekLoad } from './calendar.ts';
import { roomWeek } from './room.ts';
import { familiarityWeek, rememberShape } from './familiarity.ts';
import { abilityRange, askWeek, potentialRange } from './scoutrange.ts';
import { migrateTrust, trustWeek } from './trust.ts';
import { spawnPotential, weeklyGrowth, reviewCeiling, prospectBoost, migratePotential } from './potential.ts';
import { adjustPlan, clubPlan, philosophyOf, planLine, planMatch } from './aitactics.ts';
import { aiSubs, kickOff, oppFatigue, restoreXI } from './subs.ts';
import { agentsWeek, release, signFreeAgent, type AgentMsg } from './agents.ts';
import { agreedFor, completeAgreedDeals, weeksToWindow, windowStatus, windowWeekText, type AgreedDeal } from './agreed.ts';
import { coachBoost, dofDiscount, refreshStaffMarket, staffSeason, staffWeek } from './staff.ts';
import type { Staff } from './staff.ts';
import type { Scout, ScoutReport } from './scouts.ts';
import { recordRatings } from './highlights.ts';
import { FORMATIONS, INSTRUCTIONS, LINES, PASSING, ROLES, WIDTHS, scoutReport, setPieceTaker, tacticProfile } from './tactics.ts';
import type { DeepTactics } from './tactics.ts';
import { EURO_QUOTA, LEAGUES, PYRAMID, WORLD, pyramidOf, starsFor, league, sameCountry } from './world.ts';
export type Position = 'GK' | 'DF' | 'MF' | 'FW';
export type Mentality = 'cautious' | 'balanced' | 'attacking';
export type Press = 'low' | 'normal' | 'high';
export type Tempo = 'patient' | 'normal' | 'quick';
export type Formation = '4-3-3' | '4-2-3-1' | '4-4-2' | '3-5-2' | '5-3-2' | '4-1-4-1' | '3-4-3';
export type Training =
  'balanced' | 'fitness' | 'attack' | 'defence' | 'bonding';
export type Tab = 'home' | 'squad' | 'tactics' | 'transfers' | 'recruitment' | 'finance' | 'club';
export type Tactics = {
  formation: Formation;
  mentality: Mentality;
  press: Press;
  tempo: Tempo;
} & DeepTactics;
export type Player = {
  /** 3.1: when and for how much we signed him (blocks instant free-agent flips). */
  boughtAt?: { s: number; w: number; paid: number };
  id: string;
  name: string;
  age: number;
  position: Position;
  rating: number;
  potential: number;
  fitness: number;
  morale: number;
  wage: number;
  price: number;
  clubId: string;
  starting: boolean;
  goals: number;
  assists: number;
  academyGraduate?: boolean;
  slot?: import('./positions.ts').Slot;
  foot?: import('./positions.ts').Foot;
  injured?: number;
  injury?: { type: string; total: number; week?: number; fresh?: boolean };
  injuries?: number;
  yellows?: number;
  reds?: number;
  suspended?: number;
  rushed?: number;
  attrs?: Attrs;
  personality?: Personality;
  contract?: number;
  clause?: number;
  sellOn?: { clubId: string; pct: number };
  regenOf?: string;
  peak?: number;
  loan?: boolean;
  counter?: number;
  listed?: boolean;
  released?: boolean;
  loanListed?: boolean;
  loanClub?: string;
  apps?: number;
  ratingSum?: number;
  motm?: number;
  wonderkid?: boolean;
  focus?: AttrKey;
  retrain?: { to: Position; progress: number };
  sharp?: number;
  unhappy?: string;
  promise?: { weeks: number; kept: number };
  mentor?: string;
  careerGoals?: number;
  careerApps?: number;
  known?: boolean;
  peakAge?: number;
  bloom?: number;
  boosted?: boolean;
  potTrend?: -1 | 0 | 1;
};
export type Instalment = { name: string; amount: number; weeks: number; clubId?: string; remaining?: number };
export const ATTRS = ['pace', 'shooting', 'passing', 'defending', 'stamina', 'mental', 'goalkeeping'] as const;
export type AttrKey = (typeof ATTRS)[number];
export type Attrs = Record<AttrKey, number>;
export const PERSONALITIES = ['Professional', 'Ambitious', 'Loyal', 'Temperamental', 'Leader', 'Easy-going'] as const;
export type Personality = (typeof PERSONALITIES)[number];
const PROFILE: Record<Position, Record<AttrKey, number>> = {
  GK: { pace: -14, shooting: -22, passing: -6, defending: 2, stamina: -4, mental: 6, goalkeeping: 14 },
  DF: { pace: 0, shooting: -12, passing: -2, defending: 10, stamina: 4, mental: 3, goalkeeping: -30 },
  MF: { pace: 1, shooting: 0, passing: 9, defending: -2, stamina: 6, mental: 4, goalkeeping: -30 },
  FW: { pace: 7, shooting: 10, passing: 1, defending: -14, stamina: 1, mental: 0, goalkeeping: -30 },
};
function hash(str: string) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}
/** Attribute offsets are stored relative to overall, so overall growth lifts every skill. */
export function ensureProfile(p: Player) {
  let h = hash(p.id + p.name);
  const rnd = () => ((h = (Math.imul(1664525, h) + 1013904223) >>> 0) / 4294967296);
  if (!p.attrs) {
    const a = {} as Attrs;
    for (const k of ATTRS) a[k] = Math.round(PROFILE[p.position][k] + (rnd() - 0.5) * 12) + 0;
    p.attrs = a;
  }
  if (p.contract === undefined) p.contract = 1 + Math.floor(rnd() * 4);
  if (!p.personality) p.personality = PERSONALITIES[Math.floor(rnd() * PERSONALITIES.length)]!;
}
export function attributes(p: Player): Attrs {
  ensureProfile(p);
  const out = {} as Attrs;
  for (const k of ATTRS) out[k] = Math.max(1, Math.min(99, p.rating + p.attrs![k]));
  return out;
}
export const potentialStars = (p: Pick<Player, 'potential'>) =>
  Math.max(0.5, Math.min(5, Math.round(((p.potential - 40) / 50) * 10) / 2));
export type Club = {
  id: string;
  name: string;
  short: string;
  color: string;
  division: number;
  rating: number;
  style: Mentality;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  points: number;
  form: string[];
};
export type Story = {
  id: string;
  title: string;
  body: string;
  options: [string, string];
  resolved: boolean;
  outcome?: string;
};
export type MatchEvent = {
  minute: number;
  text: string;
  side: 'us' | 'them' | 'neutral';
  kind: 'goal' | 'chance' | 'note';
  playerId?: string;
};
export type Match = {
  minute: number;
  opponentId: string;
  home: boolean;
  us: number;
  them: number;
  xgUs: number;
  xgThem: number;
  timeline: MatchEvent[];
  complete: boolean;
  ratings?: Record<string, number>;
  motm?: string;
  talks?: number[];
  pressDone?: boolean;
  subs?: { off: string; on: string; minute: number }[];
  windows?: number[];
  oppSubs?: number;
  played?: string[];
  xi0?: string[];
  lineup0?: string[];
  bench0?: string[];
  down?: string[];
  cards?: Card[];
  shout?: { id: ShoutId; at: number };
  redThem?: number;
  yellowThem?: number;
  stats?: import('./narrate.ts').MatchStats;
  oppPlan?: import('./aitactics.ts').Plan;
  ourPlan?: import('./aitactics.ts').Plan;
};
export type CareerRecord = {
  season: number;
  division: number;
  position: number;
  points: number;
  outcome: string;
};
export type GameState = {
  /** 3.9: open transfer/terms/loan/sale talks (negotiation.ts). */
  deals?: Record<string, import('./negotiation.ts').Deal>;
  /** 3.9: open contract renewal talks by player id. */
  renewTalks?: Record<string, import('./contracts.ts').Talks>;
  version: 2;
  seed: number;
  season: number;
  week: number;
  clubId: string;
  clubs: Club[];
  players: Player[];
  market: Player[];
  tactics: Tactics;
  training: Training;
  budget: number;
  trust: number;
  trustLog?: import('./trust.ts').TrustLog;
  trustV?: number;
  wasOverdrawn?: boolean;
  /** 3.2: absolute week of the last failed no-confidence motion (owner/chairman); motions cool down for 6 weeks. */
  noConfAt?: number;
  fans: number;
  academy: number;
  scouting: number;
  inbox: Story | null;
  match: Match | null;
  history: CareerRecord[];
  headlines: string[];
  ledger?: Ledger;
  wageBudget?: WageBudget;
  captain?: string;
  vice?: string;
  careerWins: number;
  careerGames: number;
  lastStory: string;
  instalments?: Instalment[];
  mgrBook?: { season: number; wages: number; comp: number; fees: number; feesAll: number };
  rivals?: Player[];
  squadRef?: Record<string, number>;
  cupRotate?: boolean;
  familiar?: Record<string, number>;
  boardAsk?: import('./scoutrange.ts').BoardAsk;
  tacticSets?: import('./tacticsets.ts').TacticSet[];
  bids?: Bid[];
  /** 3.10: deals agreed outside a window; they complete or lapse when it opens (agreed.ts). */
  agreed?: AgreedDeal[];
  news?: string[];
  /** 2.6 charts: weekly income/wage snapshots and squad value history. */
  trend?: TrendPoint[];
  valueHist?: Record<string, number[]>;
  board?: Board;
  offers?: string[];
  sacked?: boolean;
  difficulty?: Difficulty;
  results?: Result[];
  review?: SeasonReview;
  cup?: Cup;
  euro?: Cup;
  lcup?: Cup;
  euro2?: Cup;
  youth?: Player[];
  drills?: string[];
  trainingReport?: TrainingReport;
  facilities?: Facilities;
  harmony?: number;
  drama?: string;
  trophies?: Trophy[];
  awards?: Award[];
  scouts?: Scout[];
  staff?: Staff[];
  staffMarket?: Staff[];
  ffp?: Ffp;
  sellOns?: SellOn[];
  embargo?: boolean;
  retired?: Retiree[];
  reputation?: number;
  agentMsgs?: AgentMsg[];
  loansOut?: Player[];
  /** 3.4: market-value model version; set once values are on the dynamic model. */
  valueModel?: number;
  /** 3.5: this season's league stats for every player (AI games are simulated per player). */
  lstats?: LeagueStats;
  /** 3.5: top-20 leaderboards of the last 3 seasons. */
  lstatsHist?: StatArchive[];
  lineup?: string[];
  bench?: string[];
  autoSubs?: boolean;
  medNews?: { week: number; text: string }[];
  vacancies?: Vacancy[];
  applied?: string[];
  approaches?: { clubId: string; season: number; week: number }[];
  resigned?: boolean;
  scoutReports?: ScoutReport[];
  tickets?: import('./tickets.ts').Tickets;
  sponsor?: import('./sponsors.ts').Sponsor;
  records?: import('./records.ts').Records;
  achievements?: import('./records.ts').Unlocked[];
  hof?: import('./hof.ts').Legend[];
  fanLog?: import('./fans.ts').FanLog;
  derby?: import('./derby.ts').DerbyLog;
  prePress?: { season: number; week: number; tone: number };
  /** 4.0: this week's team objective, judged and paid at full time (objectives.ts). */
  objective?: import('./objectives.ts').Objective;
  scenario?: import('./scenario.ts').Scenario;
  meeting?: import('./meeting.ts').Meeting;
  mode?: 'manager' | 'director' | 'chairman' | 'owner';
  hiredManager?: import('./managers.ts').HiredManager;
  /** 2.9: the hired manager's budget, approval line, pending request and decision log. */
  mgr?: import('./delegate.ts').MgrPlan;
  hires?: number;
  investor?: import('./investors.ts').Investor;
  wallet?: import('./wallet.ts').Wallet;
  investments?: import('./investments.ts').InvestmentState;
};
export type Cup = { season: number; round: number; alive: string[]; log: string[]; winners: { season: number; clubId: string }[]; wins: number };
export type Board = { target: number; objective: string; warnings: number };
export type Bid = { id: string; playerId: string; clubId: string; fee: number };

const POSITIONS: Position[] = [
  'GK',
  'DF',
  'DF',
  'DF',
  'DF',
  'MF',
  'MF',
  'MF',
  'FW',
  'FW',
  'FW',
  'GK',
  'DF',
  'DF',
  'MF',
  'MF',
  'FW',
  'FW',
];
const STORY_TEMPLATES = [
  {
    id: 'captain',
    title: 'The captain wants a word',
    body: 'The dressing room is restless after a heavy training week. Your captain suggests a lighter session and a team dinner.',
    options: ['Back the captain', 'Keep standards high'] as [string, string],
    outcomes: [
      'The squad feels heard. Morale rises, but sharpness dips.',
      'Standards hold. The board approves, but morale takes a hit.',
    ],
  },
  {
    id: 'sponsor',
    title: 'A sponsor at the door',
    body: 'A local business offers immediate cash if the club hosts a public event before the next fixture.',
    options: ['Host the event', 'Protect preparation'] as [string, string],
    outcomes: [
      'The club earns a welcome boost; tired legs are the price.',
      'The squad gets a quiet week. The sponsor walks away.',
    ],
  },
  {
    id: 'prospect',
    title: 'The academy call',
    body: 'Your youth coach wants one prospect in first-team training. It could accelerate their growth, at the cost of a focused tactical session.',
    options: ['Bring them in', 'Keep the usual plan'] as [string, string],
    outcomes: [
      'A young player gains confidence and learns quickly.',
      'The senior squad keeps its rhythm.',
    ],
  },
  {
    id: 'media',
    title: 'Pressure from the press',
    body: 'A reporter asks whether the board is being too cautious with the transfer budget. Your answer will be on tomorrow’s back page.',
    options: ['Demand ambition', 'Defend the board'] as [string, string],
    outcomes: [
      'Supporters cheer, but the board dislikes the challenge.',
      'The board appreciates your loyalty; supporters want more.',
    ],
  },
  {
    id: 'rival',
    title: 'A rival’s mind game',
    body: 'The opposition coach calls your football predictable. There is a chance to change the message before matchday.',
    options: ['Fire up the squad', 'Ignore the noise'] as [string, string],
    outcomes: [
      'The players are ready to prove a point.',
      'A calm dressing room keeps its energy.',
    ],
  },
  {
    id: 'community',
    title: 'A town behind its club',
    body: 'The supporters’ trust asks the squad to visit a local school. It takes time but brings the club closer to its people.',
    options: ['Make the visit', 'Focus on football'] as [string, string],
    outcomes: [
      'The stands feel louder this week.',
      'Preparation stays focused, but some fans are disappointed.',
    ],
  },
  {
    id: 'physio',
    title: 'The physio’s warning',
    body: 'Your medical team thinks the squad is carrying too much fatigue. A recovery day could mean less sharpness on the ball.',
    options: ['Prioritise recovery', 'Train through it'] as [string, string],
    outcomes: [
      'Tired players recover and the injury risk eases.',
      'The session is intense. A few players feel the strain.',
    ],
  },
  {
    id: 'agent',
    title: 'An agent in the tunnel',
    body: 'An agent offers inside reports on an overlooked player. The information costs money but could help recruitment.',
    options: ['Buy the reports', 'Trust your scouts'] as [string, string],
    outcomes: [
      'Your scouting network gains a useful lead.',
      'Your budget stays intact.',
    ],
  },
  {
    id: 'ownership',
    title: 'A message from upstairs',
    body: 'The board wants a clear statement of intent. Is this a season for results now or building the next generation?',
    options: ['Promise results', 'Build for tomorrow'] as [string, string],
    outcomes: [
      'The board expects more, and the squad feels the urgency.',
      'The academy receives support, while immediate patience wears thin.',
    ],
  },
  {
    id: 'supporters',
    title: 'The travelling end',
    body: 'Supporters plan a costly away-day display. A modest club contribution could lift spirits.',
    options: ['Help fund it', 'Save every penny'] as [string, string],
    outcomes: ['The bond with supporters grows.', 'The budget stays healthy.'],
  },
];
export const storyIds = STORY_TEMPLATES.map((t) => t.id);
export const clamp = (n: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, Math.round(n)));
// Rival players are flat records (their nested attrs are never mutated), so a shallow copy is enough and keeps phones fast.
export const copy = (s: GameState): GameState => {
  const b = structuredClone({ ...s, rivals: undefined }) as GameState;
  if (s.rivals) b.rivals = s.rivals.map((p) => ({ ...p }));
  else delete b.rivals;
  return b;
};
export function next(s: GameState): number {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
export function int(s: GameState, min: number, max: number) {
  return min + Math.floor(next(s) * (max - min + 1));
}
export function pick<T>(s: GameState, arr: T[]): T {
  return arr[Math.floor(next(s) * arr.length)]!;
}
export function makePlayer(
  s: GameState,
  clubId: string,
  i: number,
  position: Position,
  base: number,
  academyGraduate = false,
): Player {
  const rating = clamp(base + int(s, -9, 8), 35, 88),
    age = academyGraduate ? 17 + int(s, 0, 2) : 18 + int(s, 0, 15);
  const id = `p${s.season}-${s.week}-${i}-${s.seed}`;
  const clubRating = s.clubs.find((c) => c.id === clubId)?.rating ?? 70;
  const leagueLevel = clamp(Math.round((88 - clubRating) / 8) + 1, 1, 5);
  void int(s, 3, academyGraduate ? 22 : 15);
  const player: Player = {
    id,
    name: uniqueName(s, clubId, `p${s.season}-${s.week}-${i}-${s.seed}-${clubId}-${s.players.length + s.market.length + (s.rivals?.length ?? 0)}`),
    age,
    position,
    rating,
    potential: spawnPotential({ id, rating, age, position, academy: academyGraduate ? s.academy : 0, leagueLevel }),
    fitness: int(s, 78, 100),
    morale: int(s, 60, 85),
    wage: Math.max(2, Math.round(rating / 8)),
    price: priceFor(rating, age),
    clubId,
    starting: i < 11,
    goals: 0,
    assists: 0,
    academyGraduate,
  };
  Object.assign(player, migratePotential(player));
  ensureProfile(player);
  return player;
}
function uniqueName(s: GameState, clubId: string, key: string): string {
  // 3.6: big, region-flavoured pools (names.ts); hash-based, globally unique, no numeric suffixes.
  const used = new Set([...s.players, ...s.market, ...(s.rivals ?? []), ...(s.youth ?? []), ...(s.loansOut ?? [])].map((p) => p.name));
  const div = s.clubs?.find((c) => c.id === clubId)?.division;
  return genName(s.seed, key, regionFor(LEAGUES.find((l) => l.division === div)?.country, key), used);
}
export function migrate(s: GameState): GameState {
  const v = s as unknown as { version: number };
  if (v.version === 1) v.version = 2;
  s.instalments ??= [];
  [...s.players, ...s.market].forEach((p) => { ensureProfile(p); repairSlots(p); });
  s.bids ??= [];
  s.agreed ??= []; // 3.10: old saves load fine without agreed deals
  s.news ??= [];
  if (!s.rivals) makeRivals(s);
  [...s.players, ...s.market, ...(s.rivals ?? []), ...(s.youth ?? [])].forEach((p) => Object.assign(p, migratePotential(p)));
  s.board ??= boardTarget(s);
  // 4.0: old saves get this week's goal; a damaged or stale one is replaced, never fatal.
  const obj = s.objective;
  if (!validObjective(obj) || obj.season !== s.season || obj.week !== s.week) {
    let derby = false;
    try { derby = isDerby(s, opponent(s).id); } catch { /* half-built saves: fall back to a normal goal */ }
    s.objective = weeklyObjective(s, derby);
  }
  migrateTrust(s);
  migratePay(s);
  s.offers ??= [];
  s.sacked ??= false;
  if (!isDifficulty(s.difficulty)) s.difficulty = 'medium';
  s.results ??= [];
  ledger(s);
  s.reputation ??= reputation(s);
  s.vacancies ??= [];
  migrateInjuries(s);
  s.agentMsgs ??= [];
  if (!s.staffMarket) refreshStaffMarket(s);
  // New divisions added after this save was made: bring their clubs and squads in.
  WORLD.forEach((w, i) => {
    if (s.clubs.some((c) => c.id === w.id)) return;
    const c = worldClub(w, i);
    s.clubs.push(c);
    rivalsFor(s, c);
  });
  s.cup ??= newCup(s, []);
  if (!validCup(s.lcup, s)) s.lcup = newLeagueCup(s, []);
  s.euro ??= newEuro(s, true);
  if (!validCup(s.euro2, s)) s.euro2 = newEuro2(s, true, s.euro.alive);
  s.youth ??= [];
  s.drills ??= [];
  facilities(s);
  if (!s.bench) topUpBench(s);
  ensureStats(s);
  fixNames(s, (id) => { const d = s.clubs.find((c) => c.id === id)?.division; return LEAGUES.find((l) => l.division === d)?.country; }); // 3.6: no more "Theo Kerr 6"
  if (!s.valueModel) initValues(s); // 3.4: old saves move onto the dynamic value model once
  return s;
}
function story(s: GameState): Story {
  const choices = STORY_TEMPLATES.filter((x) => x.id !== s.lastStory);
  const template = pick(s, choices);
  s.lastStory = template.id;
  return {
    id: template.id,
    title: template.title,
    body: template.body,
    options: template.options,
    resolved: false,
  };
}
function refreshMarket(s: GameState) {
  const kept = s.market.filter((p) => p.released).slice(-12);
  s.market = [];
  for (let i = 0; i < 8; i++)
    s.market.push(
      makePlayer(
        s,
        'market',
        i,
        pick(s, POSITIONS),
        Math.max(49, (s.clubs.find((c) => c.id === s.clubId)?.rating ?? 60) - 12) + s.scouting * 2 + int(s, -4, 12),
      ),
    );
  s.market.forEach((p) => {
    p.starting = false;
    next(s); // keep the RNG stream stable; the asking value now comes from the value model
    p.price = targetValue(s, p);
  });
  s.market.push(...kept);
}
export const DEFAULT_CLUB = 'wrexham';
const STYLES: Mentality[] = ['attacking', 'balanced', 'cautious'];
function worldClub(w: (typeof WORLD)[number], i: number): Club {
  const styles = STYLES;
  return {
    id: w.id,
    name: w.name,
    short: w.name.split(' ').slice(-1)[0]!,
    color: w.color,
    division: w.division,
    rating: w.rating,
    style: styles[i % 3]!,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    gf: 0,
    ga: 0,
    points: 0,
    form: [],
  };
}
export function newGame(
  seed = Date.now() >>> 0,
  clubId = DEFAULT_CLUB,
  startRep?: number | null,
  difficulty: Difficulty = 'medium',
): GameState {
  const clubs = WORLD.map((w, i) => worldClub(w, i));
  if (!clubs.some((c) => c.id === clubId)) clubId = DEFAULT_CLUB;
  const s: GameState = {
    version: 2,
    seed: seed >>> 0,
    season: 1,
    week: 0,
    clubId,
    clubs,
    players: [],
    market: [],
    tactics: {
      formation: '4-3-3',
      mentality: 'balanced',
      press: 'normal',
      tempo: 'normal',
    },
    training: 'balanced',
    budget: 2800,
    trust: 65,
    trustV: 1,
    fans: 62,
    academy: 1,
    scouting: 1,
    inbox: null,
    match: null,
    history: [],
    headlines: ['A new era begins. The board hands you the keys.'],
    careerWins: 0,
    careerGames: 0,
    lastStory: '',
    instalments: [],
    bids: [],
    agreed: [],
    news: [],
    difficulty: isDifficulty(difficulty) ? difficulty : 'medium',
    results: [],
  };
  const me = clubs.find((c) => c.id === clubId)!;
  s.budget = Math.round(2800 * Math.max(0.8, 1 + (me.rating - 60) / 12) * level(s).money);
  POSITIONS.forEach((pos, i) => s.players.push(makePlayer(s, clubId, i, pos, me.rating - 6)));
  applyStars(s, me, s.players);
  refreshMarket(s);
  s.inbox = story(s);
  makeRivals(s);
  s.board = boardTarget(s);
  s.objective = weeklyObjective(s, isDerby(s, opponent(s).id)); // week 0 gets a goal too
  s.offers = [];
  s.sacked = false;
  s.reputation = startRep == null ? clamp(stature(me) - 5) : clamp(startRep);
  s.vacancies = [];
  s.agentMsgs = [];
  refreshStaffMarket(s);
  s.cup = newCup(s, []);
  s.lcup = newLeagueCup(s, []);
  s.euro = newEuro(s, true);
  s.euro2 = newEuro2(s, true, s.euro.alive);
  s.youth = [];
  s.drills = [];
  facilities(s);
  topUpBench(s);
  ledger(s);
  refreshWageBudget(s);
  initValues(s);
  ensureStats(s);
  fixNames(s, (id) => { const d = s.clubs.find((c) => c.id === id)?.division; return LEAGUES.find((l) => l.division === d)?.country; }); // curated squads list a few stars twice
  const wb = s.wageBudget!.limit, bill = s.players.filter((p) => p.clubId === s.clubId).reduce((a, p) => a + (p.wage || 0), 0);
  s.headlines = [`📋 Board: your wage budget is £${wb}k/week (current bill £${bill}k). We honour the squad you inherited this season; from next season it follows the club's profit and loss.`, ...s.headlines].slice(0, 6);
  return s;
}
export function club(s: GameState) {
  return s.clubs.find((c) => c.id === s.clubId)!;
}
export function opponent(s: GameState) {
  const pairs = roundPairs(
    s.clubs.filter((c) => c.division === club(s).division).map((c) => c.id),
    s.week,
  );
  const pair = pairs.find((p) => p.includes(s.clubId))!;
  return s.clubs.find((c) => c.id === pair.find((id) => id !== s.clubId))!;
}
export function homeFixture(s: GameState) {
  const pair = roundPairs(
    s.clubs.filter((c) => c.division === club(s).division).map((c) => c.id),
    s.week,
  ).find((p) => p.includes(s.clubId))!;
  return pair[0] === s.clubId;
}
export function roundPairs(ids: string[], week: number): [string, string][] {
  const n = ids.length - (ids.length % 2),
    rounds = n - 1;
  const rotation = ids.slice(0, n);
  for (let r = 0; r < week % rounds; r++) rotation.splice(1, 0, rotation.pop()!);
  const pairs: Array<[string, string]> = [];
  for (let i = 0; i < n / 2; i++) {
    const a = rotation[i]!,
      b = rotation[n - 1 - i]!;
    pairs.push(week < rounds ? (i % 2 ? [b, a] : [a, b]) : i % 2 ? [a, b] : [b, a]);
  }
  return pairs;
}
export function standings(s: GameState): Club[] {
  return [...s.clubs].sort(
    (a, b) =>
      a.division - b.division ||
      b.points - a.points ||
      b.gf - b.ga - (a.gf - a.ga) ||
      b.gf - a.gf ||
      a.name.localeCompare(b.name),
  );
}
export function setTactics(s: GameState, patch: Partial<Tactics>): GameState {
  const valid: Record<string, readonly unknown[]> = {
    formation: FORMATIONS,
    width: WIDTHS,
    line: LINES,
    passing: PASSING,
    counter: [true, false],
    mentality: ['cautious', 'balanced', 'attacking'],
    press: ['low', 'normal', 'high'],
    tempo: ['patient', 'normal', 'quick'],
  };
  if (
    s.match?.complete ||
    Object.entries(patch).some(
      ([key, value]) =>
        !valid[key]?.includes(value),
    )
  )
    return s;
  const b = copy(s);
  if (patch.formation && patch.formation !== b.tactics.formation) rememberShape(b);
  b.tactics = { ...b.tactics, ...patch };
  return b;
}
/** Pick a role / individual instruction for a player, or a set-piece taker. */
export function setPlayerTactic(s: GameState, id: string, patch: { role?: string; instr?: string; taker?: 'pens' | 'corners' | 'freekicks' }): GameState {
  const p = s.players.find((x) => x.id === id && x.clubId === s.clubId);
  if (!p || s.match?.complete) return s;
  if (patch.role && !ROLES[p.position][patch.role]) return s;
  if (patch.instr && !(INSTRUCTIONS as readonly string[]).includes(patch.instr)) return s;
  const b = copy(s);
  if (patch.role) b.tactics.roles = { ...b.tactics.roles, [id]: patch.role };
  if (patch.instr) b.tactics.instr = { ...b.tactics.instr, [id]: patch.instr as DeepTactics['instr'] extends Record<string, infer I> | undefined ? I : never };
  if (patch.taker) b.tactics[patch.taker] = id;
  return b;
}
export function applyScoutSuggestion(s: GameState): GameState {
  const r = scoutReport(s, opponent(s));
  return setTactics(s, { formation: r.suggestion.formation as Formation, width: r.suggestion.width, line: r.suggestion.line, counter: r.suggestion.counter });
}
export function setTraining(s: GameState, focus: Training): GameState {
  if (
    s.match ||
    !['balanced', 'fitness', 'attack', 'defence', 'bonding'].includes(focus)
  )
    return s;
  const b = copy(s);
  b.training = focus;
  return b;
}
export function toggleStarter(s: GameState, id: string): GameState {
  if (s.match) return s;
  const target = s.players.find(
    (p) => p.id === id && p.clubId === s.clubId && !p.starting,
  );
  if (!target || target.injured) return s;
  const starters = s.players.filter((p) => p.clubId === s.clubId && p.starting);
  const toReplace =
    starters
      .filter((p) => p.position === target.position)
      .sort(
        (a, b) =>
          Number(!!b.injured) - Number(!!a.injured) || a.rating - b.rating,
      )[0] ??
    starters
      .filter((p) => p.position !== 'GK')
      .sort(
        (a, b) =>
          Number(!!b.injured) - Number(!!a.injured) || a.rating - b.rating,
      )[0];
  if (!toReplace || (target.position !== 'GK' && toReplace.position === 'GK'))
    return s;
  const b = copy(s);
  b.players.find((p) => p.id === id)!.starting = true;
  b.players.find((p) => p.id === toReplace.id)!.starting = false;
  return b;
}
export function chooseEvent(s: GameState, choice: 0 | 1): GameState {
  if (
    !s.inbox ||
    s.inbox.resolved ||
    ![0, 1].includes(choice) ||
    !storyIds.includes(s.inbox.id)
  )
    return s;
  const b = copy(s),
    id = b.inbox!.id,
    yes = choice === 0;
  switch (id) {
    case 'captain':
      b.players.forEach((p) => (p.morale = clamp(p.morale + (yes ? 7 : -5))));
      b.trust = clamp(b.trust + (yes ? -2 : 3));
      break;
    case 'sponsor':
      if (yes) {
        b.budget += 190;
        b.players.forEach((p) => (p.fitness = clamp(p.fitness - 4)));
      } else b.players.forEach((p) => (p.fitness = clamp(p.fitness + 2)));
      break;
    case 'prospect':
      if (yes) {
        const p = b.players
          .filter((p) => p.age <= 23)
          .sort((x, y) => y.potential - x.potential)[0];
        if (p) {
          p.rating = clamp(p.rating + prospectBoost(p), 0, p.potential);
          p.boosted = true;
          p.morale = clamp(p.morale + 8);
        }
      } else b.trust = clamp(b.trust + 2);
      break;
    case 'media':
      b.fans = clamp(b.fans + (yes ? 8 : -5));
      b.trust = clamp(b.trust + (yes ? -7 : 5));
      break;
    case 'rival':
      b.players.forEach((p) => (p.morale = clamp(p.morale + (yes ? 5 : 1))));
      if (yes) b.trust = clamp(b.trust - 1);
      break;
    case 'community':
      b.fans = clamp(b.fans + (yes ? 9 : -4));
      if (yes) b.budget -= 35;
      break;
    case 'physio':
      b.players.forEach((p) => (p.fitness = clamp(p.fitness + (yes ? 9 : -5))));
      break;
    case 'agent':
      if (yes && b.budget >= 75) {
        b.budget -= 75;
        b.scouting = clamp(b.scouting + 1, 1, 5);
        refreshMarket(b);
      }
      break;
    case 'ownership':
      if (yes) {
        b.trust = clamp(b.trust + 5);
        b.players.forEach((p) => (p.morale = clamp(p.morale + 2)));
      } else {
        b.academy = clamp(b.academy + 1, 1, 5);
        b.trust = clamp(b.trust - 4);
      }
      break;
    case 'supporters':
      if (yes && b.budget >= 70) {
        b.budget -= 70;
        b.fans = clamp(b.fans + 10);
      } else b.fans = clamp(b.fans - 2);
      break;
  }
  const template = STORY_TEMPLATES.find((t) => t.id === id)!;
  b.inbox = { ...b.inbox!, resolved: true, outcome: template.outcomes[choice] };
  return b;
}
export function signPlayer(s: GameState, id: string): GameState {
  if (s.match) return s;
  const p = s.market.find((p) => p.id === id);
  if (
    !p ||
    !!investmentTransferBlock(s, s.clubId, askingPrice(p, s), p.wage) ||
    s.budget < askingPrice(p, s) ||
    s.players.filter((p) => p.clubId === s.clubId).length >= 25
  )
    return s;
  const b = copy(s);
  const recruit = b.market.find((p) => p.id === id)!;
  recruit.clubId = b.clubId;
  recruit.starting = false;
  recruit.morale = 75;
  b.players.push(recruit);
  b.market = b.market.filter((p) => p.id !== id);
  const paid = askingPrice(p, s);
  sync(b, 'deals'); b.budget -= paid; book(b, 'signings', paid); investmentTransferPayment(b, b.clubId, 'signings', paid);
  autoPlace(b, recruit.id);
  b.headlines = [
    `${p.name} joins ${club(b).name} for £${paid}k.`,
    ...b.headlines,
  ].slice(0, 6);
  return b;
}
function autoPlace(b: GameState, id: string) {
  const p = b.players.find((x) => x.id === id);
  if (!p || p.injured) return false;
  const weakest = b.players
    .filter((x) => x.clubId === b.clubId && x.starting && x.position === p.position)
    .sort((x, y) => x.rating - y.rating)[0];
  if (weakest && weakest.rating < p.rating) {
    weakest.starting = false;
    p.starting = true;
    return true;
  }
  return false;
}
export type Offer = {
  fee: number;
  wage: number;
  years: number;
  instalments?: boolean;
  swapId?: string;
  sellOn?: number;
};
/** Negotiate with a transfer target. Returns the new state and a message for the manager. */
export function negotiate(s: GameState, id: string, o: Offer): [GameState, string] {
  const p = s.market.find((x) => x.id === id) ?? s.rivals?.find((x) => x.id === id);
  const roster = s.players.filter((x) => x.clubId === s.clubId);
  if (s.match || !p) return [s, 'That player is no longer available.'];
  const fromRival = p.clubId !== 'market';
  // Free agents never cost a fee: wages only — and free agents are signable in any week.
  if (!fromRival) return signFreeAgent(s, id, { wage: Math.round(o.wage), years: o.years, bonus: 0 });
  if (s.embargo) return [s, 'FFP embargo: you cannot sign players from clubs this season.'];
  const already = agreedFor(s, id);
  if (already) return [s, `A deal is already agreed for ${p.name} — it completes ${windowWeekText(s)}. Withdraw it first if you want to renegotiate.`];
  if (!windowOpen(s) && (s.agreed ?? []).length >= 6) return [s, 'You already have six deals agreed. Withdraw one first.'];
  if (o.swapId) {
    const swap = roster.find((x) => x.id === o.swapId && !x.starting && !x.loan);
    if (!swap) return [s, 'That swap player is no longer available.'];
    if ((s.agreed ?? []).some((d) => d.playerId === o.swapId || d.swapId === o.swapId))
      return [s, 'That swap player is part of an agreed deal. Withdraw it first.'];
  }
  if (!(o.years >= 1 && o.years <= 5) || !Number.isFinite(o.fee) || o.fee < 0 || !Number.isFinite(o.wage))
    return [s, 'That offer is not valid.'];
  const blocked = investmentTransferBlock(s, s.clubId, o.fee, o.wage); if (blocked) return [s, blocked];
  const swap = o.swapId ? roster.find((x) => x.id === o.swapId && !x.starting) : undefined;
  if (o.swapId && (!swap || roster.length <= 14)) return [s, 'That swap player cannot be included.'];
  if (!swap && roster.length >= 25) return [s, 'Your squad is full (25).'];
  const sellOnPct = fromRival ? Math.min(30, Math.max(0, Math.round(o.sellOn ?? 0))) : 0;
  const agent = Math.round(agentFee(p, o.fee) * dofDiscount(s));
  const upfront = (o.instalments ? Math.round(o.fee * 0.4) : o.fee) + agent;
  if (s.budget < upfront) return [s, `You cannot afford that upfront payment (incl. £${agent}k agent fee).`];
  const b = copy(s),
    t = (fromRival ? b.rivals! : b.market).find((x) => x.id === id)!;
  const seller = b.clubs.find((c) => c.id === t.clubId);
  const base = askingPrice(t, s);

  const value = o.fee + (swap ? Math.round(swap.price * 0.8) : 0) - (o.instalments ? Math.round(o.fee * 0.05) : 0) + Math.round(o.fee * sellOnPct / 100 * 0.6);
  const clause = fromRival ? releaseClause(t) : undefined;
  const triggered = clause !== undefined && o.fee >= clause;
  // 3.9: the selling club decides with its own stance; its counter is stored and only ever comes down.
  const key = `buy:${t.id}`, st = sellerStance(b, t, seller, base, deadlineDay(b));
  let deal = dealOf(b, key);
  if (deal?.lockUntil && deal.lockUntil <= nowWeek(b)) { deal = { rounds: 0, counter: deal.counter, feeAgreed: deal.feeAgreed }; setDeal(b, key, deal); }
  const lockedFor = dealLocked(b, key);
  const feeOk = triggered || (deal?.feeAgreed !== undefined && value >= deal.feeAgreed) || value >= st.ask || (!lockedFor && deal?.counter !== undefined && value >= deal.counter);
  if (!feeOk) {
    if (lockedFor) return [b, `${seller?.short ?? 'They'} walked away from talks — back in ${lockedFor} week${lockedFor > 1 ? 's' : ''}, or pay the full £${st.ask}k.`];
    const lowball = value < st.floor * 0.75, r = nextRound(deal, st.rounds, lowball);
    if (r.out) {
      setDeal(b, key, { rounds: r.used, lockUntil: nowWeek(b) + LOCK_WEEKS, counter: deal?.counter, insults: r.insults });
      delete t.counter;
      return [b, `${seller?.short ?? 'The club'} end talks for ${t.name}. No new bids for ${LOCK_WEEKS} weeks. (${st.reasons.join(' · ')})`];
    }
    const prev = deal?.counter, fresh = prev === undefined ? Math.max(st.floor, Math.round(st.ask * (1 - st.soften))) : Math.max(st.floor, Math.min(prev - 1, Math.round(prev * (1 - st.soften))));
    const counter = lowball ? prev ?? st.ask : towards(prev, fresh, 'down');
    setDeal(b, key, { rounds: r.used, counter, insults: r.insults });
    t.counter = counter;
    const left = r.left;
    return [b, `${lowball ? `Rejected — that bid is nowhere near. They stay at £${counter}k` : `Counter-offer: they want £${counter}k`}. ${left} round${left === 1 ? '' : 's'} left. (${st.reasons.join(' · ')})`];
  }
  // Fee agreed: personal terms with the player, his own stance and stored counter.
  if (!deal?.feeAgreed) { deal = { rounds: 0, feeAgreed: Math.min(value, deal?.counter ?? value) }; setDeal(b, key, deal); }
  const tkey = `terms:${t.id}`, best = roster.filter((x) => x.position === t.position).sort((x, y) => y.rating - x.rating);
  const wouldStart = best.filter((x) => x.starting).some((x) => x.rating < t.rating) || best.filter((x) => x.starting).length === 0;
  const ts = termsStance(b, t, club(b), seller, wouldStart);
  let tdeal = dealOf(b, tkey);
  if (tdeal?.lockUntil && tdeal.lockUntil <= nowWeek(b)) { tdeal = { rounds: 0, counter: tdeal.counter, feeAgreed: tdeal.feeAgreed }; setDeal(b, tkey, tdeal); }
  const wageOk = o.wage >= ts.ask || (tdeal?.counter !== undefined && !tdeal.lockUntil && o.wage >= tdeal.counter);
  if (!wageOk) {
    const tl = dealLocked(b, tkey);
    if (tl) return [b, `Fee agreed, but ${t.name} won't discuss terms for ${tl} more week${tl > 1 ? 's' : ''} — only £${ts.ask}k/wk would do.`];
    const lowball = o.wage < ts.floor * 0.8, r = nextRound(tdeal, ts.rounds, lowball);
    if (r.out) { setDeal(b, tkey, { rounds: r.used, lockUntil: nowWeek(b) + LOCK_WEEKS }); return [b, `Fee agreed, but ${t.name} has walked out of talks. (${ts.reasons.join(' · ')})`]; }
    const prev = tdeal?.counter, fresh = prev === undefined ? Math.max(ts.floor, Math.round(ts.ask * (1 - ts.soften))) : Math.max(ts.floor, Math.min(prev - 1, Math.round(prev * (1 - ts.soften))));
    const counter = lowball ? prev ?? ts.ask : towards(prev, fresh, 'down');
    setDeal(b, tkey, { rounds: r.used, counter, insults: r.insults });
    const left = r.left;
    return [b, `Fee agreed, but ${t.name} wants £${counter}k a week. ${left} round${left === 1 ? '' : 's'} left. (${ts.reasons.join(' · ')})`];
  }
  setDeal(b, key, undefined); setDeal(b, tkey, undefined);
  delete t.counter;
  if (!windowOpen(b)) {
    // 3.10: window shut — the handshake is binding, the move itself completes when the window opens.
    b.agreed = [...(b.agreed ?? []), { id: `ag-${b.season}-${b.week}-${t.id}`, kind: 'buy' as const, playerId: t.id, clubId: seller?.id ?? t.clubId, fee: o.fee, wage: Math.round(o.wage), years: o.years, instalments: !!o.instalments, ...(o.swapId ? { swapId: o.swapId } : {}), ...(sellOnPct ? { sellOn: sellOnPct } : {}), season: b.season, week: b.week }];
    addNews(b, `🤝 Done deal in principle: ${t.name} to ${club(b).short} for £${o.fee}k — completes ${windowWeekText(b)}.`);
    const w = weeksToWindow(b);
    return [b, `Agreed with ${seller?.name ?? 'the club'} for ${t.name}, £${o.fee}k. He joins when the window opens (${windowWeekText(b)}, in ${w} week${w === 1 ? '' : 's'}).`];
  }
  executeSigning(b, t, o, seller, agent);
  return [b, `${t.name} has signed!${triggered ? ' Release clause triggered.' : ''} Agent fee £${agent}k.${t.starting ? ' He goes straight into your XI.' : ''}`];
}

/** 3.10: the money-and-squad part of a completed signing, shared by in-window deals and agreed deals completing later. */
export function executeSigning(b: GameState, t: Player, o: Offer, seller: Club | undefined, agent: number): void {
  t.clubId = b.clubId;
  t.starting = false;
  t.listed = false;
  t.morale = 78;
  t.wage = Math.round(o.wage);
  t.contract = o.years;
  delete t.counter;
  delete t.clause;
  const sellOnPct = Math.min(30, Math.max(0, Math.round(o.sellOn ?? 0)));
  if (sellOnPct && seller) t.sellOn = { clubId: seller.id, pct: sellOnPct };
  ffpSpend(b, o.fee + agent);
  t.boughtAt = { s: b.season, w: b.week, paid: o.fee + agent };
  b.players.push(t);
  b.market = b.market.filter((x) => x.id !== t.id);
  b.rivals = (b.rivals ?? []).filter((x) => x.id !== t.id);
  if (seller) addNews(b, `✍️ ${t.name} joins ${club(b).short} from ${seller.short} for £${o.fee}k.`);
  const upfront = (o.instalments ? Math.round(o.fee * 0.4) : o.fee) + agent;
  sync(b, 'deals'); b.budget -= upfront; book(b, 'signings', upfront);
  const principal = o.instalments ? Math.round(o.fee * 0.4) : o.fee;
  investmentTransferPayment(b, seller?.id, 'sales', principal); investmentTransferPayment(b, b.clubId, 'signings', upfront, o.fee);
  if (o.instalments) b.instalments = [...(b.instalments ?? []), { name: t.name, amount: Math.ceil((o.fee - principal) / 6), weeks: 6, clubId: seller?.id, remaining: o.fee - principal }];
  const swap = o.swapId ? b.players.find((x) => x.id === o.swapId && x.clubId === b.clubId && !x.starting && !x.loan) : undefined;
  if (swap) { b.players = b.players.filter((x) => x.id !== swap.id); if (seller) b.rivals.push({ ...swap, clubId: seller.id, starting: false }); }
  autoPlace(b, t.id);
  b.headlines = [
    `${t.name} signs a ${o.years}-year deal${swap ? ` with ${swap.name} going the other way` : ''}.`,
    ...b.headlines,
  ].slice(0, 6);
}
export function loanIn(s: GameState, id: string): GameState {
  const p = s.market.find((x) => x.id === id);
  const fee = p ? Math.round(p.price * 0.15) : 0;
  if (s.match || !p || investmentTransferBlock(s, s.clubId, fee, p.wage) || s.budget < fee || s.players.filter((x) => x.clubId === s.clubId).length >= 25) return s;
  const b = copy(s),
    t = b.market.find((x) => x.id === id)!;
  Object.assign(t, { clubId: b.clubId, starting: false, loan: true, contract: 0, morale: 72 });
  delete t.counter;
  b.players.push(t);
  b.market = b.market.filter((x) => x.id !== id);
  sync(b, 'deals'); b.budget -= fee; book(b, 'signings', fee); investmentTransferPayment(b, b.clubId, 'signings', fee);
  autoPlace(b, t.id);
  b.headlines = [`${t.name} arrives on a season-long loan.`, ...b.headlines].slice(0, 6);
  return b;
}
/** 3.9: negotiate a loan with the parent club — wage share and the playing role you expect to give him.
 *  The parent's demands are stored and never rise; a few rounds, then they stop taking calls for a few weeks. */
export function loanOffer(s: GameState, id: string, o: LoanOffer): [GameState, string] {
  const p = s.market.find((x) => x.id === id);
  if (s.match || !p || !(o.wageShare >= 0 && o.wageShare <= 1) || !(o.role in ROLE_RANK)) return [s, 'That loan is not available.'];
  const st = loanStance(s, p, club(s)), key = `loan:${id}`;
  const deal = unlockStale(s, key), lockedFor = dealLocked(s, key);
  const need = deal?.counter !== undefined ? deal.counter / 100 : st.needShare, why = `(${st.reasons.join(' · ')})`;
  const roleOk = ROLE_RANK[o.role] >= ROLE_RANK[st.needRole];
  if (!lockedFor && roleOk && o.wageShare >= need - 1e-9) {
    const n = loanIn(s, id); if (n === s) return [s, 'You cannot afford the loan fee or have no squad space.'];
    const b = copy(n), t = b.players.find((x) => x.id === id)!; t.wage = Math.max(1, Math.round(t.wage * o.wageShare)); setDeal(b, key, undefined);
    return [b, `${t.name} joins on loan: you pay ${Math.round(o.wageShare * 100)}% of his wage (£${t.wage}k/wk), loan fee £${st.fee}k.`];
  }
  if (lockedFor) return [s, `${p.name}'s club won't discuss a loan for ${lockedFor} more week${lockedFor > 1 ? 's' : ''}.`];
  const b = copy(s), lowball = o.wageShare < need - 0.3, r = nextRound(deal, st.rounds, lowball);
  if (r.out) { setDeal(b, key, { rounds: r.used, lockUntil: nowWeek(b) + LOCK_WEEKS }); return [b, `${p.name}'s club end loan talks. ${why}`]; }
  const eased = Math.round(towards(deal?.counter, Math.max(Math.round(st.needShare * 100) - 15, Math.round(need * 100) - (lowball ? 0 : 5)), 'down'));
  setDeal(b, key, { rounds: r.used, counter: eased, insults: r.insults });
  return [b, `${roleOk ? '' : `They want him as a ${st.needRole}. `}They'd accept ${eased}% of his wage. ${r.left} round${r.left === 1 ? '' : 's'} left. ${why}`];
}
/** 3.8: renew at his dynamic demand (see contracts.ts); used by quick-renew buttons and the delegated manager. */
export function renewContract(s: GameState, id: string, years: number, clause?: number): GameState {
  const p = s.players.find((x) => x.id === id && x.clubId === s.clubId && !x.loan);
  if (s.match || !p || !(years >= 1 && years <= 5)) return s;
  const withClause = clause !== undefined && Number.isFinite(clause) && clause > 0;
  const d = wageDemand(s, p, years), ask = withClause ? Math.max(1, Math.round(d.ask * 0.95)) : d.ask;
  return offerRenewal(s, id, years, ask, clause).state;
}
/** Quick-sale fee. 3.1: within a season of signing it never returns more than we paid (no free-agent flipping). */
export function saleFee(s: Pick<GameState, 'season' | 'week'>, p: Player) {
  const base = Math.round(p.price * 0.68), b = p.boughtAt;
  return b && (s.season * 18 + s.week) - (b.s * 18 + b.w) < 18 ? Math.min(base, b.paid) : base;
}
/** 3.3: forced/manager sales never go below full value or what we paid. */
export const minSaleFee = (p: Pick<Player, 'price' | 'boughtAt'>) => Math.max(p.price, p.boughtAt?.paid ?? 0);
/** 3.3: a club willing to pay `fee` for him this week (hash-based), or null. Interest falls fast above his value and for veterans. */
export function findBuyer(s: GameState, p: Player, fee: number): Club | null {
  const ratio = p.price / Math.max(1, fee), chance = 0.12 * ratio * ratio * (p.age >= 33 ? 0.3 : 1);
  return s.clubs.filter((c) => c.id !== s.clubId && c.rating >= p.rating - 12)
    .find((c) => hash(`${s.seed}|buyer|${p.id}|${s.season}|${s.week}|${c.id}`) / 4294967296 < chance) ?? null;
}
export function sellPlayer(s: GameState, id: string, feeOverride?: number): GameState {
  if (s.match) return s;
  const team = s.players.filter((p) => p.clubId === s.clubId);
  const p = team.find((p) => p.id === id && !p.starting && !p.loan);
  if (!p || team.length <= 14) return s;
  // 3.10: never quick-sell a player (or a pending swap player) tied up in an agreed deal.
  if ((s.agreed ?? []).some((d) => d.playerId === p.id || d.swapId === p.id)) return s;
  const b = copy(s);
  const fee = feeOverride ?? saleFee(s, p);
  // 3.2: book the sale explicitly (it used to fall into 'other' via the weekly sync).
  sync(b, 'running'); const got = saleIncome(b, b.players.find((x) => x.id === id)!, fee); b.budget += got; book(b, 'sales', got);
  b.players = b.players.filter((x) => x.id !== id);
  b.fans = clamp(b.fans - 1);
  b.headlines = [`${p.name} departs for £${fee}k.`, ...b.headlines].slice(0, 6);
  return b;
}
export function upgradeFacility(
  s: GameState,
  type: 'academy' | 'scouting',
  overrideCost?: number,
): GameState {
  if (s.match || !['academy', 'scouting'].includes(type) || s[type] >= 5)
    return s;
  const cost =
    overrideCost ??
    (type === 'academy' ? 350 + s.academy * 250 : 240 + s.scouting * 180);
  if (!Number.isFinite(cost) || cost < 0 || s.budget < cost) return s;
  const b = copy(s);
  b.budget -= cost;
  b[type]++;
  b.trust = clamp(b.trust + 3);
  b.headlines = [
    `The board opens an improved ${type} department.`,
    ...b.headlines,
  ].slice(0, 6);
  return b;
}
/** Match engine tuning: how much a strength point shifts chance share, and finishing quality. */
export const EDGE_PER_POINT = 0.026, FINISH = 1.4;
function strength(s: GameState, ourSide: boolean): number {
  if (!ourSide) return opponent(s).rating + investmentStrength(s, opponent(s).id).rating + squadDelta(s, opponent(s)) + 2 - oppFatigue(s) + level(s).ai + adaptive(s) - (s.match?.redThem ?? 0) * 4;
  const starters = s.players.filter((p) => p.clubId === s.clubId && p.starting);
  const big = !!s.match && standings(s).filter((c) => c.division === club(s).division).findIndex((c) => c.id === s.match!.opponentId) < 3;
  const quality =
    starters.reduce((sum, p) => sum + (p.rating + formSwing(s, p, big)) * (p.injured ? 0.65 : 1) * (0.95 + 0.05 * sharpness(p) / 100), 0) /
    Math.max(1, starters.length) - Math.max(0, 11 - starters.length) * 4;
  const fitness =
    starters.reduce((sum, p) => sum + p.fitness, 0) /
    Math.max(1, starters.length);
  const morale =
    starters.reduce((sum, p) => sum + p.morale, 0) /
    Math.max(1, starters.length);
  const shape =
    s.tactics.formation === '4-3-3' && opponent(s).style === 'cautious'
      ? 2
      : s.tactics.formation === '3-5-2' && opponent(s).style === 'attacking'
        ? 2
        : s.tactics.formation === '4-4-2' && opponent(s).style === 'balanced'
          ? 2
          : 0;
  return (
    quality +
    (fitness - 85) * 0.11 +
    (morale - 70) * 0.08 +
    shape +
    (s.tactics.mentality === 'attacking'
      ? 2
      : s.tactics.mentality === 'cautious'
        ? -1
        : 0)
  );
}
export function startMatch(s: GameState): GameState {
  if (s.sacked) return s;
  if (s.match || s.week >= 18) return s;
  const b = copy(s),
    opp = opponent(b);
  dropSuspended(b);
  const home = homeFixture(b), avgFit = (ps: Player[]) => ps.length ? ps.reduce((a, p) => a + p.fitness, 0) / ps.length : 90;
  const ourPlan = delegated(b) ? clubPlan(b, b.clubId, opp.id, home, avgFit(b.players.filter((p) => p.clubId === b.clubId && !p.injured))) : undefined;
  if (ourPlan) b.tactics = { ...b.tactics, formation: ourPlan.formation, mentality: ourPlan.mentality, press: ourPlan.press, tempo: ourPlan.tempo, width: ourPlan.width, line: ourPlan.line, passing: ourPlan.passing, counter: ourPlan.counter };
  delegateSelect(b);
  if (b.players.filter((p) => p.clubId === b.clubId && p.starting).length < 11) { fillXI(b); oneKeeper(b); if (b.players.filter((p) => p.clubId === b.clubId && p.starting).length < 11) fillXI(b); oneKeeper(b); }
  topUpBench(b);
  b.match = {
    minute: 0,
    opponentId: opp.id,
    home: homeFixture(b),
    us: 0,
    them: 0,
    xgUs: 0,
    xgThem: 0,
    complete: false,
    timeline: [
      {
        minute: 0,
        text: `Kick-off against ${opp.name}. ${b.match ? '' : 'The whistle blows.'}`,
        side: 'neutral',
        kind: 'note',
      },
    ],
  };
  const oppPlan = clubPlan(b, opp.id, b.clubId, !home);
  b.match.oppPlan = oppPlan;
  b.match.timeline.push({ minute: 0, text: `${opp.name} set up in ${planLine(oppPlan)} — ${oppPlan.reasons[0]}.`, side: 'them', kind: 'note' });
  if (ourPlan) { b.match.ourPlan = ourPlan; b.match.timeline.push({ minute: 0, text: `${b.hiredManager!.name} lines up in ${planLine(ourPlan)} — ${ourPlan.reasons[0]}.`, side: 'us', kind: 'note' }); }
  kickOff(b);
  return b;
}
export function advanceMatch(s: GameState): GameState {
  if (!s.match || s.match.complete) return s;
  const b = copy(s),
    m = b.match!,
    prev = m.minute;
  m.minute = Math.min(90, m.minute + 15);
  if (m.oppPlan) { const r = adjustPlan(m.oppPlan, { us: m.them, them: m.us, minute: prev, fatigue: 90 - oppFatigue(b) * 4 }); if (r.note) { m.oppPlan = r.plan; m.timeline.push({ minute: prev, text: `${opponent(b).name} change it: ${r.note}.`, side: 'them', kind: 'note' }); } }
  if (m.ourPlan && delegated(b)) {
    const xi = b.players.filter((p) => p.clubId === b.clubId && p.starting);
    const r = adjustPlan(m.ourPlan, { us: m.us, them: m.them, minute: prev, fatigue: xi.reduce((a, p) => a + p.fitness, 0) / Math.max(1, xi.length) });
    if (r.note) { m.ourPlan = r.plan; b.tactics = { ...b.tactics, mentality: r.plan.mentality, press: r.plan.press, tempo: r.plan.tempo, width: r.plan.width, line: r.plan.line, passing: r.plan.passing, counter: r.plan.counter }; m.timeline.push({ minute: prev, text: `${b.hiredManager!.name} reacts: ${r.note}.`, side: 'us', kind: 'note' }); }
  }
  const energyCost =
    (b.tactics.press === 'high' ? 3 : b.tactics.press === 'normal' ? 2 : 1) +
    (b.tactics.tempo === 'quick' ? 1 : 0) + shoutEffect(b).energy +
    (b.tactics.oopMode === 'press' ? 1 : b.tactics.oopMode === 'block' ? -0.5 : 0);
  b.players
    .filter((p) => p.starting)
    .forEach(
      (p) =>
        (p.fitness = clamp(
          p.fitness - energyCost * (attributes(p).stamina >= 70 ? 0.7 : 1),
        )),
    );
  const rates: number[] = [];
  for (const side of ['us', 'them'] as const) {
    const us = side === 'us';
    const gap = strength(b, us) - strength(b, !us);
    let edge = gap * EDGE_PER_POINT;
    if (us) {
      edge +=
        b.tactics.mentality === 'attacking'
          ? 0.12
          : b.tactics.mentality === 'cautious'
            ? -0.08
            : 0;
      edge +=
        b.tactics.press === 'high'
          ? 0.05
          : b.tactics.press === 'low'
            ? -0.04
            : 0;
      edge +=
        b.tactics.tempo === 'quick'
          ? 0.04
          : b.tactics.tempo === 'patient'
            ? -0.02
            : 0;
    } else {
      edge +=
        b.tactics.mentality === 'attacking'
          ? 0.07
          : b.tactics.mentality === 'cautious'
            ? -0.1
            : 0;
      if (b.tactics.tempo === 'patient') edge -= 0.03;
      if (b.tactics.press === 'low') edge -= 0.03;
    }
    const op = m.oppPlan;
    if (op) {
      if (us) edge += op.mentality === 'attacking' ? 0.02 : op.mentality === 'cautious' ? -0.04 : 0;
      else edge += (op.mentality === 'attacking' ? 0.03 : op.mentality === 'cautious' ? -0.04 : 0) + (op.counter && b.tactics.line === 'high' ? 0.03 : 0) + (op.press === 'high' && b.tactics.passing === 'short' ? 0.02 : 0);
    }
    const prof = tacticProfile(b, opponent(b).style);
    edge += us ? prof.att : -prof.def;
    const sh = shoutEffect(b);
    edge += us ? sh.att : -sh.def;
    const pe = ppmEffect(b);
    edge += us ? pe.att + leaderEdge(b) : -pe.def;
    const chance = Math.max(
      0.2,
      Math.min(0.88, 0.52 + edge + (m.home && us ? fanEffects(s).homeEdge : 0)),
    );
    rates.push(chance);
    if (next(b) < chance) {
      const minute = prev + int(b, 2, 14),
        xg = Math.round((0.13 + next(b) * 0.33) * (us ? pe.xg : 1) * 100) / 100;
      if (us) m.xgUs = Math.round((m.xgUs + xg) * 100) / 100;
      else m.xgThem = Math.round((m.xgThem + xg) * 100) / 100;
      const scorer = us
        ? pick(
            b,
            b.players.filter((p) => p.starting && p.position !== 'GK'),
          )
        : null;
      // Set pieces: some chances are corners, free kicks or penalties taken by the chosen taker.
      const sp = us ? next(b) : 1;
      if (sp < 0.22) {
        const kind = sp < 0.04 ? 'pens' : sp < 0.14 ? 'corners' : 'freekicks';
        const taker = setPieceTaker(b, kind);
        if (taker) {
          const a = attributes(taker);
          const conv = kind === 'pens' ? 0.55 + a.shooting / 400 : kind === 'corners' ? cornerConv(b, taker, a.passing) : 0.05 + (a.shooting + a.passing) / 1600;
          const label = kind === 'pens' ? 'penalty' : kind === 'corners' ? 'corner' : 'free kick';
          if (next(b) < conv) {
            m.us++;
            taker.goals++;
            shotStat(m, true, true);
            m.timeline.push({ minute, text: `${taker.name} scores from a ${label} at the ${kind === 'corners' ? 'near post' : 'edge of the box'}!`, side, kind: 'goal', playerId: taker.id });
          } else { shotStat(m, true, true); m.timeline.push({ minute, text: `${taker.name}'s ${label} from the ${kind === 'pens' ? 'six-yard' : 'edge of the box'} area is saved.`, side, kind: 'chance' }); }
          continue;
        }
      }
      const goal = next(b) < xg * FINISH * Math.max(0.6, Math.min(1.5, 1 + gap * 0.025));
      if (goal) {
        if (us) {
          m.us++;
          if (scorer) scorer.goals++;
        } else m.them++;
      }
      const ps = passage(b, us, scorer, opponent(b).short, goal, reason(b, us, prof.notes));
      shotStat(m, us, ps.on);
      m.timeline.push({ minute, text: ps.text, side, kind: goal ? 'goal' : 'chance', ...(goal && scorer ? { playerId: scorer.id } : {}) });
    }
  }
  segmentStats(b, rates[0] ?? 0.5, rates[1] ?? 0.5);
  aiSubs(b, () => next(b));
  if (!m.complete) matchInjuries(b);
  matchCards(b);
  if (m.minute === 45)
    m.timeline.push({
      minute: 45,
      text: 'Half-time. Change your approach before the second half.',
      side: 'neutral',
      kind: 'note',
    });
  if (m.minute === 90) {
    m.complete = true;
    rateMatch(b);
    recordRatings(b);
    settleCards(b);
    m.timeline.push({
      minute: 90,
      text: `Full-time. ${club(b).short} ${m.us}–${m.them} ${opponent(b).short}.`,
      side: 'neutral',
      kind: 'note',
    });
  }
  m.timeline.sort((x, y) => x.minute - y.minute);
  return b;
}
function rateMatch(b: GameState) {
  const m = b.match!,
    diff = m.us - m.them,
    ratings: Record<string, number> = {};
  const played = new Set(m.played ?? []);
  const subOn = new Map((m.subs ?? []).map((x) => [x.on, x.minute]));
  for (const p of b.players.filter((p) => p.clubId === b.clubId && (p.starting || played.has(p.id)))) {
    let r = 6.2 + diff * 0.3 + (p.rating - 55) * 0.03 + (next(b) - 0.5) * 1.2;
    const goals = m.timeline.filter((e) => e.kind === 'goal' && e.playerId === p.id).length;
    r += goals * 1.0;
    if ((p.position === 'DF' || p.position === 'GK') && m.them === 0) r += 0.7;
    if (subOn.has(p.id)) r = 6.3 + (r - 6.2) * Math.max(0.3, (90 - subOn.get(p.id)!) / 90);
    ratings[p.id] = Math.max(4, Math.min(10, Math.round(r * 10) / 10));
  }
  m.ratings = ratings;
  m.motm = Object.entries(ratings).sort((x, y) => y[1] - x[1])[0]?.[0];
}
function result(a: Club, b: Club, ga: number, gb: number) {
  a.played++;
  b.played++;
  a.gf += ga;
  a.ga += gb;
  b.gf += gb;
  b.ga += ga;
  let fa: string, fb: string;
  if (ga > gb) {
    a.wins++;
    a.points += 3;
    b.losses++;
    fa = 'W';
    fb = 'L';
  } else if (gb > ga) {
    b.wins++;
    b.points += 3;
    a.losses++;
    fa = 'L';
    fb = 'W';
  } else {
    a.draws++;
    b.draws++;
    a.points++;
    b.points++;
    fa = 'D';
    fb = 'D';
  }
  a.form = [...a.form, fa].slice(-5);
  b.form = [...b.form, fb].slice(-5);
}
/** AI vs AI: each side's hash-based plan opens up or tightens the game. */
function aiOpenness(s: GameState, a: Club, b: Club, home: boolean) {
  const p = planMatch({ seed: `${s.seed}|${s.season}|${s.week}|${a.id}|${b.id}`, strength: a.rating, oppStrength: b.rating, oppStyle: b.style, home, squad: [], injured: 0, fatigue: 90, rank: 0, size: 0, week: s.week, personality: a.style, philosophy: philosophyOf(a.id) });
  return p.mentality === 'attacking' ? 0.015 : p.mentality === 'cautious' ? -0.02 : 0;
}
function simulateScore(s: GameState, a: Club, b: Club): [number, number] {
  const open = aiOpenness(s, a, b, true) + aiOpenness(s, b, a, false);
  let x = 0,
    y = 0;
  for (let i = 0; i < 6; i++) {
    if (
      next(s) <
      Math.max(0.12, Math.min(0.72, 0.39 + open + (a.rating - b.rating) * 0.011))
    )
      if (next(s) < 0.56) x++;
    if (
      next(s) <
      Math.max(0.12, Math.min(0.72, 0.38 + open + (b.rating - a.rating) * 0.011))
    )
      if (next(s) < 0.56) y++;
  }
  return [x, y];
}
const seasonDecline = new WeakMap<object, { season: number; count: number }>();

function train(s: GameState) {
  const clubRating = s.clubs.find((c) => c.id === s.clubId)?.rating ?? 70;
  const leagueLevel = clamp(Math.round((88 - clubRating) / 8) + 1, 1, 5);
  const facTraining = facilities(s).training;
  for (const p of s.players.filter((p) => p.clubId === s.clubId)) {
    const starter = p.starting;
    p.fitness = clamp(
      p.fitness +
        (s.training === 'fitness'
          ? 16
          : s.training === 'balanced'
            ? 11
            : s.training === 'bonding'
              ? 12
              : 8) +
        (starter ? 0 : 4),
    );
    if (s.training === 'bonding') p.morale = clamp(p.morale + 3);
    if ((s.training === 'attack' && p.position === 'FW') || (s.training === 'defence' && p.position === 'DF')) void next(s);
    else if (p.age < 24) void next(s);
    const focusBump =
      (s.training === 'attack' && p.position === 'FW') || (s.training === 'defence' && p.position === 'DF') ? 4 : 0;
    const salt = `${p.id}|${s.season}|${s.week}`;
    const form = p.apps ? (p.ratingSum ?? 0) / p.apps : 0;
    const ctx = {
      minutes: p.starting ? 1 : p.apps ? 0.3 : 0.1,
      coaching: (coachBoost(s, p) - 1) * 25 + focusBump,
      facilities: facTraining,
      professionalism: hidden(p).professionalism,
      leagueLevel,
      form,
      injured: !!p.injured,
      salt,
    };
    const d = weeklyGrowth(p, ctx);
    if (d < 0) {
      const mark = seasonDecline.get(p);
      const count = mark?.season === s.season ? mark.count : 0;
      const limit = p.age >= 33 ? 4 : 2;
      if (count < limit) {
        p.rating = clamp(p.rating + d, 30, 99);
        seasonDecline.set(p, { season: s.season, count: count + 1 });
      }
    } else {
      p.rating = clamp(p.rating + d, 30, 99);
    }
    if (s.week % 8 === 0) {
      const rev = reviewCeiling(p, ctx);
      p.potential = rev.potential;
      p.potTrend = rev.trend;
    }
    if (p.personality === 'Temperamental') p.morale = clamp(p.morale + int(s, -4, 4));
    if (hidden(p).professionalism >= 14) p.fitness = clamp(p.fitness + 2);
    if (p.personality === 'Professional' && p.age < 27 && p.rating < p.potential) void next(s);
  }
  injuryWeek(s);
  oneKeeper(s);
}
/** Reserve sides can never go up. */
const RESERVE_SIDES = new Set(['sociedadb', 'benficab', 'portob', 'sportingb']);
function rollSeason(s: GameState) {
  archiveStats(s); // 3.5: before season numbers are reset
  resetSquadRefs(s);
  const table = standings(s),
    pyr = pyramidOf(club(s).division),
    k = pyr?.k ?? 0,
    size = s.clubs.filter((c) => c.division === club(s).division).length,
    pos =
      table
        .filter((c) => c.division === club(s).division)
        .findIndex((c) => c.id === s.clubId) + 1;
  const before = club(s).division;
  let outcome =
    pyr?.second === before && pos <= k && !RESERVE_SIDES.has(s.clubId)
      ? 'Promoted'
      : pyr?.top === before && pos > size - k
        ? 'Relegated'
        : pos === 1
          ? 'Champions'
          : 'Stayed the course';
  s.history.unshift({
    season: s.season,
    division: before,
    position: pos,
    points: club(s).points,
    outcome,
  });
  s.history = s.history.slice(0, 20);
  s.review = buildReview(s, pos, outcome, before, s.board?.target);
  s.results = [];
  resetCards(s);
  seasonRecords(s, pos, before);
  seasonAwards(s, outcome, before);
  induct(s);
  checkAchievements(s);
  repSeason(s, pos, outcome);
  s.applied = [];
  staffSeason(s);
  addNews(s, ffpSeason(s));
  settleSponsor(s, pos, outcome);
  boardReview(s, pos, outcome);
  s.euro = newEuro(s);
  s.euro2 = newEuro2(s, false, s.euro.alive);
  for (const p of PYRAMID) {
    const d1 = table.filter((c) => c.division === p.top), d2 = table.filter((c) => c.division === p.second && !RESERVE_SIDES.has(c.id));
    if (!d1.length || !d2.length) continue;
    d1.slice(-p.k).forEach((c) => (c.division = p.second));
    d2.slice(0, p.k).forEach((c) => (c.division = p.top));
  }
  sponsorSeasonTurn(s, pos, outcome);
  const pay = seasonPayout(league(before).tier, pos, size, outcome === 'Promoted' || outcome === 'Champions');
  s.budget += pay.tv + pay.prize;
  book(s, 'tv', pay.tv); book(s, 'prize', pay.prize);
  addNews(s, `💷 Season payment: TV £${pay.tv}k · prize money £${pay.prize}k.`);
  closeLedger(s);
  salaryReview(s, pos, { outcome, trophies: (s.trophies ?? []).filter((t) => t.season === s.season && t.club === club(s).name).length });
  dividendSeason(s);
  judgeScenario(s, pos, outcome);
  refreshWageBudget(s, 0.5);
  s.trust = clamp(
    s.trust +
      (outcome === 'Promoted' || outcome === 'Champions'
        ? 14
        : pos > size * 0.75
          ? -10
          : 4),
  );
  s.fans = clamp(s.fans + (outcome === 'Promoted' ? 12 : pos <= 4 ? 5 : -5));
  s.clubs.forEach((c) => {
    c.played = c.wins = c.draws = c.losses = c.gf = c.ga = c.points = 0;
    c.form = [];
    c.rating = clamp(c.rating + int(s, -2, 2), 40, 85);
  });
  loansReturn(s);
  const leaving: string[] = [];
  const freed: Player[] = [];
  s.players = s.players.filter((p) => {
    p.age++;
    if (p.loan) {
      leaving.push(`${p.name} (loan ends)`);
      return false;
    }
    p.contract = (p.contract ?? 1) - 1;
    if (p.contract <= 0 && p.clubId !== s.clubId && p.clubId !== 'market' && s.clubs.some((c) => c.id === p.clubId)) {
      // 3.8: AI clubs re-sign players with the same demand model (or let them go).
      const rp = renewalPlan(s, p, !!p.wonderkid);
      if (rp.renew) { p.wage = rp.ask; p.contract = rp.years; }
    }
    if (p.contract <= 0) {
      leaving.push(`${p.name} (contract expired)`);
      freed.push(p);
      return false;
    }
    if (retires(s, p)) {
      const r = spawnRegen(s, p, true);
      leaving.push(`${p.name} (retired, regen ${r.name} emerges)`);
      return false;
    }
    return true;
  });
  if (leaving.length) s.headlines = [`Departures: ${leaving.join(', ')}.`, ...s.headlines];
  const needsKeeper = !s.players.some((p) => p.position === 'GK');
  const recruits = Array.from(
    { length: Math.max(3, 14 - s.players.length) },
    (_, i) =>
      makePlayer(
        s,
        s.clubId,
        20 + i,
        needsKeeper && i === 0 ? 'GK' : pick(s, ['DF', 'MF', 'FW']),
        44 + s.academy * 3,
        true,
      ),
  );
  recruits.forEach((p) => (p.starting = false));
  s.players.push(...recruits);
  const keeper =
    s.players.find((p) => p.starting && p.position === 'GK') ??
    s.players
      .filter((p) => p.position === 'GK')
      .sort((a, b) => b.rating - a.rating)[0]!;
  s.players
    .filter((p) => p.position === 'GK')
    .forEach((p) => (p.starting = p.id === keeper.id));
  while (s.players.filter((p) => p.starting).length > 11) {
    const p = s.players
      .filter((p) => p.starting && p.position !== 'GK')
      .sort((a, b) => a.rating - b.rating)[0]!;
    p.starting = false;
  }
  while (s.players.filter((p) => p.starting).length < 11) {
    const p = s.players
      .filter((p) => !p.starting && p.position !== 'GK')
      .sort((a, b) => b.rating - a.rating)[0];
    if (!p) break;
    p.starting = true;
  }
  while (s.players.length > 25) {
    const reserve = s.players
      .filter((p) => !p.starting && p.id !== keeper.id)
      .sort((a, b) => a.rating - b.rating)[0];
    if (!reserve) break;
    s.players = s.players.filter((p) => p.id !== reserve.id);
  }
  s.players.forEach((p) => {
    p.fitness = clamp(p.fitness + 25);
    p.morale = clamp(p.morale + 8);
    p.goals = 0;
    p.assists = 0;
    p.injured = undefined;
  });
  s.season++;
  s.week = 0;
  s.match = null;
  refreshMarket(s);
  freed.forEach((p) => release(s, p));
  // A few rival veterans are released into the free-agent pool each summer.
  const vets = (s.rivals ?? []).filter((p) => p.age >= 30 && next(s) < 0.02).slice(0, 4);
  if (vets.length) { const ids = new Set(vets.map((p) => p.id)); s.rivals = s.rivals!.filter((p) => !ids.has(p.id)); vets.forEach((p) => release(s, p)); }
  s.agentMsgs = [];
  s.inbox = story(s);
  s.headlines = [
    `Season ${s.season - 1}: ${outcome.toLowerCase()}! You finished ${pos}${pos === 1 ? 'st' : pos === 2 ? 'nd' : pos === 3 ? 'rd' : 'th'}. ${recruits.length} academy prospects join the squad.`,
    ...s.headlines,
  ].slice(0, 6);
}
export function advanceWeek(s: GameState): GameState {
  if (!s.match?.complete) return s;
  const b = copy(s),
    m = b.match!,
    before = ledger(b).last;
  sync(b, 'deals');
  const
    us = club(b),
    opp = opponent(b);
  const home = m.home ? us : opp,
    away = m.home ? opp : us;
  result(home, away, m.home ? m.us : m.them, m.home ? m.them : m.us);
  recordResult(b, { week: b.week, opp: opp.id, home: m.home, us: m.us, them: m.them });
  noteMatch(b, { week: b.week, opp: opp.id, home: m.home, us: m.us, them: m.them });
  b.careerGames++;
  if (m.us > m.them) b.careerWins++;
  checkAchievements(b);
  const squads = squadsByClub(b);
  ourLeagueMatch(b, squads, m);
  for (const division of [...new Set(b.clubs.map((c) => c.division))]) {
    const pairs = roundPairs(
      b.clubs.filter((c) => c.division === division).map((c) => c.id),
      b.week,
    );
    for (const [aid, bid] of pairs) {
      if (aid === us.id || bid === us.id) continue;
      const a = b.clubs.find((c) => c.id === aid)!,
        c = b.clubs.find((c) => c.id === bid)!;
      const [ga, gb] = simulateScore(b, squadClub(b, a), squadClub(b, c));
      result(a, c, ga, gb);
      aiLeagueMatch(b, squads, a.id, c.id, ga, gb);
    }
  }
  const wages = b.players
    .filter((p) => p.clubId === b.clubId)
    .reduce((sum, p) => sum + p.wage, 0);
  const mult = level(b).money,
    tv = Math.round((league(club(b).division).tier === 1 ? 130 : 90) * mult),
    gate = m.home ? homeGate(b, { oppId: opp.id }) : Math.round(35 * mult),
    sponsor = commercialWeekly(b),
    income = tv + gate + sponsor;
  b.budget += income - wages;
  book(b, 'tv', tv); book(b, 'gate', gate); book(b, 'sponsor', sponsor); book(b, 'wages', wages);
  paySponsor(b);
  for (const i of b.instalments ?? []) {
    const payment = i.remaining === undefined ? i.amount : Math.min(i.amount, i.remaining);
    b.budget -= payment; book(b, 'signings', payment); investmentTransferPayment(b, i.clubId, 'sales', payment);
    if (i.remaining !== undefined) i.remaining -= payment;
    i.weeks--;
  }
  b.instalments = (b.instalments ?? []).filter((i) => i.weeks > 0);
  if (b.budget < 0) {
    b.trust = clamp(b.trust - 1);
    b.players.forEach((p) => (p.morale = clamp(p.morale - 3)));
  }
  b.trust = clamp(b.trust + (m.us > m.them ? 3 : m.us < m.them ? -3 : 0));
  b.fans = clamp(b.fans + (m.us > m.them ? 2 : m.us < m.them ? -2 : 0) + (m.home ? fanSwing(b) : 0));
  noteDerby(b, opp.id, m.us, m.them);
  managerWeek(b);
  investorWeek(b);
  walletWeek(b);
  if (b.week % 4 === 0) salaryReview(b, leaguePos(b));
  fanWeek(b);
  const played = new Set(Object.keys(m.ratings ?? {}));
  train(b);
  weeklyTraining(b, played);
  facilitiesWeek(b);
  dressingWeek(b, played);
  scoutsWeek(b);
  aiInjuriesWeek(b);
  revealWeek(b);
  valuesWeek(b);
  recordTrend(b);
  captainWeek(b);
  roomWeek(b);
  familiarityWeek(b);
  askWeek(b);
  staffWeek(b);
  agentsWeek(b);
  loansWeek(b);
  jobsWeek(b, m.us, m.them, m.opponentId);
  transferWeek(b);
  b.headlines = [
    `${m.home ? 'Home' : 'Away'} to ${opp.name}: ${m.us}–${m.them}. ${m.us > m.them ? 'Three points banked.' : m.us < m.them ? 'Time to regroup.' : 'A point to build on.'}`,
    `Matchday income £${income}k · wages £${wages}k`,
    ...b.headlines,
  ].slice(0, 6);
  // 4.0: judge and pay this week's objective against the result, then mark it claimed.
  const goal = judgeObjective(b, m);
  if (goal) {
    if (goal.ok) {
      if (goal.cash) { b.budget += goal.cash; book(b, 'prize', goal.cash); }
      if (goal.trust) b.trust = clamp(b.trust + goal.trust);
      if (goal.fans) b.fans = clamp(b.fans + goal.fans);
      if (goal.morale) b.players.filter((p) => p.clubId === b.clubId).forEach((p) => (p.morale = clamp(p.morale + goal.morale)));
    }
    b.objective = { ...b.objective!, ok: goal.ok, claimed: true };
    b.headlines = [goal.headline, ...b.headlines].slice(0, 6);
  }
  b.week++;
  restoreXI(b);
  b.match = null;
  Object.assign(b, delegateWeek(b));
  runCup(b, b.cup, CUP_WEEKS, CUP_PRIZE, 'Cup');
  runCup(b, b.euro, EURO_WEEKS, EURO_PRIZE, 'Champions Cup');
  runCup(b, b.lcup, LCUP_WEEKS, LCUP_PRIZE, 'League Cup');
  { // Continental Trophy ties draw from a side stream so they don't reshuffle league randomness.
    const keep = b.seed;
    b.seed = (keep ^ 0x9e3779b9) >>> 0;
    runCup(b, b.euro2, EURO2_WEEKS, EURO2_PRIZE, 'Continental Trophy');
    b.seed = keep;
  }
  trustWeek(b);
  boardWeek(b);
  ownerVoteWeek(b);
  if (b.week === INTAKE_WEEK + 1) youthIntake(b);
  investmentWeek(b);
  if (b.week === 18) {
    rollSeason(b);
    rollRivals(b);
    b.board = boardTarget(b);
    b.cup = newCup(b, b.cup?.winners ?? [], b.cup?.wins ?? 0);
    b.lcup = newLeagueCup(b, b.lcup?.winners ?? [], b.lcup?.wins ?? 0);
  }
  else {
    if (b.week % 3 === 0) refreshMarket(b);
    b.inbox = story(b);
  }
  completeAgreedDeals(b); // 3.10: deals agreed in the shut-out complete (or lapse) the moment the window opens
  b.objective = weeklyObjective(b, isDerby(b, opponent(b).id));
  sync(b, 'running');
  weekNet(b, before);
  if (b.week % 4 === 0) refreshWageBudget(b);
  return b;
}

// ---------- Transfer market: rival squads, windows, bids, AI trading ----------
export const SQUAD_SHAPE: Position[] = ['GK', 'GK', 'DF', 'DF', 'DF', 'DF', 'DF', 'MF', 'MF', 'MF', 'MF', 'FW', 'FW', 'FW'];
function rivalPlayer(s: GameState, c: Club, i: number, pos: Position, young = false): Player {
  const p = makePlayer(s, c.id, i, pos, c.rating - 8, young);
  p.id = `r-${c.id}-${s.season}-${s.seed}-${i}`;
  p.starting = false;
  p.listed = next(s) < 0.12;
  return p;
}
function rivalsFor(s: GameState, c: Club) {
  const start = s.rivals!.length;
  // Look-alike data gives a real-shaped first team. Foreign second-tier squads are capped smaller to keep saves compact.
  const cap = league(c.division).tier === 2 && !sameCountry(c.division, club(s).division) ? 16 : 22;
  const real = starsFor(c.id).slice(0, cap);
  const shape = real.length >= 14 ? real.map((x) => x.position) : SQUAD_SHAPE;
  shape.forEach((pos, i) => s.rivals!.push(rivalPlayer(s, c, i, pos)));
  applyStars(s, c, s.rivals!.slice(start));
}
function makeRivals(s: GameState) {
  s.rivals = [];
  for (const c of s.clubs) if (c.id !== s.clubId) rivalsFor(s, c);
  keepKeepers(s);
}
/** Every AI club carries at least two goalkeepers; a youth keeper is promoted when short. */
export function keepKeepers(s: GameState) {
  const count = new Map<string, number>(), size = new Map<string, number>();
  for (const p of s.rivals ?? []) {
    size.set(p.clubId, (size.get(p.clubId) ?? 0) + 1);
    if (p.position === 'GK') count.set(p.clubId, (count.get(p.clubId) ?? 0) + 1);
  }
  for (const c of s.clubs) {
    if (c.id === s.clubId) continue;
    for (let n = count.get(c.id) ?? 0, i = 0; n < 2; n++, i++) s.rivals!.push(rivalPlayer(s, c, 400 + (size.get(c.id) ?? 0) + i, 'GK', true));
  }
}
/** Transfer windows: pre-season (weeks 1–4) and mid-season (weeks 10–11). */
export const windowOpen = (s: Pick<GameState, 'week'>) => s.week <= 3 || s.week === 9 || s.week === 10;
export const deadlineDay = (s: Pick<GameState, 'week'>) => s.week === 3 || s.week === 10;
export function windowLabel(s: Pick<GameState, 'week'>) {
  // 3.10: one copy of the truth — the same words as every window banner (windowStatus), plural-safe.
  const st = windowStatus(s);
  const name = s.week <= 3 ? 'Summer' : 'January';
  if (st.open) return st.deadline ? `${name} window deadline day! Closes after this match` : `${name} window open · ${st.sub}`;
  return `${st.title} · ${st.sub}`;
}
/** What the owning club wants. Free agents cost their price; rivals want a premium unless listed. */
export function askingPrice(p: Player, s?: GameState) {
  const k = s ? level(s).fee : 1;
  if (p.clubId === 'market') return Math.round(p.price * k);
  return Math.round(p.price * (p.listed ? 0.9 : 1.3) * k);
}
export type MarketFilter = {
  q?: string;
  /** A line (GK/DF/MF/FW = all defenders etc.) or a detailed slot such as LB or AM. */
  position?: Position | Slot | 'ALL';
  maxAge?: number;
  maxPrice?: number;
  minStars?: number;
  attr?: AttrKey | '';
  minAttr?: number;
  minRating?: number;
  /** Matches when the upper bound of the scouted potential range reaches this. */
  minPotential?: number;
  division?: number;
  country?: string;
  listedOnly?: boolean;
  source?: 'all' | 'free' | 'clubs';
  sort?: 'rating' | 'price' | 'potential' | 'age';
};
export function searchMarket(s: GameState, f: MarketFilter): Player[] {
  const q = (f.q ?? '').trim().toLowerCase();
  const pool = [...(f.source === 'clubs' ? [] : s.market), ...(f.source === 'free' ? [] : (s.rivals ?? []))];
  const clubName = (id: string) => s.clubs.find((c) => c.id === id)?.name.toLowerCase() ?? '';
  const divOf = (id: string) => s.clubs.find((c) => c.id === id)?.division ?? -1;
  const ab = new Map<string, [number, number]>(), po = new Map<string, [number, number]>();
  const abR = (p: Player) => ab.get(p.id) ?? (ab.set(p.id, abilityRange(s, p)), ab.get(p.id)!);
  const poR = (p: Player) => po.get(p.id) ?? (po.set(p.id, potentialRange(s, p)), po.get(p.id)!);
  const out = pool.filter(
    (p) =>
      (!q || p.name.toLowerCase().includes(q) || clubName(p.clubId).includes(q)) &&
      (!f.position || f.position === 'ALL' || p.position === f.position || slotPeek(p) === f.position) &&
      (!f.maxAge || p.age <= f.maxAge) &&
      (!f.minRating || abR(p)[1] >= f.minRating) &&
      (!f.minPotential || poR(p)[1] >= f.minPotential) &&
      (f.division === undefined || divOf(p.clubId) === f.division) &&
      (!f.country || (p.clubId !== 'market' && league(divOf(p.clubId)).country === f.country)) &&
      (!f.maxPrice || askingPrice(p, s) <= f.maxPrice) &&
      (!f.minStars || potentialStars({ potential: poR(p)[1] }) >= f.minStars) &&
      (!f.attr || attributes(p)[f.attr] >= (f.minAttr ?? 0)) &&
      (!f.listedOnly || p.listed || p.clubId === 'market'),
  );
  const key = f.sort ?? 'rating';
  out.sort((a, b) =>
    key === 'price' ? askingPrice(a, s) - askingPrice(b, s) : key === 'age' ? a.age - b.age
      : key === 'potential' ? poR(b)[0] + poR(b)[1] - poR(a)[0] - poR(a)[1] : abR(b)[0] + abR(b)[1] - abR(a)[0] - abR(a)[1],
  );
  return out;
}
export function addNews(s: GameState, line: string) {
  s.news = [`W${s.week + 1}: ${line}`, ...(s.news ?? [])].slice(0, 25);
}
export function toggleListed(s: GameState, id: string): GameState {
  const p = s.players.find((x) => x.id === id && x.clubId === s.clubId && !x.loan);
  if (s.match || !p) return s;
  const b = copy(s),
    t = b.players.find((x) => x.id === id)!;
  t.listed = !t.listed;
  if (!t.listed) b.bids = (b.bids ?? []).filter((x) => x.playerId !== id);
  if (t.listed) addNews(b, `📋 ${club(b).short} transfer-list ${t.name}.`);
  return b;
}
export function acceptBid(s: GameState, bidId: string): [GameState, string] {
  const bid = s.bids?.find((x) => x.id === bidId);
  const team = s.players.filter((p) => p.clubId === s.clubId);
  const p = bid && team.find((x) => x.id === bid.playerId);
  if (s.match || !bid || !p) return [s, 'That bid has expired.'];
  if (team.length <= 14) return [s, 'You need at least 14 players. Sign a replacement first.'];
  const blocked = investmentTransferBlock(s, bid.clubId, bid.fee, p.wage); if (blocked) return [s, blocked];
  if (!s.clubs.some(c => c.id === bid.clubId)) return [s, 'The buying club is unavailable.'];
  if (agreedFor(s, p.id)) return [s, `${p.name} already has an agreed deal. Withdraw it first.`];
  if ((s.agreed ?? []).some((d) => d.swapId === p.id)) return [s, `${p.name} is part of an agreed swap. Withdraw that deal first.`];
  const b = copy(s),
    t = b.players.find((x) => x.id === p.id)!,
    buyer = b.clubs.find((c) => c.id === bid.clubId)!;
  if (!windowOpen(b)) {
    // 3.10: window shut — shake hands now; he stays in the squad and the move completes when the window opens.
    if ((b.agreed ?? []).length >= 6) return [s, 'You already have six deals agreed. Withdraw one first.'];
    b.bids = (b.bids ?? []).filter((x) => x.playerId !== t.id);
    b.agreed = [...(b.agreed ?? []), { id: `ag-${b.season}-${b.week}-sell-${t.id}`, kind: 'sell' as const, playerId: t.id, clubId: buyer.id, fee: bid.fee, season: b.season, week: b.week }];
    addNews(b, `🤝 Handshake agreed: ${t.name} to ${buyer.short} for £${bid.fee}k — completes ${windowWeekText(b)}.`);
    return [b, `Agreed: ${t.name} to ${buyer.name} for £${bid.fee}k. Completes when the window opens (${windowWeekText(b)}).`];
  }
  executeSale(b, t, buyer, bid.fee);
  return [b, `${t.name} sold to ${buyer.name} for £${bid.fee}k.`];
}

/** 3.10: the money-and-squad side of a completed sale, shared by in-window acceptances and agreed sales completing later. */
export function executeSale(b: GameState, t: Player, buyer: Club, fee: number) {
  b.players = b.players.filter((x) => x.id !== t.id);
  if (t.rating >= club(b).rating + 4 || (t.goals ?? 0) >= 8) fanNote(b, `Sold fan favourite ${t.name}`, -10);
  if (t.starting) {
    const own = b.players.filter((x) => x.clubId === b.clubId && !x.starting && !x.injured);
    const sub = own.filter((x) => x.position === t.position).sort((x, y) => y.rating - x.rating)[0] ??
      own.filter((x) => (t.position === 'GK') === (x.position === 'GK')).sort((x, y) => y.rating - x.rating)[0] ??
      b.players.filter((x) => x.clubId === b.clubId && !x.starting).sort((x, y) => y.rating - x.rating)[0];
    if (sub) sub.starting = true;
  }
  Object.assign(t, { clubId: buyer.id, starting: false, listed: false, goals: 0, assists: 0 });
  b.rivals = [...(b.rivals ?? []), t];
  const former = t.sellOn?.clubId;
  sync(b, 'deals'); const received = saleIncome(b, t, fee);
  investmentTransferPayment(b, former, 'sales', fee - received); b.budget += received; book(b, 'sales', received);
  investmentTransferPayment(b, buyer.id, 'signings', fee);
  delete t.clause;
  if (t.age <= 23) b.sellOns = [...(b.sellOns ?? []), { playerId: t.id, name: t.name, pct: 15 }].slice(-20);
  b.bids = (b.bids ?? []).filter((x) => x.playerId !== t.id);
  addNews(b, `💰 ${t.name} leaves ${club(b).short} for ${buyer.short} (£${fee}k).`);
  b.headlines = [`${t.name} sold to ${buyer.name} for £${fee}k.`, ...b.headlines].slice(0, 6);
}
export function rejectBid(s: GameState, bidId: string): GameState {
  const bid = s.bids?.find((x) => x.id === bidId);
  if (!bid) return s;
  const b = copy(s);
  b.bids = b.bids!.filter((x) => x.id !== bidId);
  const p = b.players.find((x) => x.id === bid.playerId);
  if (p && !p.listed && p.personality === 'Ambitious' && bid.fee > p.price * 1.1) p.morale = clamp(p.morale - 8);
  return b;
}
/** 3.9: counter an incoming bid. The buying club answers with its own stance (need, budget, alternatives, deadline);
 *  its bid only ever rises (no random 'meet halfway'), it has limited patience, and a figure inside its ceiling is agreed. */
export function counterBid(s: GameState, bidId: string, ask: number): [GameState, string] {
  const bid = s.bids?.find((x) => x.id === bidId);
  const p = bid && s.players.find((x) => x.id === bid.playerId && x.clubId === s.clubId);
  const buyer = bid && s.clubs.find((c) => c.id === bid.clubId);
  if (s.match || !bid || !p || !buyer || !Number.isFinite(ask)) return [s, 'That bid has expired.'];
  if (ask <= bid.fee) return [s, 'Counter higher than their bid, or just accept it.'];
  const st = buyerStance(s, p, buyer, bid.fee, deadlineDay(s)), key = `sell:${bidId}`, deal = dealOf(s, key);
  st.floor = Math.max(st.floor, Math.round(bid.fee * 1.05)); // a club that bid X will always stretch ~5%
  const b = copy(s), nb = b.bids!.find((x) => x.id === bidId)!;
  const why = `(${st.reasons.join(' · ')})`;
  if (ask <= st.floor) { nb.fee = Math.round(ask); setDeal(b, key, undefined); return [b, `${buyer.short} agree to £${nb.fee}k. Accept to complete the sale.`]; }
  const r = nextRound(deal, st.rounds, ask > st.floor * 1.5);
  if (r.out || ask > st.floor * 2) { b.bids = b.bids!.filter((x) => x.id !== bidId); setDeal(b, key, undefined); return [b, `${buyer.short} pull out of the deal for ${p.name}. ${why}`]; }
  const raised = towards(bid.fee, Math.min(st.floor, Math.max(bid.fee + 1, Math.round(bid.fee + (ask - bid.fee) * st.soften))), 'up');
  nb.fee = raised; setDeal(b, key, { rounds: r.used, counter: raised, insults: r.insults });
  return [b, `${buyer.short} ${raised > bid.fee ? `improve their bid to £${raised}k` : `stay at £${raised}k`}. ${r.left} round${r.left === 1 ? '' : 's'} left. ${why}`];
}
function transferWeek(b: GameState) {
  b.bids = [];
  const rivals = (b.rivals ??= []);
  // 3.10: nobody tied to an agreed deal (target, sale or pending swap) is bid for, sold or traded behind the handshake.
  const agreedIds = new Set((b.agreed ?? []).flatMap((d) => [d.playerId, ...(d.swapId ? [d.swapId] : [])]));
  if (!windowOpen(b)) {
    // 3.10: the window is shut, but listed players still attract bids — sales are agreed now and complete when it opens.
    for (const p of b.players.filter((x) => x.clubId === b.clubId && !x.loan && x.listed)) {
      if (b.bids.length >= 2) break;
      if (agreedIds.has(p.id) || next(b) >= 0.25) continue;
      const buyers = b.clubs.filter((c) => c.id !== b.clubId && c.rating >= p.rating - 12);
      if (!buyers.length) continue;
      const buyer = pick(b, buyers);
      const fee = Math.round(p.price * (0.7 + next(b) * 0.3));
      b.bids.push({ id: `bid-${b.season}-${b.week}-${p.id}`, playerId: p.id, clubId: buyer.id, fee });
    }
    if (b.bids.length) addNews(b, `📨 ${b.bids.length} bid${b.bids.length > 1 ? 's' : ''} received for your listed players.`);
    pruneDeals(b);
    return;
  }
  const dd = deadlineDay(b) ? 1.7 : 1;
  const ours = club(b);
  // Incoming bids for our players
  const own = b.players.filter((p) => p.clubId === b.clubId && !p.loan);
  for (const p of own) {
    if (b.bids.length >= 4) break;
    if (agreedIds.has(p.id)) continue;
    const chance = p.listed ? 0.45 : p.rating >= ours.rating + 4 ? 0.1 : 0.02; // even through the window, no deadline pile-up
    if (next(b) >= chance) continue;
    const buyers = b.clubs.filter((c) => c.id !== b.clubId && c.rating >= p.rating - 12);
    if (!buyers.length) continue;
    const buyer = pick(b, buyers);
    const fee = Math.round(p.price * (p.listed ? 0.7 + next(b) * 0.3 : 1.0 + next(b) * 0.35) * (dd > 1 ? 1.1 : 1));
    b.bids.push({ id: `bid-${b.season}-${b.week}-${p.id}`, playerId: p.id, clubId: buyer.id, fee });
  }
  // Release clauses on our players can be triggered by richer clubs
  for (const p of b.players.filter((x) => x.clubId === b.clubId && x.clause && !x.loan)) {
    if (agreedIds.has(p.id)) continue;
    if (b.players.filter((x) => x.clubId === b.clubId).length <= 14) break;
    if (p.clause! > p.price * 1.6 || next(b) >= 0.06) continue;
    const buyer = pick(b, b.clubs.filter((c) => c.id !== b.clubId));
    b.bids.push({ id: `clause-${b.season}-${b.week}-${p.id}`, playerId: p.id, clubId: buyer.id, fee: p.clause! });
    const [after] = acceptBid(b, `clause-${b.season}-${b.week}-${p.id}`);
    Object.assign(b, after);
    addNews(b, `🚨 ${buyer.short} trigger ${p.name}'s £${p.clause}k release clause.`);
  }
  if (b.bids.length) addNews(b, `📨 ${b.bids.length} bid${b.bids.length > 1 ? 's' : ''} received for your players.`);
  // AI clubs trade with each other
  const moves = int(b, 0, deadlineDay(b) ? 3 : 1);
  for (let k = 0; k < moves; k++) {
    const p = pick(b, rivals);
    if (agreedIds.has(p.id)) continue; // never trade a player who has already shaken hands with us
    const from = b.clubs.find((c) => c.id === p.clubId)!;
    if (rivals.filter((x) => x.clubId === from.id).length <= 13) continue;
    const to = pick(b, b.clubs.filter((c) => c.id !== b.clubId && c.id !== from.id));
    const draw = Math.round(p.price * (0.9 + next(b) * 0.5));
    // 3.9: AI clubs bargain with the same stances you face — no deal when the buyer's ceiling is below the seller's floor.
    const sFloor = sellerStance(b, p, from, askingPrice(p, b), deadlineDay(b)).floor, bMax = buyerStance(b, p, to, draw, deadlineDay(b)).floor;
    if (bMax < sFloor) continue;
    const fee = Math.min(bMax, Math.max(sFloor, draw));
    if (b.investments) { if (!makeTransfer(b, to.id, p.id, fee, false)) continue; }
    if (!b.investments) sellOnReceipt(b, p, fee);
    p.clubId = to.id;
    p.listed = false;
    delete p.counter;
    addNews(b, `🔁 ${p.name} (${p.position}, ${p.rating}) moves from ${from.short} to ${to.short} for £${fee}k.`);
  }
  // Clubs keep squads topped up and occasionally list players
  for (const c of b.clubs) {
    if (c.id === b.clubId) continue;
    const squad = rivals.filter((x) => x.clubId === c.id);
    if (squad.length < 14) rivals.push(rivalPlayer(b, c, 100 + b.week * 10 + squad.length, pick(b, POSITIONS)));
    if (squad.length > 17) squad.sort((x, y) => x.rating - y.rating)[0]!.listed = true;
  }
  if (deadlineDay(b)) addNews(b, '⏰ Deadline day! The window shuts after this week.');
  pruneDeals(b);
}
function rollRivals(b: GameState) {
  const rivals = b.rivals ?? [];
  const retiring: Player[] = [];
  b.rivals = [];
  for (const p of rivals) {
    p.age++;
    p.goals = 0;
    p.assists = 0;
    delete p.counter;
    if (retires(b, p)) { retiring.push(p); continue; }
    developRival(b, p);
    b.rivals.push(p);
  }
  for (const p of retiring) spawnRegen(b, p);
  const stars = retiring.filter((p) => (p.peak ?? p.rating) >= 72);
  if (stars.length) addNews(b, `👴 Retirements: ${stars.slice(0, 3).map((p) => p.name).join(', ')}${stars.length > 3 ? ` and ${stars.length - 3} more` : ''}. Watch for their regens.`);
  for (const c of b.clubs) {
    if (c.id === b.clubId) continue;
    let n = b.rivals.filter((x) => x.clubId === c.id).length;
    while (n < 14) b.rivals.push(rivalPlayer(b, c, 200 + n++, pick(b, POSITIONS), true));
  }
  keepKeepers(b);
  b.news = [`Season ${b.season}: the summer window is open!`, ...(b.news ?? [])].slice(0, 25);
}

// ---------- Board objectives, sacking and job offers ----------
function divisionRank(s: GameState, id: string) {
  const c = s.clubs.find((x) => x.id === id)!;
  return s.clubs.filter((x) => x.division === c.division).sort((a, b) => b.rating - a.rating).findIndex((x) => x.id === id) + 1;
}
export function boardTarget(s: GameState): Board {
  const c = club(s),
    rank = divisionRank(s, s.clubId);
  const size = s.clubs.filter((x) => x.division === c.division).length;
  const target = Math.min(size - 3, Math.max(1, rank + (s.trust >= 70 ? -1 : 1)));
  const objective =
    league(c.division).tier === 2
      ? target <= 2
        ? 'Win promotion to the top flight'
        : `Finish in the top ${target} and build for promotion`
      : target <= 3
        ? `Challenge for the title (top ${target})`
        : target >= size - 3
          ? `Avoid the drop (${size - 3}th or better)`
          : `Finish in the top ${target}`;
  return { target, objective, warnings: 0 };
}
function leaguePos(s: GameState) {
  return standings(s).filter((c) => c.division === club(s).division).findIndex((c) => c.id === s.clubId) + 1;
}
function makeOffers(s: GameState, better: boolean) {
  // Scaled by manager reputation; never leaves a sacked manager without a way back.
  s.offers = reputationOffers(s, better);
}
export function boardWeek(s: GameState) {
  if (s.sacked) return;
  const b = (s.board ??= boardTarget(s));
  const pos = leaguePos(s);
  if (s.week >= 6 && pos > b.target + 3 && s.trust < 45 / level(s).patience && b.warnings < 2 && s.week % 3 === 0) {
    b.warnings++;
    s.trust = clamp(s.trust - 4);
    s.headlines = [`📉 Board warning ${b.warnings}/2: results must improve (${b.objective.toLowerCase()}).`, ...s.headlines].slice(0, 6);
  }
  if (s.trust <= 12 / level(s).patience && s.week >= 4 && (pos > b.target || s.budget < 0)) sack(s, 'The board has lost faith after a run of poor results.');
}
const vhash = (str: string) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
/** Owner-Director: every 4 weeks, if fans have collapsed or investors hold a big stake, a vote may force a sale. */
export function ownerVoteWeek(s: GameState) {
  if (s.mode !== 'owner' || s.sacked || s.week < 6 || s.week % 4) return;
  const risk = voteRisk(s);
  if (!risk) return;
  if (vhash(`${s.seed}|vote|${s.season}|${s.week}`) % 100 < risk) {
    if (s.investments) {
      s.trust = Math.max(15, s.trust - 5);
      s.headlines = ['🗳️ Fans demand changes. Your shares remain yours; review the manager and club strategy.', ...s.headlines].slice(0, 6);
    } else {
      // 3.1: a forced sale buys your shares out at the market bid (90% of share price), it doesn't confiscate them.
      const stake = myStake(s), paid = Math.round(sharePrice(s) * stake * 0.9);
      wallet(s).cash += paid; s.investor = { stakes: 100, raised: s.investor?.raised ?? 0 };
      sack(s, `Shareholders and fans forced a vote and you were made to sell your ${stake}% for £${paid}k.`, true);
    }
  } else {
    s.trust = clamp(s.trust - 3);
    s.headlines = [`🗳️ You survive a shareholder vote (${risk}% risk). Win the fans back fast.`, ...s.headlines].slice(0, 6);
  }
}
function sack(s: GameState, why: string, forced = false) {
  if (!forced && (s.mode === 'chairman' || s.mode === 'owner')) {
    // An owner can't be sacked: the vote fails, but the pressure lands on the hired manager.
    // 3.2: a failed motion never *raises* trust (it used to reset to 35); instead motions cool down for 6 weeks.
    const now = s.season * 18 + s.week;
    if (s.noConfAt !== undefined && now - s.noConfAt < 6) return;
    s.noConfAt = now;
    // 3.1: never dismiss the hired manager behind the owner's back; he stays until contractEnd unless the owner sacks him.
    const m = s.hiredManager;
    s.fans = clamp(s.fans - 5);
    s.headlines = [`🏛️ No-confidence motion fails: you own the club.${m ? ` The board want answers from ${m.name}; he stays under contract unless you sack him (Club → Board).` : ''}`, ...s.headlines].slice(0, 6);
    return;
  }
  s.sacked = true;
  repSacked(s);
  makeOffers(s, false);
  s.headlines = [`❌ Sacked! ${why}`, ...s.headlines].slice(0, 6);
}
function boardReview(s: GameState, pos: number, outcome: string) {
  const b = s.board ?? boardTarget(s);
  const met = pos <= b.target || outcome === 'Promoted' || outcome === 'Champions';
  if (met) {
    s.trust = clamp(s.trust + 6);
    s.budget += 300;
    s.headlines = [`✅ Board objective met: ${b.objective}. Bonus £300k.`, ...s.headlines];
    if (pos <= Math.max(1, b.target - 2) || outcome === 'Champions') makeOffers(s, true);
  } else if (pos >= b.target + 4 || outcome === 'Relegated') {
    sack(s, `Objective missed: ${b.objective.toLowerCase()}.`);
  } else {
    s.trust = clamp(s.trust - 8);
    s.headlines = [`⚠️ Board objective missed: ${b.objective}. They expect more.`, ...s.headlines];
  }
}
export function pickXI(s: GameState) {
  const own = s.players.filter((p) => p.clubId === s.clubId);
  own.forEach((p) => (p.starting = false));
  const fit = own.filter((p) => !p.injured);
  const gk = (fit.filter((p) => p.position === 'GK').sort((a, b) => b.rating - a.rating)[0] ??
    own.filter((p) => p.position === 'GK').sort((a, b) => b.rating - a.rating)[0]);
  if (gk) gk.starting = true;
  [...fit, ...own.filter((p) => p.injured)]
    .filter((p) => p.position !== 'GK')
    .sort((a, b) => b.rating - a.rating)
    .slice(0, gk ? 10 : 11)
    .forEach((p) => (p.starting = true));
}
/** Accept a job offer: your old squad stays behind and you inherit the new club's players. */
export function takeJob(s: GameState, clubId: string): GameState {
  if (s.match || !s.offers?.includes(clubId) || clubId === s.clubId) return s;
  const b = copy(s),
    old = club(b),
    target = b.clubs.find((c) => c.id === clubId)!;
  const mine = b.players.filter((p) => p.clubId === old.id && !p.loan);
  mine.forEach((p) => Object.assign(p, { starting: false, listed: false }));
  const theirs = (b.rivals ?? []).filter((p) => p.clubId === clubId);
  b.rivals = [...(b.rivals ?? []).filter((p) => p.clubId !== clubId), ...mine];
  b.players = theirs.map((p) => {
    delete p.counter;
    return Object.assign(p, { listed: false, contract: Math.max(1, p.contract ?? 2) });
  });
  leaveInvestmentJob(b, clubId);
  moveWallet(b, clubId);
  b.clubId = clubId;
  joinInvestmentJob(b);
  while (b.players.length < 14 || !b.players.some((p) => p.position === 'GK'))
    b.players.push(makePlayer(b, clubId, 300 + b.players.length, b.players.some((p) => p.position === 'GK') ? pick(b, POSITIONS) : 'GK', target.rating - 8));
  b.players.sort((x, y) => y.rating - x.rating);
  b.rivals.push(...b.players.splice(25));
  // Never leave the new squad short of keepers (the cut above can drop a low-rated GK).
  while (b.players.filter((p) => p.position === 'GK').length < 2) {
    const out = [...b.players].reverse().find((p) => p.position !== 'GK');
    if (b.players.length >= 25 && out) { b.players = b.players.filter((p) => p !== out); b.rivals.push(out); }
    b.players.push(makePlayer(b, clubId, 300 + b.players.length + b.rivals.length, 'GK', target.rating - 8));
  }
  pickXI(b);
  b.players.forEach((p) => (p.clubId = clubId));
  if (!b.investments) b.instalments = [];
  b.bids = [];
  b.agreed = []; // 3.10: handshakes died with the old job — never complete a deal into your new club
  b.offers = [];
  b.trust = 60;
  b.fans = clamp(b.fans - 5);
  b.sacked = false;
  b.resigned = false;
  b.vacancies = (b.vacancies ?? []).filter((v) => v.clubId !== clubId);
  b.board = boardTarget(b);
  delete b.wageBudget;
  refreshWageBudget(b);
  b.headlines = [`🤝 You are the new manager of ${target.name}!`, ...b.headlines].slice(0, 6);
  addNews(b, `🎙️ ${target.short} appoint a new manager, who leaves ${old.short}.`);
  return b;
}
export function declineOffers(s: GameState): GameState {
  if (s.sacked || !s.offers?.length) return s;
  const b = copy(s);
  b.offers = [];
  b.trust = clamp(b.trust + 3);
  b.headlines = ['You turn down the approaches. The board appreciates your loyalty.', ...b.headlines].slice(0, 6);
  return b;
}

// ---------- Knockout cup ----------
export const CUP_WEEKS = [4, 8, 12, 16];
export const CUP_ROUNDS = ['Round of 16', 'Quarter-final', 'Semi-final', 'Final'];
export const CUP_PRIZE = [120, 200, 350, 600];
export const cupClubs = (s: GameState) => s.clubs.filter((c) => sameCountry(c.division, club(s).division));
function newCup(s: GameState, winners: Cup['winners'], wins = 0): Cup {
  const pool = [...cupClubs(s)].sort((a, b) => b.rating - a.rating);
  const alive = [s.clubId, ...pool.filter((c) => c.id !== s.clubId).map((c) => c.id)].slice(0, 16);
  alive.sort(() => next(s) - 0.5);
  return { season: s.season, round: 0, alive, log: [], winners: winners.slice(0, 30), wins };
}
export function cupOpponent(s: GameState, c = s.cup) {
  if (!c || c.round > 3) return null;
  const i = c.alive.indexOf(s.clubId);
  if (i < 0) return null;
  return s.clubs.find((x) => x.id === c.alive[i ^ 1]) ?? null;
}
/** League Cup: second domestic knockout on its own midweeks, smaller prizes. */
export const LCUP_WEEKS = [2, 5, 9, 13];
export const LCUP_PRIZE = [60, 100, 180, 300];
/** League Cup draw: same domestic field as the Cup, drawn with its own seed so it doesn't disturb the main random stream. */
function newLeagueCup(s: GameState, winners: Cup['winners'], wins = 0): Cup {
  const pool = [...cupClubs(s)].sort((a, b) => b.rating - a.rating);
  const alive = [s.clubId, ...pool.filter((c) => c.id !== s.clubId).map((c) => c.id)].slice(0, 16);
  let h = s.season * 7919 + 17;
  for (const ch of s.clubId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  for (let i = alive.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [alive[i], alive[j]] = [alive[j]!, alive[i]!]; }
  return { season: s.season, round: 0, alive, log: [], winners: winners.slice(0, 30), wins };
}
export function validCup(c: unknown, s?: GameState): c is Cup {
  const x = c as Cup;
  return !!x && (!s || (Array.isArray(x.alive) && x.alive.every((id) => s.clubs.some((k) => k.id === id)))) && typeof x === 'object' && Number.isInteger(x.season) && Number.isInteger(x.round) && x.round >= 0 && x.round <= 4 &&
    Array.isArray(x.alive) && x.alive.every((id) => typeof id === 'string') && Array.isArray(x.log) && x.log.every((l) => typeof l === 'string') &&
    Array.isArray(x.winners) && x.winners.every((w) => w && typeof w.clubId === 'string' && Number.isInteger(w.season)) && Number.isInteger(x.wins);
}
export const EURO_WEEKS = [6, 10, 14, 17];
export const EURO_PRIZE = [300, 500, 800, 1500];
/** Continental cup: top finishers from the big leagues, topped up by the strongest remaining clubs. */
export function newEuro(s: GameState, byRating = false): Cup {
  const prev = s.euro;
  const table = byRating ? [...s.clubs].sort((a, b) => a.division - b.division || b.rating - a.rating) : standings(s);
  const picked: string[] = [];
  for (const [div, n] of Object.entries(EURO_QUOTA))
    picked.push(...table.filter((c) => c.division === +div).slice(0, n).map((c) => c.id));
  for (const c of [...s.clubs].sort((a, b) => b.rating - a.rating)) if (picked.length < 16 && !picked.includes(c.id)) picked.push(c.id);
  const alive = picked.slice(0, 16).sort(() => next(s) - 0.5);
  return { season: s.season + (byRating ? 0 : 1), round: 0, alive, log: [], winners: (prev?.winners ?? []).slice(0, 30), wins: prev?.wins ?? 0 };
}
/** Continental Trophy: second-tier continental cup on its own midweeks, mid-size prizes. */
export const EURO2_WEEKS = [3, 7, 11, 15];
export const EURO2_PRIZE = [180, 300, 500, 900];
/** Entrants (never Champions Cup clubs): this season's national cup winner, the next-best league finishers
 *  (half the Champions Cup quota, rounded up, per big league), each big league's second-tier champions, then the strongest others. */
export function newEuro2(s: GameState, byRating = false, euroIds: string[] = s.euro?.alive ?? []): Cup {
  const prev = s.euro2;
  const table = byRating ? [...s.clubs].sort((a, b) => a.division - b.division || b.rating - a.rating) : standings(s);
  const out = new Set(euroIds), picked: string[] = [];
  const add = (id?: string) => { if (id && !out.has(id) && !picked.includes(id) && s.clubs.some((c) => c.id === id)) picked.push(id); };
  const cw = s.cup?.winners[0];
  if (!byRating && cw && cw.season === s.season) add(cw.clubId);
  for (const [div, n] of Object.entries(EURO_QUOTA))
    table.filter((c) => c.division === +div && !out.has(c.id)).slice(0, Math.ceil(n / 2)).forEach((c) => add(c.id));
  for (const p of PYRAMID) if (EURO_QUOTA[p.top]) add(table.find((c) => c.division === p.second)?.id);
  for (const c of [...s.clubs].sort((a, b) => b.rating - a.rating)) if (picked.length < 16) add(c.id);
  const alive = picked.slice(0, 16);
  let h = (s.season + (byRating ? 0 : 1)) * 104729 + 7;
  const rnd = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  for (let i = alive.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [alive[i], alive[j]] = [alive[j]!, alive[i]!]; }
  return { season: s.season + (byRating ? 0 : 1), round: 0, alive, log: [], winners: (prev?.winners ?? []).slice(0, 30), wins: prev?.wins ?? 0 };
}
function runCup(b: GameState, c: Cup | undefined, weeks: number[], prizes: number[], label: string) {
  if (!c || c.round > 3 || weeks[c.round] !== b.week) return;
  const winners: string[] = [];
  for (let i = 0; i + 1 < c.alive.length; i += 2) {
    const h = b.clubs.find((x) => x.id === c.alive[i])!,
      a = b.clubs.find((x) => x.id === c.alive[i + 1])!;
    const ours = h.id === b.clubId || a.id === b.clubId;
    const load = ours ? midweekLoad(b) : 0;
    const boost = (x: Club) => (x.id === b.clubId ? { ...x, rating: Math.round(strength(b, true)) + load } : squadClub(b, x));
    let [gh, ga] = simulateScore(b, boost(h), boost(a));
    let pens = '';
    if (gh === ga) {
      const hw = next(b) < 0.5;
      pens = ` (${hw ? h.short : a.short} win on penalties)`;
      winners.push(hw ? h.id : a.id);
    } else winners.push(gh > ga ? h.id : a.id);
    const line = `${CUP_ROUNDS[c.round]}: ${h.short} ${gh}–${ga} ${a.short}${pens}`;
    if (ours) {
      c.log.unshift(line);
      const won = winners[winners.length - 1] === b.clubId;
      if (won) {
        b.budget += prizes[c.round]!;
        book(b, 'prize', prizes[c.round]!);
        b.fans = clamp(b.fans + 2);
      }
      b.headlines = [`🏆 ${label} ${line}${won ? ` · prize £${prizes[c.round]}k` : ' · knocked out'}`, ...b.headlines].slice(0, 6);
    }
  }
  c.alive = winners;
  c.round++;
  if (c.round === 4) {
    const w = winners[0]!;
    c.winners.unshift({ season: b.season, clubId: w });
    const wc = b.clubs.find((x) => x.id === w)!;
    if (w === b.clubId) {
      c.wins++;
      addTrophy(b, label);
      b.trust = clamp(b.trust + 10);
      b.headlines = [`🏆 ${label.toUpperCase()} WINNERS! The trophy is coming home.`, ...b.headlines].slice(0, 6);
    }
    addNews(b, `🏆 ${wc.name} win the ${label}.`);
  }
}

export function priceFor(rating: number, age: number) {
  const base = Math.max(65, Math.round((rating - 30) * 7 + (24 - age) * 5));
  return Math.round(base * (rating > 65 ? 1 + (rating - 65) * 0.15 : 1));
}
/** Give famous look-alike stars to their club's squad. */
function applyStars(_s: GameState, c: Club, squad: Player[]) {
  const used = new Set<string>();
  const clubRating = _s.clubs.find((x) => x.id === c.id)?.rating ?? 70;
  const leagueLevel = clamp(Math.round((88 - clubRating) / 8) + 1, 1, 5);
  for (const st of starsFor(c.id)) {
    const p = squad.find((x) => x.position === st.position && !used.has(x.id)) ?? squad.find((x) => !used.has(x.id) && x.position !== 'GK');
    if (!p) continue;
    used.add(p.id);
    Object.assign(p, {
      name: st.name,
      age: st.age,
      rating: st.rating,
      position: st.position,
      potential: spawnPotential({ id: p.id, rating: st.rating, age: st.age, position: st.position, academy: 0, leagueLevel }),
      price: priceFor(st.rating, st.age),
      wage: Math.max(2, Math.round(st.rating / 5)),
    });
  }
}
export function renameClub(s: GameState, id: string, name: string): GameState {
  const n = name.trim().replace(/\s+/g, ' ');
  if (n.length < 2 || n.length > 32 || !s.clubs.some((c) => c.id === id)) return s;
  const b = copy(s),
    c = b.clubs.find((x) => x.id === id)!;
  c.name = n;
  c.short = n.split(' ').slice(-1)[0]!.slice(0, 14);
  return b;
}
export { LEAGUES };
