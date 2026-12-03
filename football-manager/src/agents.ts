import type { GameState, Player } from './game.ts';
import { askingPrice, clamp, club, copy, int, next, pick } from './game.ts';
import { investmentTransferBlock, investmentTransferPayment } from './investments.ts';
import { book, sync } from './finance.ts';
import { reputation } from './jobs.ts';

/** An inbox message: an agent touting a client, or a free agent approaching you. */
export type AgentMsg = { id: string; kind: 'agent' | 'free'; playerId: string; wage: number; week: number; season: number };
export type FreeOffer = { wage: number; years: number; bonus: number };

export const agentMsgs = (s: GameState) => s.agentMsgs ?? [];
/** Best player rating that would consider joining, from reputation and club rating. */
export function ceiling(s: GameState) {
  const rep = s.reputation ?? reputation(s);
  return Math.round(Math.max(club(s).rating + 4, 56 + rep * 0.32));
}
const age = (s: GameState, m: AgentMsg) => (s.season - m.season) * 40 + s.week - m.week;
export const findPlayer = (s: GameState, id: string): Player | undefined =>
  s.market.find((p) => p.id === id) ?? s.rivals?.find((p) => p.id === id);

/** The inbox's live offers — pitches still actionable and bids for players still in the squad.
 *  One predicate shared by the inbox list and the unread badge, so the two can never disagree. */
export function activeOffers(s: GameState): { msgs: AgentMsg[]; bids: NonNullable<GameState['bids']> } {
  const weeksLeft = (m: { week: number; season: number }) => 3 - ((s.season - m.season) * 18 + s.week - m.week);
  const msgs = agentMsgs(s).filter((m) => {
    const p = findPlayer(s, m.playerId);
    if (!p || weeksLeft(m) <= 0) return false; // expired pitches are never actionable
    return m.kind === 'free' ? p.clubId === 'market' : p.clubId !== s.clubId; // or he has joined us / is no longer available
  });
  const bids = (s.bids ?? []).filter((b) => s.players.find((x) => x.id === b.playerId));
  return { msgs, bids };
}

export function agentText(s: GameState, m: AgentMsg) {
  const p = findPlayer(s, m.playerId);
  if (!p) return 'This player is no longer available.';
  const from = s.clubs.find((c) => c.id === p.clubId)?.short;
  return m.kind === 'agent'
    ? `Agent of ${p.name} (${from ?? 'free'}) says he'd join you for £${m.wage}k wages.`
    : `${p.name} is a free agent and wants to join you: £${m.wage}k a week, no fee.`;
}

/** Weekly: expire stale messages, then maybe add agent pitches and free-agent approaches. */
export function agentsWeek(b: GameState) {
  b.agentMsgs = agentMsgs(b).filter((m) => age(b, m) <= 3 && findPlayer(b, m.playerId));
  const cap = ceiling(b), floor = club(b).rating - 8;
  const taken = new Set(b.agentMsgs.map((m) => m.playerId));
  if (b.agentMsgs.length < 5 && next(b) < 0.4) {
    const pool = (b.rivals ?? []).filter(
      (p) => p.clubId !== b.clubId && p.rating >= floor && p.rating <= cap && askingPrice(p, b) <= Math.max(300, b.budget * 1.2) && !taken.has(p.id),
    );
    if (pool.length) {
      const p = pick(b, pool);
      b.agentMsgs.push({ id: `ag${b.season}-${b.week}-${int(b, 0, 99999)}`, kind: 'agent', playerId: p.id, wage: Math.round(p.wage * (1.05 + next(b) * 0.3)), week: b.week, season: b.season });
    }
  }
  if (b.agentMsgs.length < 5 && next(b) < 0.3) {
    const pool = b.market.filter((p) => p.rating <= cap && !taken.has(p.id));
    if (pool.length) {
      const p = pick(b, pool);
      b.agentMsgs.push({ id: `fa${b.season}-${b.week}-${int(b, 0, 99999)}`, kind: 'free', playerId: p.id, wage: Math.round(p.wage * (0.95 + next(b) * 0.2)), week: b.week, season: b.season });
    }
  }
}
export function declineMsg(s: GameState, id: string): GameState {
  const b = copy(s);
  b.agentMsgs = agentMsgs(b).filter((m) => m.id !== id);
  return b;
}
/** What a free agent wants per week: his message ask, or his wage plus a premium if ambitious. */
export function freeAsk(s: GameState, p: Player) {
  const m = agentMsgs(s).find((x) => x.playerId === p.id);
  return m?.wage ?? Math.round(p.wage * (p.personality === 'Ambitious' ? 1.15 : 1.05));
}
/** Sign a free agent: no fee, only wages and a signing bonus (£k). */
export function signFreeAgent(s: GameState, id: string, o: FreeOffer): [GameState, string] {
  const p = s.market.find((x) => x.id === id);
  if (s.match || !p) return [s, 'That player is no longer available.'];
  if (s.players.filter((x) => x.clubId === s.clubId).length >= 25) return [s, 'Your squad is full (25).'];
  if (o.bonus < 0 || o.wage <= 0 || o.years < 1 || o.years > 5) return [s, 'Invalid offer.'];
  const blocked = investmentTransferBlock(s, s.clubId, o.bonus, o.wage); if (blocked) return [s, blocked];
  if (o.bonus > s.budget) return [s, 'You cannot afford that signing bonus.'];
  if (p.rating > ceiling(s) + 3) return [s, `${p.name} isn't interested in a club of your stature.`];
  const ask = freeAsk(s, p);
  const worth = o.wage + o.bonus / (o.years * 12) + (o.years >= 3 && p.age >= 30 ? ask * 0.05 : 0);
  if (worth < ask * 0.95) return [s, `${p.name} turns it down. He wants about £${ask}k a week (a signing bonus helps).`];
  const b = copy(s);
  const t = b.market.find((x) => x.id === id)!;
  b.market = b.market.filter((x) => x.id !== id);
  Object.assign(t, { clubId: b.clubId, starting: false, morale: clamp(70 + (o.wage > ask ? 10 : 0)), wage: o.wage, contract: o.years, price: t.price });
  delete t.released;
  t.boughtAt = { s: b.season, w: b.week, paid: o.bonus };
  b.players.push(t);
  sync(b, 'deals'); b.budget -= o.bonus; book(b, 'signings', o.bonus); investmentTransferPayment(b, b.clubId, 'signings', o.bonus);
  b.agentMsgs = agentMsgs(b).filter((m) => m.playerId !== id);
  const msg = `${t.name} signs on a free: £${o.wage}k/wk for ${o.years} year${o.years > 1 ? 's' : ''}${o.bonus ? `, £${o.bonus}k bonus` : ''}.`;
  b.headlines = [msg, ...b.headlines].slice(0, 6);
  return [b, msg];
}
/** 3.9: moved to game.ts — the buying club's own stance, stored bid and limited rounds (negotiation.ts). */
export { counterBid } from './game.ts';
/** Released players join the free-agent pool (kept across market refreshes). */
export function release(s: GameState, p: Player) {
  const f: Player = { ...p, clubId: 'market', starting: false, listed: false, released: true, contract: 0, goals: 0, assists: 0 };
  delete f.loan; delete f.clause;
  s.market = [...s.market.filter((x) => x.id !== p.id), f].slice(-20);
}
export function validAgents(s: GameState) {
  const m = s.agentMsgs;
  if (m === undefined) return true;
  return Array.isArray(m) && m.length <= 10 && m.every((x) => x && typeof x.id === 'string' && (x.kind === 'agent' || x.kind === 'free') && typeof x.playerId === 'string' && Number.isFinite(x.wage) && x.wage >= 0 && Number.isInteger(x.week) && Number.isInteger(x.season));
}
