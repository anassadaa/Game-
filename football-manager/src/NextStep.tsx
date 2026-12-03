import './nextstep.css';
import type { GameState } from './game.ts';
import { homeFixture, opponent } from './game.ts';
import { isDerby } from './derby.ts';
import { homeCard, type StepId } from './nextstep.ts';
import { ArrowRight, Target } from 'lucide-react';

/** 4.0: one card atop Home — this week's fixture, the weekly goal, and the next thing to do. */
export function NextStep({ state, onAction }: { state: GameState; onAction: (id: StepId) => void }) {
  const opp = opponent(state);
  const home = homeFixture(state);
  const derby = isDerby(state, opp.id);
  const card = homeCard(state);
  const us = state.clubs.find((c) => c.id === state.clubId);
  const waiting = (state.bids?.length ?? 0) + (state.agentMsgs?.length ?? 0);
  const hint =
    card.step.id === 'story' && state.inbox?.title
      ? `On the desk: “${state.inbox.title}”`
      : card.step.id === 'offers' && waiting > 0
        ? `${waiting} waiting for your answer in Transfers.`
        : card.step.hint;
  if (!us) return null;
  return (
    <section className="next-step" aria-label="This week">
      <div className="ns-top">
        <span className="eyebrow">THIS WEEK · MATCHWEEK {state.week + 1}</span>
        <span className="ns-tag">{card.decision ? 'DECIDE, THEN PLAY' : 'ONE BUTTON TO THE WHISTLE'}</span>
      </div>
      <div className="ns-fixture">
        <span className="ns-club">
          <i style={{ background: us.color }} />
          {us.name}
        </span>
        <b className="ns-vs">{home ? 'vs' : 'away to'}</b>
        <span className="ns-club">
          <i style={{ background: opp.color }} />
          {opp.name}
        </span>
        <small className="ns-venue">
          {home ? 'Home fixture' : 'Away fixture'}
          {derby ? ' · 🔥 local derby' : ''}
        </small>
      </div>
      {card.objective && (
        <p className="ns-goal">
          <Target size={14} />
          <span>
            <b>Weekly goal:</b> {card.objective.title} — <em>{card.objective.reward}</em>
          </span>
        </p>
      )}
      <div className="ns-cta">
        <button className="primary ns-main" aria-label={card.step.aria} onClick={() => onAction(card.step.id)}>
          {card.step.label}
          <ArrowRight size={18} />
        </button>
        <small className="ns-hint">{hint}</small>
        {card.decision && card.skip && (
          <button className="text-button ns-skip" onClick={() => onAction(card.match.id)}>
            {card.skip}
          </button>
        )}
      </div>
    </section>
  );
}
