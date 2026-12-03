// 3.10: deals agreed outside a transfer window. The handshake is binding; the paperwork completes when the window opens.
// Nothing here ever blocks the player: agreed deals complete, lapse with a plain reason, or can be withdrawn for free.
import type { GameState } from './game.ts';
import { addNews, askingPrice, club, copy, deadlineDay, executeSale, executeSigning, windowOpen } from './game.ts';
import { dealLocked, dealOf, sellerStance, termsStance } from './negotiation.ts';
import { agentFee } from './finance.ts';
import { dofDiscount } from './staff.ts';
import { investmentTransferBlock } from './investments.ts';

export type AgreedDeal = {
  id: string;
  kind: 'buy' | 'sell';
  playerId: string;
  /** The other club: the seller for a buy, the buyer for a sell. */
  clubId: string;
  fee: number;
  wage?: number;
  years?: number;
  instalments?: boolean;
  swapId?: string;
  sellOn?: number;
  /** When the handshake happened. */
  season: number;
  week: number;
};

export const agreedOf = (s: GameState): AgreedDeal[] => s.agreed ?? [];
/** The pending agreed deal for one player, if any. */
export const agreedFor = (s: GameState, playerId: string): AgreedDeal | undefined => agreedOf(s).find((d) => d.playerId === playerId);

/* ───────────── Window helpers: one copy of the truth for every screen ───────────── */

/** Weeks until the window opens (0 while it is open). */
export function weeksToWindow(s: Pick<GameState, 'week'>): number {
  if (windowOpen(s)) return 0;
  return s.week < 9 ? 9 - s.week : 18 - s.week;
}
/** The week the next window opens in, as weeks are shown to the player (1-based, like the W10 news lines). */
export function nextWindowWeek(s: Pick<GameState, 'week'>): number {
  return windowOpen(s) ? s.week + 1 : s.week < 9 ? 10 : 1;
}
/** "week 10", or "week 1 of next season" for the winter shut-out. */
export function windowWeekText(s: Pick<GameState, 'week'>): string {
  return !windowOpen(s) && s.week > 10 ? 'week 1 of next season' : `week ${nextWindowWeek(s)}`;
}
/** Banner copy for every transfer screen. */
export function windowStatus(s: Pick<GameState, 'week'>): { open: boolean; deadline: boolean; title: string; sub: string } {
  if (windowOpen(s)) {
    if (deadlineDay(s)) return { open: true, deadline: true, title: '⏰ Deadline day', sub: 'the window shuts after this week' };
    const left = (s.week <= 3 ? 3 : 10) - s.week + 1;
    return { open: true, deadline: false, title: '🟢 Window open', sub: `${left} week${left === 1 ? '' : 's'} left` };
  }
  const w = weeksToWindow(s);
  return { open: false, deadline: false, title: '🔒 Window closed', sub: `opens in ${w} week${w === 1 ? '' : 's'} (${windowWeekText(s)})` };
}

/** What the other side last said about a transfer target, so the modal can show it for more than a toast's lifespan. */
export function dealView(s: GameState, playerId: string): { ask: number; counter?: number; feeAgreed?: number; wageCounter?: number; roundsLeft?: number; lockedWeeks: number; feeLocked: number; termsLocked: number; termsAsk?: number } {
  const p = s.market.find((x) => x.id === playerId) ?? s.rivals?.find((x) => x.id === playerId);
  const key = `buy:${playerId}`, tkey = `terms:${playerId}`;
  const fee = dealOf(s, key), terms = dealOf(s, tkey);
  const seller = p && p.clubId !== 'market' ? s.clubs.find((c) => c.id === p.clubId) : undefined;
  const st = p && seller ? sellerStance(s, p, seller, askingPrice(p, s), deadlineDay(s)) : undefined;
  // the wage ask the engine tests during a terms lock, computed as negotiate() computes it
  const starters = s.players.filter((x) => x.clubId === s.clubId && x.starting);
  const wouldStart = starters.length < 11 || (!!p && p.rating > Math.min(...starters.map((x) => x.rating)));
  const ts = p && seller ? termsStance(s, p, club(s), seller, wouldStart) : undefined;
  return {
    ask: st?.ask ?? (p ? askingPrice(p, s) : 0),
    counter: fee?.feeAgreed === undefined ? fee?.counter ?? p?.counter : undefined,
    feeAgreed: fee?.feeAgreed,
    wageCounter: terms?.counter,
    roundsLeft: st ? Math.max(0, Math.max(1, st.rounds - Math.max(0, (fee?.insults ?? 0) - 1)) - (fee?.rounds ?? 0)) : undefined,
    lockedWeeks: Math.max(dealLocked(s, key), dealLocked(s, tkey)),
    feeLocked: dealLocked(s, key),
    termsLocked: dealLocked(s, tkey),
    termsAsk: ts?.ask,
  };
}

/** Walk away from an agreed deal at any time before it completes. No penalty. */
export function withdrawAgreed(s: GameState, dealId: string): [GameState, string] {
  const d = agreedOf(s).find((x) => x.id === dealId);
  if (!d) return [s, 'That deal is no longer pending.'];
  const b = copy(s);
  b.agreed = agreedOf(b).filter((x) => x.id !== dealId);
  const p = b.players.find((x) => x.id === d.playerId) ?? b.market.find((x) => x.id === d.playerId) ?? b.rivals?.find((x) => x.id === d.playerId);
  const name = p?.name ?? 'the player';
  addNews(b, `↩️ ${club(b).short} withdraw the agreed deal for ${name}. No penalty.`);
  return [b, `Withdrawn: the deal for ${name} is off. Nothing is owed.`];
}

/* ───────────── Completion: runs from advanceWeek once the week has ticked over ───────────── */

/** Re-validate every agreed deal the moment the window opens: complete it, or let it lapse with a plain reason.
 *  Each deal is removed from the list before anything happens, so nothing can ever complete twice. */
export function completeAgreedDeals(b: GameState) {
  const deals = agreedOf(b);
  if (!deals.length || !windowOpen(b)) return;
  for (const d of [...deals]) {
    b.agreed = agreedOf(b).filter((x) => x.id !== d.id);
    if (d.kind === 'buy') completeBuy(b, d);
    else completeSell(b, d);
  }
}

function completeBuy(b: GameState, d: AgreedDeal) {
  const t = b.market.find((x) => x.id === d.playerId) ?? (b.rivals ?? []).find((x) => x.id === d.playerId);
  const seller = b.clubs.find((c) => c.id === d.clubId);
  const name = t?.name ?? 'the target';
  if (!t || !seller || t.clubId === b.clubId) return lapse(b, name, 'he is no longer available from the agreed club');
  if (t.clubId === 'market') return lapse(b, name, 'he is now a free agent — sign him directly, no fee');
  if (t.clubId !== d.clubId) return lapse(b, name, 'he has moved to another club');
  if (b.embargo) return lapse(b, name, 'the club is under a transfer embargo');
  const roster = b.players.filter((x) => x.clubId === b.clubId);
  const swap = d.swapId ? roster.find((x) => x.id === d.swapId && !x.starting && !x.loan) : undefined;
  if (d.swapId && !swap) return lapse(b, name, 'the swap player is no longer available');
  if (d.swapId && (b.agreed ?? []).some((x) => x.playerId === d.swapId || x.swapId === d.swapId))
    return lapse(b, name, 'the swap player is tied to another agreed deal');
  if (d.swapId && roster.length < 14) return lapse(b, name, 'the squad would drop below 14 players');
  if (!swap && roster.length >= 25) return lapse(b, name, 'the squad is full (25)');
  const agent = Math.round(agentFee(t, d.fee) * dofDiscount(b));
  const upfront = (d.instalments ? Math.round(d.fee * 0.4) : d.fee) + agent;
  if (b.budget < upfront) return lapse(b, name, `the budget can no longer cover the £${upfront}k upfront payment`);
  const blocked = investmentTransferBlock(b, b.clubId, d.fee, d.wage ?? t.wage);
  if (blocked) return lapse(b, name, blocked);
  executeSigning(b, t, { fee: d.fee, wage: d.wage ?? t.wage, years: d.years ?? 3, instalments: d.instalments, swapId: d.swapId, sellOn: d.sellOn }, seller, agent);
}

function completeSell(b: GameState, d: AgreedDeal) {
  const t = b.players.find((x) => x.id === d.playerId && x.clubId === b.clubId);
  const buyer = b.clubs.find((c) => c.id === d.clubId);
  const name = t?.name ?? 'your player';
  if (!t) return lapse(b, name, (b.loansOut ?? []).some((x) => x.id === d.playerId) ? 'he went out on loan' : 'he has already left the club');
  if (t.loan || (b.loansOut ?? []).some((x) => x.id === d.playerId)) return lapse(b, name, 'he went out on loan');
  if (!buyer) return lapse(b, name, 'the buying club is no longer around');
  if (b.players.filter((x) => x.clubId === b.clubId).length <= 14) return lapse(b, name, 'the squad would drop below 14 players');
  executeSale(b, t, buyer, d.fee);
}

function lapse(b: GameState, name: string, reason: string) {
  const line = `❌ Off: the agreed deal for ${name} has lapsed — ${reason}.`;
  addNews(b, line);
  b.headlines = [line, ...(b.headlines ?? [])].slice(0, 6);
}

/** Save validation: tolerant of saves without the field, strict about the shape of each entry. */
export function validAgreed(s: GameState) {
  const a = s.agreed;
  if (a === undefined) return true;
  return Array.isArray(a) && a.length <= 6 && a.every((d) =>
    !!d && typeof d.id === 'string' && (d.kind === 'buy' || d.kind === 'sell') &&
    typeof d.playerId === 'string' && typeof d.clubId === 'string' &&
    Number.isFinite(d.fee) && d.fee >= 0 &&
    (d.wage === undefined || (Number.isFinite(d.wage) && d.wage >= 0)) &&
    (d.years === undefined || (Number.isInteger(d.years) && d.years >= 1 && d.years <= 5)) &&
    (d.instalments === undefined || typeof d.instalments === 'boolean') &&
    (d.swapId === undefined || typeof d.swapId === 'string') &&
    (d.sellOn === undefined || (Number.isFinite(d.sellOn) && d.sellOn >= 0)) &&
    Number.isInteger(d.season) && Number.isInteger(d.week));
}
