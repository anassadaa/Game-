import type { GameState } from './game.ts';
import { objectiveView } from './objectives.ts';

/**
 * 4.0: the next-step picker — the game always tells you what to do next.
 * Pure: reads existing fields only (match, inbox, prePress, bids, agentMsgs),
 * never touches the seeded RNG, and the same state always shows the same step. */
export type StepId = 'continue' | 'half' | 'passage' | 'press' | 'story' | 'offers' | 'kickoff' | 'simulate';
export type Step = { id: StepId; label: string; hint: string; aria: string };
export type HomeCard = {
  /** The one next action. */
  step: Step;
  /** The match-day action the week is building towards (also the skip target). */
  match: Step;
  /** True when the next action is an optional decision rather than the whistle. */
  decision: boolean;
  /** A quiet way past a decision, or null when the big button already is the match. */
  skip: string | null;
  /** This week's team objective, for the chip under the fixture. */
  objective: { title: string; reward: string } | null;
};

/** Everything the picker needs from the state. */
export type StepState = Pick<GameState, 'match' | 'inbox' | 'prePress' | 'bids' | 'agentMsgs' | 'mode' | 'season' | 'week'>;

const STEPS: Record<StepId, Step> = {
  continue: { id: 'continue', label: 'Continue to next week', hint: 'The result, rewards and wages settle now.', aria: 'Continue to next week and settle the result' },
  half: { id: 'half', label: 'Start second half', hint: 'Starts the second half. You can change tactics first, then play in 15-minute passages.', aria: 'Start the second half' },
  passage: { id: 'passage', label: 'Play next 15 minutes', hint: 'Your tactics shape this passage of play.', aria: 'Play the next fifteen minutes' },
  press: { id: 'press', label: 'Answer the press', hint: 'One quick question before kick-off.', aria: 'Answer this week’s press question' },
  story: { id: 'story', label: 'On your desk', hint: 'One decision is waiting on your desk this week.', aria: 'Open the story waiting on your desk' },
  offers: { id: 'offers', label: 'Answer offers', hint: 'Bids and agent messages want a yes or a no.', aria: 'Answer the waiting transfer offers' },
  kickoff: { id: 'kickoff', label: 'Kick off', hint: 'Starts the match. Play it in 15-minute passages and change your approach as it unfolds.', aria: 'Kick off this week’s match' },
  simulate: { id: 'simulate', label: 'Simulate matchday', hint: 'Your manager picks the team and plays. You keep the money and the votes.', aria: 'Simulate this week’s match' },
};

const managerMode = (s: Pick<StepState, 'mode'>) => !s.mode || s.mode === 'manager';

/** The press card records the last conference you actually gave, so a fresh week means a fresh question. */
export function pressPending(s: Pick<GameState, 'match' | 'prePress' | 'season' | 'week'>): boolean {
  const p = s.prePress;
  return !s.match && (!p || p.season !== s.season || p.week !== s.week);
}

/** A story on the desk stays pending until you resolve it. */
export function storyPending(s: Pick<GameState, 'match' | 'inbox'>): boolean {
  return !s.match && !!s.inbox && !s.inbox.resolved;
}

/** Incoming bids and agent messages, waiting in Transfers. */
export function offersPending(s: Pick<GameState, 'match' | 'bids' | 'agentMsgs'>): boolean {
  return !s.match && ((s.bids?.length ?? 0) + (s.agentMsgs?.length ?? 0) > 0);
}

/** The optional decisions — one card at a time, in this order. */
export const isDecision = (id: StepId) => id === 'press' || id === 'story' || id === 'offers';

/** The match-day action: what the whole week is building towards. */
export function matchStep(s: StepState): Step {
  if (s.match?.complete) return STEPS.continue;
  if (s.match) return s.match.minute === 45 ? STEPS.half : STEPS.passage;
  return managerMode(s) ? STEPS.kickoff : STEPS.simulate;
}

/** The one next action. A finished match continues; a live match plays on; then the
 *  optional decisions in order — press, desk, offers — and finally the whistle. */
export function nextStep(s: StepState): Step {
  if (s.match?.complete) return STEPS.continue;
  if (s.match) return s.match.minute === 45 ? STEPS.half : STEPS.passage;
  if (pressPending(s)) return STEPS.press;
  if (storyPending(s)) return STEPS.story;
  if (offersPending(s)) return STEPS.offers;
  return matchStep(s);
}

/** Everything the Home card shows: the next step, the skip target and this week's goal. */
export function homeCard(s: GameState): HomeCard {
  const step = nextStep(s);
  const match = matchStep(s);
  const decision = isDecision(step.id);
  const o = objectiveView(s);
  return {
    step,
    match,
    decision,
    skip: decision ? `Skip — ${match.id === 'kickoff' ? 'kick off now' : match.label.toLowerCase()}` : null,
    objective: o ? { title: o.title, reward: o.reward } : null,
  };
}
