import test from 'node:test'; import assert from 'node:assert/strict';
import { advanceMatch, advanceWeek, newGame, startMatch } from '../src/game.ts';
import { decodeSave } from '../src/save.ts';
import { judgeObjective, objectiveText, objectiveView, validObjective, weeklyObjective, WIN_BONUS } from '../src/objectives.ts';
import { isDecision, matchStep, nextStep, offersPending, pressPending, storyPending } from '../src/nextstep.ts';
import { dramaLine, keyMoment, moodOf, tension } from '../src/tension.ts';

test('weekly objectives: fixed by the save, judged once, paying exactly what they promise', () => {
  const ctx = { seed: 777, season: 2, week: 5 };
  assert.equal(weeklyObjective(ctx, false).id, weeklyObjective({ ...ctx }, false).id, 'same key, same goal');
  assert.equal(validObjective(weeklyObjective(ctx, false)), true);
  for (let w = 0; w < 18; w++) {
    const o = weeklyObjective({ ...ctx, week: w }, false);
    assert.ok(['win', 'clean_sheet', 'score_two'].includes(o.id), 'no derby, no derby goal');
    assert.equal(o.week, w);
    const d = weeklyObjective({ ...ctx, week: w }, true);
    assert.ok(['win', 'clean_sheet', 'score_two', 'derby_win'].includes(d.id), 'derby weeks can roll the derby');
  }
  const obj = (id) => ({ season: 2, week: 5, id });
  // each goal pays its own dial and nothing else
  const won = judgeObjective({ objective: obj('win') }, { us: 2, them: 1 });
  assert.equal(won.ok, true); assert.equal(won.cash, WIN_BONUS);
  assert.equal(won.trust + won.fans + won.morale, 0, 'only reward money moves budgets');
  const lost = judgeObjective({ objective: obj('win') }, { us: 1, them: 2 });
  assert.equal(lost.ok, false); assert.equal(lost.cash + lost.trust + lost.fans + lost.morale, 0);
  assert.ok(lost.headline.includes('Weekly goal slipped'));
  const cs = judgeObjective({ objective: obj('clean_sheet') }, { us: 2, them: 0 });
  assert.equal(cs.ok, true); assert.equal(cs.trust, 2); assert.equal(cs.cash, 0);
  assert.equal(judgeObjective({ objective: obj('clean_sheet') }, { us: 3, them: 1 }).trust, 0);
  const two = judgeObjective({ objective: obj('score_two') }, { us: 2, them: 2 });
  assert.equal(two.ok, true); assert.equal(two.fans, 2); assert.equal(two.cash, 0);
  const dw = judgeObjective({ objective: obj('derby_win') }, { us: 1, them: 0 });
  assert.equal(dw.ok, true); assert.equal(dw.morale, 3);
  assert.ok(dw.headline.includes('Weekly goal met'));
  // nothing to judge: missing (old saves) or already claimed — never pay, never pay twice
  assert.equal(judgeObjective({}, { us: 2, them: 0 }), null);
  assert.equal(judgeObjective({ objective: { ...obj('win'), claimed: true } }, { us: 2, them: 0 }), null);
  // plain-English wording, and the Home-card view only shows the fresh goal
  for (const id of ['win', 'clean_sheet', 'score_two', 'derby_win']) {
    const t = objectiveText(id);
    assert.ok(t.title.length > 4 && t.reward.length > 4);
  }
  assert.ok(objectiveView({ season: 2, week: 5, objective: obj('clean_sheet') }));
  assert.equal(objectiveView({ season: 2, week: 5, objective: { ...obj('win'), claimed: true } }), null);
  assert.equal(objectiveView({ season: 2, week: 5, objective: { season: 2, week: 4, id: 'win' } }), null);
  // shape validation for saves
  assert.equal(validObjective(undefined), false);
  assert.equal(validObjective({ season: 2, week: 5, id: 'nonsense' }), false);
  assert.equal(validObjective({ season: 2, week: 18, id: 'win' }), false);
  assert.equal(validObjective({ season: 2, week: 5, id: 'win', ok: 'yes' }), false);
});

test('next-step picker: one clear action, in order, in plain words, with real tap targets', () => {
  const base = { season: 3, week: 4, mode: 'manager', match: null, inbox: null, prePress: { season: 3, week: 4, tone: 1 }, bids: [], agentMsgs: [] };
  assert.equal(nextStep(base).id, 'kickoff');
  assert.equal(nextStep({ ...base, mode: 'owner' }).id, 'simulate');
  assert.equal(nextStep({ ...base, mode: 'chairman' }).id, 'simulate');
  assert.equal(nextStep({ ...base, mode: 'director' }).id, 'simulate');
  // decisions come before the whistle, one at a time, in order
  assert.equal(nextStep({ ...base, prePress: undefined }).id, 'press');
  assert.equal(nextStep({ ...base, prePress: { season: 2, week: 9, tone: 1 } }).id, 'press');
  assert.equal(nextStep({ ...base, prePress: undefined, inbox: { resolved: false } }).id, 'press', 'press beats the desk');
  assert.equal(nextStep({ ...base, inbox: { resolved: false }, bids: [{ id: 'b1' }] }).id, 'story', 'the desk beats offers');
  assert.equal(nextStep({ ...base, inbox: { resolved: false } }).id, 'story');
  assert.equal(nextStep({ ...base, inbox: { resolved: true } }).id, 'kickoff');
  assert.equal(nextStep({ ...base, bids: [{ id: 'b1' }] }).id, 'offers');
  assert.equal(nextStep({ ...base, agentMsgs: [{ id: 'm1' }] }).id, 'offers');
  // a live match always wins
  assert.equal(nextStep({ ...base, match: { minute: 0, complete: false } }).id, 'passage');
  assert.equal(nextStep({ ...base, match: { minute: 30, complete: false } }).id, 'passage');
  assert.equal(nextStep({ ...base, match: { minute: 45, complete: false } }).id, 'half');
  assert.equal(nextStep({ ...base, match: { minute: 90, complete: true } }).id, 'continue');
  assert.equal(matchStep(base).id, 'kickoff');
  assert.equal(matchStep({ ...base, match: { minute: 45, complete: false } }).id, 'half');
  assert.deepEqual([pressPending({ ...base, prePress: undefined }), storyPending({ ...base, inbox: { resolved: false } }), offersPending({ ...base, bids: [{ id: 'x' }] })], [true, true, true]);
  assert.equal(isDecision('press') && isDecision('story') && isDecision('offers'), true);
  assert.equal(isDecision(nextStep(base).id), false);
  // accessibility: every branch names a short, clear button with a longer spoken label
  const states = [base, { ...base, mode: 'owner' }, { ...base, prePress: undefined }, { ...base, inbox: { resolved: false } }, { ...base, bids: [{ id: 'b1' }] }, { ...base, match: { minute: 0, complete: false } }, { ...base, match: { minute: 45, complete: false } }, { ...base, match: { minute: 90, complete: true } }];
  const labels = new Set();
  for (const s of states) {
    const step = nextStep(s);
    assert.ok(step.label.trim().length > 2 && step.label.length <= 24, `short, clear label: ${step.label}`);
    assert.ok(step.hint.trim().length > 8, 'a plain-English hint');
    assert.ok(step.aria.trim().length > step.label.length, 'aria label is more descriptive than the visible label');
    assert.ok(!/xG|OVR|FFP|MV\b|GD\b/.test(step.label + ' ' + step.hint), 'no jargon on the button');
    labels.add(step.label);
  }
  assert.ok(labels.size >= 6, 'different situations offer different actions');
});

test('tension commentary: deterministic, never empty, and it never touches the engine', () => {
  const mk = (over = {}) => ({ minute: 14, opponentId: 'hva', home: true, us: 0, them: 0, xgUs: 0.4, xgThem: 0.3, timeline: [], complete: false, ...over });
  const early = mk();
  const line = dramaLine(early, 62, false, 'HVA', 'KTC');
  assert.ok(line.length > 12, 'a real sentence, not silence');
  assert.equal(line, dramaLine(early, 62, false, 'HVA', 'KTC'), 'same match, same line');
  assert.equal(line, dramaLine({ ...early }, 62, false, 'HVA', 'KTC'), 'hash-keyed, not stateful');
  // a 0-0 at 80' must read like one
  const late = mk({ minute: 80, xgUs: 1.4, xgThem: 1.1 });
  assert.equal(moodOf(late), 'goalless');
  assert.ok(tension(late, 62, false).level > tension(early, 62, false).level, 'late and level means hotter');
  assert.ok(tension(late, 62, true).level > tension(late, 40, false).level, 'derbies add heat');
  // half-time always gets its own voice
  const half = mk({ minute: 45, us: 1, them: 1, xgUs: 1.1, xgThem: 0.9 });
  assert.equal(moodOf(half), 'half');
  assert.ok(dramaLine(half, 55, false, 'HVA', 'KTC').length > 12);
  // every full-time scoreline gets a line
  for (let us = 0; us <= 3; us++) for (let them = 0; them <= 3; them++) {
    const ft = mk({ minute: 90, us, them, complete: true, xgUs: us, xgThem: them });
    assert.ok(['rout', 'thumped', 'won', 'lost', 'drawn'].includes(moodOf(ft)));
    assert.ok(dramaLine(ft, 50, us === them, 'HVA', 'KTC').length > 12, `FT ${us}–${them} has a line`);
  }
  // goals turn into key-moment cards while they are fresh, then fade politely
  const goal = { minute: 51, side: 'us', kind: 'goal', text: 'Move down the left; Test scores!' };
  assert.equal(keyMoment(mk({ minute: 60, us: 1, timeline: [goal] })).minute, 51);
  assert.equal(keyMoment(mk({ minute: 75, us: 1, timeline: [goal] })), null);
  assert.equal(keyMoment(mk({ minute: 90, complete: true, us: 1, timeline: [goal] })), null);
  assert.equal(keyMoment(mk({ minute: 60 })), null);
});

test('commentary costs nothing: same seed, same scores, same story', () => {
  const play = (seed, talk) => {
    let s = newGame(seed);
    s = startMatch(s);
    while (!s.match.complete) {
      if (talk) { dramaLine(s.match, s.fans, false, 'AAA', 'BBB'); tension(s.match, s.fans, false); keyMoment(s.match); }
      s = advanceMatch(s);
    }
    return s;
  };
  for (const seed of [11, 22, 33]) {
    const quiet = play(seed, false), loud = play(seed, true);
    assert.equal(quiet.match.us, loud.match.us);
    assert.equal(quiet.match.them, loud.match.them);
    assert.equal(quiet.match.xgUs, loud.match.xgUs);
    assert.equal(quiet.match.xgThem, loud.match.xgThem);
    assert.deepEqual(quiet.match.timeline.map((e) => e.text), loud.match.timeline.map((e) => e.text));
    assert.deepEqual(quiet.match.stats, loud.match.stats);
    assert.equal(quiet.seed, loud.seed, 'the RNG stream is bit-for-bit identical');
  }
});

test('old saves without the new fields still load, and the new field round-trips', () => {
  const s = newGame(9182);
  assert.ok(validObjective(s.objective) && s.objective.week === 0 && s.objective.season === 1, 'new games seed week 0');
  const old = JSON.parse(JSON.stringify(s));
  delete old.objective; // a save from before this feature
  const loaded = decodeSave(JSON.stringify(old));
  assert.ok(loaded, 'the old save still loads');
  assert.ok(validObjective(loaded.objective), 'migrate() hands old saves this week’s goal');
  assert.equal(loaded.objective.week, s.week);
  assert.ok(nextStep(loaded).label.length > 2, 'the next-step card works on it too');
  const again = decodeSave(JSON.stringify(s));
  assert.ok(again && again.objective && again.objective.id === s.objective.id, 'the goal survives a round trip');
  const corrupt = JSON.parse(JSON.stringify(s));
  corrupt.objective = { season: 1, week: 99, id: 'nonsense' };
  const cleaned = decodeSave(JSON.stringify(corrupt));
  assert.ok(cleaned && validObjective(cleaned.objective), 'a damaged goal is replaced, not fatal');
});

test('two seasons: one judged goal a week, the rollover reseeds, rewards reach the back page', () => {
  let s = newGame(5150);
  assert.ok(validObjective(s.objective) && s.objective.week === 0 && s.objective.season === 1);
  let weeks = 0;
  while (weeks < 19) {
    assert.ok(s.objective && s.objective.season === s.season && s.objective.week === s.week, `exactly one goal for S${s.season} W${s.week}`);
    assert.ok(!s.objective.claimed, 'the goal is unjudged before the match');
    s.sacked = false; // board patience is out of scope: every week must play and be judged
    s = startMatch(s);
    assert.ok(s.match, `the match starts (S${s.season} W${s.week})`);
    while (!s.match.complete) s = advanceMatch(s);
    const expect = judgeObjective(s, s.match);
    s = advanceWeek(s);
    weeks++;
    assert.ok(expect, 'the week’s goal was judged');
    assert.ok(s.headlines.some((h) => h.includes(expect.ok ? 'Weekly goal met' : 'Weekly goal slipped')), 'the verdict makes the back page');
    assert.ok(validObjective(s.objective) && !s.objective.claimed, 'next week’s goal is already on the table');
  }
  assert.equal(weeks, 19);
  assert.equal(s.season, 2, 'crossed the season boundary');
  assert.equal(s.week, 1);
});
