// 3.2: tap any club in the league table to see its squad and bid for a player.
import type { GameState, Player } from './game.ts';
import { windowOpen } from './game.ts';
import { slotPeek } from './positions.ts';

const ORDER = ['GK', 'CB', 'LB', 'RB', 'DM', 'CM', 'AM', 'LW', 'RW', 'ST'];
/** Everyone registered to a club, keepers first, then by position and rating. */
export function clubSquad(s: GameState, clubId: string): Player[] {
  const pool = clubId === s.clubId ? s.players : (s.rivals ?? []);
  const rank = (p: Player) => { const i = ORDER.indexOf(slotPeek(p)); return i < 0 ? 99 : i; };
  return pool.filter((p) => p.clubId === clubId).sort((a, b) => rank(a) - rank(b) || b.rating - a.rating || a.id.localeCompare(b.id));
}
/** 3.10: informational only — offers are agreed any week and complete when the window opens. */
export const WINDOW_MSG = 'Window closed: offers are agreed now and complete when it opens.';
/** Why you can't bid for this player right now, or null if you can. A closed window is never a reason. */
export function offerBlocked(s: GameState, p: Player): string | null {
  if (p.clubId === s.clubId) return 'Already your player.';
  if (s.match) return 'Not during a match.';
  if (s.embargo) return 'FFP embargo: no signings from clubs this season.';
  if ((s.agreed ?? []).some((d) => d.playerId === p.id)) return 'Deal already agreed.';
  if (!windowOpen(s) && (s.agreed ?? []).length >= 6) return 'Six deals already agreed — withdraw one first.';
  return null;
}
