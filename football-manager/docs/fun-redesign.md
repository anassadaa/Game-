# Touchline — Fixing "boring and hard to play"

Every saved feature stays: director, chairman and owner modes (owner shows as Owner-Director in the UI) — in those, the hired AI manager picks the team and plays the match (src/delegate.ts); manager mode keeps the XI. Also kept: ~3-round transfer talks with reasons, the finance tab, sponsors, fan mood, board trust, investors who can push you out, and the protected-young-star rule (src/protect.ts). Polished graphics and simple controls stay — 3D replay (src/Match3D.tsx), goal banners, the CSS pitch, bundled fonts — and a week costs at most three core taps.

## 1. Why it's boring

- Every week repeats: the 5-question press pool (src/prepress.ts) can repeat from week 2 and must by week 5, barring derbies; the 10 desk stories (src/game.ts `STORY_TEMPLATES`) must repeat by week 10.
- A manager-mode match is 8 mandatory taps: start match, six 15-minute passages, continue (src/App.tsx `matchAction`).
- Nothing to win this week: the board target and challenge only settle at season end (src/game.ts `rollSeason`, src/scenario.ts).
- Home buries the next action among the hero, press card, career card, meters, inbox, table and news (src/App.tsx).
- Characters have no voice: headlines read like invoices — "Matchday income £Xk · wages £Yk" (src/game.ts `advanceWeek`) — and the board and fans are only meters.

## 2. Audit

- **Onboarding.** 6 setup choices (background, difficulty, mode, challenge, league, club) plus a confirm tap before kick-off; no forced first-run tutorial — the How to play modal is optional (src/App.tsx welcome).
- **Menu depth / taps.** Up to 7 tabs in manager mode, 6 in director, chairman and owner modes (Tactics hidden); a week: 8 taps as manager (start, six 15-minute passages, continue), 2 elsewhere (Simulate matchday, Next week) before optional approvals (src/SubTabs.tsx, src/App.tsx).
- **Weekly activity.** Optionally answer 1 press question, optionally change training, read 1 story — mostly passive (src/prepress.ts, src/game.ts).
- **Match presentation.** Score, expected goals, 3D replay, text timeline; one line per passage from 6 zones × 4 finishes — no tension arc, no key moments (src/Match3D.tsx, src/Highlights.tsx, src/narrate.ts).
- **Goals / stakes.** Promotion, relegation, board target and challenge all settle at season end (src/game.ts `rollSeason`, src/scenario.ts).
- **Story.** 10 fixed templates, two flat choices, on repeat; derbies get one tag (src/game.ts, src/derby.ts).
- **Feedback / rewards.** Celebrations fire on wins, promotions, trophies, big signings and club control (src/fun.ts); badges in src/Career.tsx never pop; a normal week gives nothing.
- **Jargon.** Player-facing labels — xG, FFP, OVR, MV, GD, PAC/SHO/DEF, shortlist, intake — get no plain-English gloss (src/App.tsx, src/narrate.ts).
- **Density at 393px.** Club → Board stacks 12+ cards in one scroll; each player card shows a position-dependent attribute grid plus two meters (src/App.tsx `AttrGrid`).

## 3. The new core loop

**One card, one decision, one match — three mandatory taps:** Kick off, the half-time call if present, Next week. Optional decisions are extra taps.

1. **Open Home.** One "This week" card: fixture, weekly goal, story beat.
2. **Decide — optional.** One decision at a time, in order: press, story, bid. One tap; skip applies a safe default.
3. **Tap "Kick off".** A new `advanceToStop` loop (src/highlights.ts) calls the unchanged `advanceMatch` to minute 45, then to 90; tension-aware lines play live, and goals flash banners and replays without stopping play.
4. **Half-time call — sometimes.** One clear choice with a clear cost, through the existing TeamTalk (src/Dressing.tsx, `Match.talks`).
5. **Full-time.** Result, objective reward, a chairman or fan quote, the rival's taunt.
6. **Tap "Next week".** Done. In director, chairman and owner modes the hired manager picks the XI and plays (src/delegate.ts): one tap to simulate, one to continue; you keep money, approvals and votes.

Tap budget: in-week taps after Home only; `startMatch` autofill keeps the lineup optional; tactical changes are uncounted.

## 4. Prioritised redesign

1. **Next-step Home dashboard — S.** One card, one big button naming the next action, plain words ("likely goals", not xG). Fun: the game always tells you what to do. Files: new `src/nextstep.ts`, `src/NextStep.tsx`; edit `src/App.tsx` (hides the hero button).
2. **Fewer taps — S.** Auto-play between stop-points; "Kick off" and "Next week" become the whole week. Fun: momentum — the game plays, you steer. Files: `src/App.tsx`, `src/highlights.ts`; UI loop only, `advanceMatch` unchanged.
3. **Match-day drama — M.** Tension-aware commentary, key-moment cards, half-time decision via the existing TeamTalk and `Match.talks` (src/Dressing.tsx); add `halfTimeChoice` only if needed. Fun: a 0–0 at 80′ should raise your pulse, not your thumb. Files: new `src/tension.ts`; edit `src/narrate.ts`, `src/App.tsx`, `src/style.css`.
4. **Weekly objectives & rewards — M.** One or two weekly goals ("win at home", "clean sheet") with instant cash, trust, fan or morale pay-outs. Fun: something to win now, not in week 18. Files: new `src/objectives.ts`; edit `src/game.ts`, `src/save.ts`, `src/App.tsx` (full-time report), or the Home card once item 1 exists.
5. **Personalities — S.** Chairman, owner, fan rep, rival bosses: fixed voices and memories; they quote you back. Fun: people, not meters. Files: new `src/voices.ts`; edit `src/Board.tsx`, `src/meeting.ts`, `src/fans.ts`, `src/investors.ts`, `src/managers.ts`, `src/derby.ts` (rival bosses live there).
6. **Season arcs & rivalries — M.** Each season picks a nemesis and one arc — takeover threat, academy-star breakout, debt spiral — with milestones and a payoff. Fun: the "one more week" pull. Files: new `src/arcs.ts`; edit `src/derby.ts`, `src/game.ts`, `src/save.ts` (optional `GameState.arc`, validated; old saves load unchanged).
7. **Press & dressing-room consequences — M.** Press and players remember answers; talks echo into commentary; event flags like the defence-risk tag are read where `advanceMatch` computes each side's edge (existing `drama` string). Fun: words have weight. Files: `src/prepress.ts`, `src/dressing.ts`, `src/room.ts`, `src/narrate.ts`, `src/game.ts`; optional `pressMemory`/`roomMemory`, validated in `src/save.ts`.
8. **Deadline-day thrills — M.** The window's last day is a timed event: live bids on your stars, late bargains, rivals hijacking deals — the existing 3-round talks (src/negotiation.ts), fast and loud, inside `windowOpen` (src/game.ts). Fun: pure adrenaline. Files: new `src/deadline.ts`; edit `src/game.ts` (`transferWeek`), `src/Market.tsx`, `src/Inbox.tsx`.
9. **Progress, surfaced weekly — S.** Streak flames, level bar and badge pops join the full-time summary; Hall of Fame moments get headlines. Fun: micro-rewards every week. Files: `src/fun.ts`, `src/Career.tsx`, `src/Celebrate.tsx`, `src/App.tsx`, `src/hof.ts`, `src/Records.tsx`.

## 5. Sample copy

**Commentary** (minute · score · tension):
- 2′ 0–0 cagey: "No goals yet, but every 50-50 tackle sounds like a verdict."
- 14′ 0–0 cagey: "They're probing for a weakness the way you test a locked door."
- 26′ 1–0 us cruise: "The away end has gone very quiet. Music to four thousand home hearts."
- 33′ 1–1 tense: "One mistake from either back line and this game tips over."
- 45′ 1–1 half-time: "All square. Nobody in this ground is going in early for tea."
- 57′ 0–1 chasing: "Still time. Just. Keep the deficit polite and the tempo rude."
- 64′ 2–2 chaos: "This stopped being a football match. It's a coin flip with a crowd."
- 73′ 1–0 us nervy: "Every clearance gets a standing ovation now."
- 81′ 1–1 derby: "Two kits, one city, zero composure. Glorious, horrible stuff."
- 86′ 0–2 chasing: "Two down, four minutes left, and the fans are drafting tomorrow's angry headline."
- 90′ 2–1 us holding: "Hearts in mouths, ball in the box, clock moving like treacle. Hold on!"
- FT 4–0 rout: "Four goals, one party, and the floodlights can go home happy."

**Headlines:**
1. LATE SHOW! HARBOUR VALE Steal It at the Death — Chairman "Delighted, Obviously"
2. DON'T YOU DARE SELL HIM: Fans Launch Keep-The-Star Campaign
3. "We Were Robbed, Frankly" — Rival Boss Loses Derby, Loses Composure
4. BOARD DEMANDS TOP HALF; FANS DEMAND SHOTS ON TARGET
5. DEADLINE PANIC: £4m Bid Rejected as Clock Ticks Past Ten
6. INVESTORS CIRCLE: "We're Only Here to Help", Say the Wolves

**Events (choice → consequence):**
1. *The young star's head.* A giant's scout has watched your academy star three weeks running; the lad asks about his future. **Promise the shirt** → 4-year deal, squad morale +10, board trust −2. **No promises — earn it** → he sulks, morale −8; the room approves, harmony +4. Either way, the never-sell-without-you rule stands.
2. *The chairman's nephew.* The chairman "mentions" his nephew. A goalkeeper. Charitably, enthusiastic. **Give him a squad number** → chairman +6 trust, fans −4, new chants. **The shirt is earned** → fans +6, chairman −4, sulking at the next meeting.
3. *The open letter.* Three straight losses; the supporters' trust demands "brave football". **Go out attacking** → fans +6; the next match gets a defence-risk flag. **Solid first** → fans −4, defenders +4 morale.
4. *The leak.* A "senior player" calls your tactics "medieval"; the canteen is silent. **Clear-the-air meeting** → harmony +6, lighter training week. **Fine the leaker** → amused fans +2; one senior player −12 morale and a grudge that resurfaces later.

All consequences map to existing fields (morale, harmony, fans, trust, contracts); event 1 leaves src/protect.ts untouched; the flag and grudges ride item 7's hooks.

**Voices:**
- *Chairman (pompous):* "I didn't get where I am today by panicking. I got here by delegating panic downward." / "Top half would be lovely. Bottom half, less so. I trust I needn't spell out the difference."
- *Owner (cheerful menace):* "Relax. It's only money. Mine, mostly." / "I've bought a scoreboard visible from orbit. Kindly give them something to put on it."
- *Fan rep, Terrace Trust (deadpan):* "We've sung through worse than you, gaffer. Ask our dads." / "Four thousand season tickets. One broken heart apiece. Fix it."

## 6. Top 3 to build now

About 990 lines; each item sits in the 300–600 band. None calls the engine's `next()`, so the random sequence is unchanged — same save, same result. B is UI-only. After each item, run the suite: tests/campaign.test.ts, tests/legal-actions.test.ts, tests/progression.test.ts, tests/save.test.ts.

**A. Next-step Home card (~320 lines).**
- **What:** One card atop Home, one big button naming the next action, plus a plain-words label pass in `src/App.tsx` for the jargon row's codes and one accessibility unit test.
- **Files:** New `src/nextstep.ts` (pure), `src/NextStep.tsx` (props `{ state, onAction }`); edit `src/App.tsx`, `src/style.css`.
- **Hook:** Reads existing fields only (`match`, `inbox`, `prePress`, `bids ?? []`, `agentMsgs ?? []`); one decision card at a time. Order: complete match → "Continue to next week"; live match → the existing actionLabel ("Start second half" at 45′); then press → "Answer the press", story → "On your desk", bid or agent message → "Answer offers"; no match → "Kick off" (manager) or "Simulate matchday" (director, chairman, owner). Hides the hero button; App passes `matchAction` as `onAction`.
- **Save:** No new state, no migration; version stays 2.
- **Tests:** Add an ordering test and the accessibility test.

**B. Tension commentary & key moments (~300 lines).**
- **What:** Tension lines and key-moment cards, so a goalless 80th minute reads like one.
- **Files:** New `src/tension.ts`; edit `src/narrate.ts` (pools, `dramaLine()`), `src/App.tsx`; small class in `src/style.css`, applied from `src/App.tsx`. `src/game.ts` untouched.
- **Hook:** `tension(s)` reads minute, score, chance numbers (`xgUs`/`xgThem`), `GameState.fans`, `isDerby` (src/derby.ts). Lines render beside the timeline; nothing enters `match.timeline`, so the existing 45′/90′ notes stay, unduplicated, and mid-match saves stay valid. If stored instead: key by `Math.floor(minute / 15)` plus a count of non-note events, append after the passage line, never insert, and fold 45′/90′ lines into the existing notes — `src/narrate.ts`'s fixed text keys never shift; add optional `Match.drama` with save validation.
- **Save:** None needed; version stays 2.
- **Tests:** Add `tests/tension.test.ts`, a known-output test: same seed with and without the patch — identical scores, chance numbers, injuries, segment stats, non-note commentary; assert a 45′ drama line.

**C. Weekly objectives & rewards (~370 lines).**
- **What:** One goal a week, judged at full time, paid instantly: win → cash; clean sheet → board trust +2; two or more goals → fans +2; derby win → squad morale +3.
- **Files:** New `src/objectives.ts` (`weeklyObjective`, `judgeObjective`, `validObjective`); edit `src/game.ts` (optional `objective` field on `GameState`; hook in `advanceWeek`), `src/save.ts`, `src/App.tsx`. Chip: `src/NextStep.tsx` if item A exists, else the full-time report.
- **Hook:** `newGame` seeds week 0, so the first week has a goal; each `advanceWeek` judges and rewards the current objective first, marks it claimed, then creates next week's. `weeklyObjective(s)` uses src/prepress.ts's fixed text key pattern — same save, same goal. The judge no-ops when the field is missing.
- **Save:** Optional `GameState.objective { season, week, id, ok?, claimed? }`, validated by `validObjective`, called from `src/save.ts`; old saves load unchanged; version stays 2.
- **Tests:** Add a save round-trip test with the new field and a two-season test — one judged objective per week; only reward money moves budgets.