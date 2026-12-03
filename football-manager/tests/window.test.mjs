import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, startMatch, advanceWeek, negotiate, acceptBid, counterBid, askingPrice, toggleListed, windowOpen } from '../src/game.ts';
import { simToEnd } from '../src/highlights.ts';
import { ceiling, freeAsk, signFreeAgent } from '../src/agents.ts';
import { completeAgreedDeals, nextWindowWeek, validAgreed, weeksToWindow, windowStatus, withdrawAgreed } from '../src/agreed.ts';
import { offerBlock } from '../src/budget.ts';
import { decodeSave, encodeSave } from '../src/save.ts';

const play = (s) => advanceWeek(simToEnd(startMatch(s)));
/** A closed-window state with room to spend (the board has grandfathered a big wage budget). */
const shut = (seed) => {
  const s = newGame(seed);
  s.week = 5; // window closed
  s.budget = 99999;
  s.wageBudget = { limit: 5000, season: s.season, week: s.week, grace: 5000, graceSeason: s.season };
  return s;
};
const target = (s) => [...(s.rivals ?? [])].sort((a, b) => b.price - a.price)[0];
const plays = (s, n) => { let c = s; for (let i = 0; i < n; i++) c = play(c); return c; };

test('negotiate outside the window agrees the deal instead of blocking — nothing moves yet', () => {
  const s = shut(31);
  const t = target(s);
  const [b, msg] = negotiate(s, t.id, { fee: askingPrice(t, s) * 10, wage: t.wage * 2, years: 3 });
  assert.equal(windowOpen(s), false);
  assert.match(msg, /Agreed/);
  assert.equal(b.agreed.length, 1);
  assert.equal(b.agreed[0].kind, 'buy');
  assert.equal(b.agreed[0].playerId, t.id);
  assert.ok(!b.players.some((p) => p.id === t.id), 'nothing moves yet');
  assert.ok(b.rivals.some((p) => p.id === t.id && p.clubId === t.clubId), 'he stays at his club');
  assert.equal(b.budget, s.budget, 'no money has moved yet');
});

test('advancing into the window completes the agreed deal exactly once', () => {
  const s = shut(32);
  const t = target(s);
  const [b] = negotiate(s, t.id, { fee: askingPrice(t, s) * 10, wage: t.wage * 2, years: 3 });
  assert.equal(b.agreed.length, 1);
  const before = b.budget;
  let c = plays(b, 4); // weeks 5→6→7→8→9: the January window opens
  assert.ok(c.players.some((p) => p.id === t.id && p.clubId === c.clubId), 'he joined us');
  assert.equal(c.players.filter((p) => p.id === t.id).length, 1);
  assert.equal(c.agreed.length, 0, 'the deal is consumed');
  assert.ok(c.budget < before, 'the fee was paid');
  assert.ok(c.news.some((n) => n.includes(t.name)), 'a news line was written');
  c = play(c); // one more week — no double-complete
  assert.equal(c.players.filter((p) => p.id === t.id).length, 1);
  assert.equal(c.agreed.length, 0);
});

test('a bid accepted while the window is shut agrees the sale; it completes when the window opens', () => {
  const s = shut(33);
  const p = s.players.find((x) => x.clubId === s.clubId && !x.starting && !x.loan);
  const buyer = s.clubs.find((c) => c.id !== s.clubId);
  s.bids = [{ id: 'b1', playerId: p.id, clubId: buyer.id, fee: 250 }];
  const [a, msg] = acceptBid(s, 'b1');
  assert.match(msg, /Agreed/);
  assert.equal(a.agreed.length, 1);
  assert.equal(a.agreed[0].kind, 'sell');
  assert.ok(a.players.some((x) => x.id === p.id), 'he stays in the squad and keeps playing');
  assert.equal(a.bids.length, 0, 'the bid (and any others for him) are consumed');
  const before = a.budget;
  const c = plays(a, 4); // weeks 5→9
  assert.ok(!c.players.some((x) => x.id === p.id), 'he left when the window opened');
  assert.ok(c.rivals.some((x) => x.id === p.id && x.clubId === buyer.id));
  assert.ok(c.budget > before, 'the fee arrived');
  assert.equal(c.agreed.length, 0);
  assert.ok(c.news.some((n) => n.includes(p.name)));
});

test('counter bids still work while the window is shut', () => {
  const s = shut(34);
  const p = s.players.find((x) => x.clubId === s.clubId && !x.starting && !x.loan);
  const buyer = s.clubs.find((c) => c.id !== s.clubId);
  s.bids = [{ id: 'cb', playerId: p.id, clubId: buyer.id, fee: 100 }];
  const [b, msg] = counterBid(s, 'cb', 110);
  assert.ok(/agree|improve|stay|pull/i.test(msg));
  assert.equal(b.bids.length, 1);
});

test('agreed deals lapse with a plain reason when the world changes', () => {
  // the budget can no longer cover the upfront payment
  const s1 = shut(35);
  const t1 = target(s1);
  const [b1] = negotiate(s1, t1.id, { fee: askingPrice(t1, s1) * 10, wage: t1.wage * 2, years: 3 });
  b1.budget = 1;
  const c1 = plays(b1, 4);
  assert.ok(!c1.players.some((p) => p.id === t1.id), 'no signing');
  assert.ok(c1.news.some((n) => /lapsed/.test(n) && /budget/.test(n)));
  assert.equal(c1.agreed.length, 0);

  // the squad fills up before the window opens
  const s2 = shut(36);
  const bench = s2.players.find((p) => !p.starting && p.clubId === s2.clubId);
  for (let i = 0; i < 6; i++) s2.players.push({ ...bench, id: `fill-${i}`, name: `Fill ${i}`, starting: false }); // squad of 24
  const t2 = target(s2);
  const [b2] = negotiate(s2, t2.id, { fee: askingPrice(t2, s2) * 4, wage: t2.wage * 2, years: 3 });
  assert.equal(b2.agreed.length, 1);
  b2.players.push({ ...bench, id: 'fill-6', name: 'Fill 6', starting: false }); // squad of 25 before completion
  const c2 = plays(b2, 4);
  assert.ok(!c2.players.some((p) => p.id === t2.id), 'no signing');
  assert.ok(c2.news.some((n) => /lapsed/.test(n) && /full/.test(n)));
  assert.equal(c2.agreed.length, 0);

  // our agreed-sale player retires/leaves before completion
  const s3 = shut(37);
  const p3 = s3.players.find((x) => x.clubId === s3.clubId && !x.starting && !x.loan);
  const buyer3 = s3.clubs.find((c) => c.id !== s3.clubId);
  s3.bids = [{ id: 'b3', playerId: p3.id, clubId: buyer3.id, fee: 120 }];
  const [a3] = acceptBid(s3, 'b3');
  assert.equal(a3.agreed.length, 1);
  a3.players = a3.players.filter((x) => x.id !== p3.id); // he is gone before the window opens
  const c3 = plays(a3, 4);
  assert.ok(c3.news.some((n) => /lapsed/.test(n)));
  assert.equal(c3.agreed.length, 0);
});

test('completeAgreedDeals is idempotent and only acts when the window is open', () => {
  const s = shut(38);
  const t = target(s);
  const [b] = negotiate(s, t.id, { fee: askingPrice(t, s) * 10, wage: t.wage * 2, years: 3 });
  completeAgreedDeals(b); // window shut: nothing happens
  assert.equal(b.agreed.length, 1);
  b.week = 9;
  completeAgreedDeals(b);
  assert.equal(b.agreed.length, 0);
  assert.ok(b.players.some((p) => p.id === t.id && p.clubId === b.clubId));
  const size = b.players.length;
  completeAgreedDeals(b); // nothing left to do — never completes twice
  assert.equal(b.players.length, size);
});

test('agreed deals survive save/load and old saves without the field still load', () => {
  const s = shut(39);
  const t = target(s);
  const [b] = negotiate(s, t.id, { fee: askingPrice(t, s) * 4, wage: t.wage * 2, years: 3 });
  const re = decodeSave(encodeSave(b));
  assert.ok(re);
  assert.deepEqual(re.agreed, b.agreed);
  assert.ok(validAgreed(re));
  const old = JSON.parse(encodeSave(b));
  delete old.agreed;
  const d = decodeSave(JSON.stringify(old));
  assert.ok(d, 'an old save without agreed deals loads');
  assert.deepEqual(d.agreed, []);
});

test('window helpers report the right weeks', () => {
  const s = newGame(40);
  s.week = 0; assert.equal(weeksToWindow(s), 0); assert.equal(windowStatus(s).open, true);
  s.week = 3; assert.equal(weeksToWindow(s), 0); assert.equal(windowStatus(s).deadline, true);
  s.week = 4; assert.equal(weeksToWindow(s), 5); assert.equal(windowStatus(s).open, false); assert.match(windowStatus(s).sub, /week 10/);
  s.week = 8; assert.equal(weeksToWindow(s), 1); assert.match(windowStatus(s).sub, /1 week/);
  s.week = 9; assert.equal(weeksToWindow(s), 0); assert.equal(windowStatus(s).open, true);
  s.week = 10; assert.equal(weeksToWindow(s), 0); assert.equal(windowStatus(s).deadline, true);
  s.week = 11; assert.equal(weeksToWindow(s), 7); assert.match(windowStatus(s).sub, /week 1 of next season/);
  s.week = 17; assert.equal(weeksToWindow(s), 1); assert.equal(nextWindowWeek(s), 1);
  assert.equal(nextWindowWeek({ ...s, week: 6 }), 10);
});

test('free agents are signable while the window is closed', () => {
  const s = shut(41);
  const fa = s.market.find((p) => p.clubId === 'market' && p.rating <= ceiling(s));
  const [b, msg] = negotiate(s, fa.id, { fee: 0, wage: freeAsk(s, fa) + 5, years: 2 });
  assert.match(msg, /free/);
  assert.ok(b.players.some((p) => p.id === fa.id && p.clubId === s.clubId));
});

test('bids, pitches and agreed deals never block advancing the week', () => {
  const s = shut(42);
  const t = target(s);
  const [b] = negotiate(s, t.id, { fee: askingPrice(t, s) * 4, wage: t.wage * 2, years: 3 });
  const mine = b.players.find((p) => p.clubId === b.clubId && !p.starting);
  const buyer = b.clubs.find((c) => c.id !== b.clubId);
  b.bids = [{ id: 'live1', playerId: mine.id, clubId: buyer.id, fee: 90 }];
  b.agentMsgs = [{ id: 'pitch', kind: 'agent', playerId: t.id, wage: 10, week: b.week, season: b.season }];
  const n = play(b);
  assert.equal(n.week, 6, 'the week advanced past bids, pitches and an agreed deal');
  assert.equal(n.agreed.length, 1, 'the agreed deal is still pending');
});

test('listed players attract bids across closed weeks; accepting agrees the sale', () => {
  let s = shut(43);
  for (const p of s.players.filter((x) => x.clubId === s.clubId)) s = toggleListed(s, p.id);
  let c = s;
  for (let i = 0; i < 3 && !(c.bids ?? []).length; i++) {
    c = play(c);
    assert.ok(c.week < 9, 'still inside the shut-out');
  }
  assert.ok((c.bids ?? []).length > 0, 'a bid arrived while the window was shut');
  for (const x of c.bids) {
    const p = c.players.find((y) => y.id === x.playerId);
    assert.ok(p && p.listed, 'only listed players are bid for');
    assert.ok(x.fee >= p.price * 0.69 && x.fee <= p.price, 'the offer sits between 70% and 100% of his value');
  }
  const bid = c.bids[0];
  const [a, msg] = acceptBid(c, bid.id);
  assert.match(msg, /Agreed/);
  assert.ok(a.players.some((x) => x.id === bid.playerId), 'he stays ours until the window opens');
  assert.equal(a.agreed.length, 1);
});

test('a handshake can be withdrawn for free any time; six is the cap', () => {
  const s = shut(51);
  const t = target(s);
  const [b] = negotiate(s, t.id, { fee: askingPrice(t, s) * 10, wage: t.wage * 2, years: 3 });
  assert.equal(b.agreed.length, 1);
  const [w, wmsg] = withdrawAgreed(b, b.agreed[0].id);
  assert.match(wmsg, /Withdrawn/);
  assert.equal(w.agreed.length, 0);
  assert.ok(!w.players.some((p) => p.id === t.id), 'nothing moved');
  // the same target can be agreed again after withdrawing
  const [again, amsg] = negotiate(w, t.id, { fee: askingPrice(t, w) * 10, wage: t.wage * 2, years: 3 });
  assert.match(amsg, /Agreed/);
  assert.equal(again.agreed.length, 1);
  // ...but never more than six handshakes at once
  const capped = { ...w, agreed: [...(w.agreed ?? []), ...Array.from({ length: 6 }, (_, i) => ({ id: `x${i}`, kind: 'buy', playerId: `p${i}`, clubId: 'x', fee: 1, season: 1, week: 1 }))] };
  assert.match(negotiate(capped, t.id, { fee: askingPrice(t, capped) * 10, wage: t.wage * 2, years: 3 })[1], /six deals/i);
});

test('offerBlock: a full squad (25) blocks a plain buy but not a swap, which is net zero', () => {
  const s = shut(52);
  s.wageBudget = { limit: 99999, season: s.season, week: s.week, grace: 99999, graceSeason: s.season };
  const mine = s.players.filter((p) => p.clubId === s.clubId);
  const bench = mine.find((p) => !p.starting && !p.loan);
  for (let i = mine.length; i < 25; i++) s.players.push({ ...bench, id: `fill-${i}`, name: `Fill ${i}`, starting: false });
  assert.equal(s.players.filter((p) => p.clubId === s.clubId).length, 25);
  const t = target(s);
  assert.match(offerBlock(s, t, askingPrice(t, s)), /Squad full/);
  assert.equal(offerBlock(s, t, askingPrice(t, s), false, bench.id), null);
});
