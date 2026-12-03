import { RenewTalks } from './RenewTalks.tsx';
import { renewYears, wageDemand } from './contracts.ts';
import { renewContract } from './game.ts';
import { cashLabel } from './BudgetLine.tsx';
import { windowOpen } from './game';
import { slotPeek } from './positions';
import { isProtected, PROTECTED_BADGE } from './protect';
import { clubSquad, offerBlocked } from './clubSquad';
import { activeOffers } from './agents.ts';
import { agreedFor, dealView, weeksToWindow, windowStatus, withdrawAgreed, windowWeekText } from './agreed.ts';
import './transfers.css';
import { TacticSets } from './TacticSets.tsx';
import { abilityRange, rangeText } from './scoutrange.ts';
import { EXT_LABEL, FOOT_LABEL, ext, footOf, slotOf } from './positions.ts';
import { MatchStatsPanel } from './MatchStats.tsx';
import { CaptaincyCard, TraitLine } from './Traits.tsx';
import { Shouts } from './Shouts.tsx';
import { FixturesCard, ReviewModal } from './Fixtures.tsx';
import { SubTabs } from './SubTabs.tsx';
import { setMode, MODES, isManagerMode, type Mode } from './managers.ts';
import { FanCard, InvestorCard, MyFinancesCard, ManagerCard, MeetingCard, ScenarioCard, SponsorCard, TicketsCard } from './Commercial.tsx';
import { pickSub } from './subtabs.ts';
import { ContractsPanel } from './ContractsPanel.tsx';
import { DIFFICULTIES, setDifficulty, type Difficulty } from './difficulty.ts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PlayerModal, usePlayerTaps } from './PlayerModal.tsx';
import { LeagueStats } from './LeagueStats.tsx';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  Download,
  Flag,
  Goal,
  Home,
  Landmark,
  ArrowLeftRight,
  Radio,
  Search,
  Settings2,
  Shield,
  Sparkles,
  Sprout,
  Target,
  Trophy,
  Upload,
  Users,
  Wallet,
  X,
  Zap,
  PiggyBank,
} from 'lucide-react';
import { FinanceTab } from './FinanceTab.tsx';
import {
  advanceMatch,
  advanceWeek,
  attributes,
  chooseEvent,
  potentialStars,
  club,
  homeFixture,
  negotiate,
  newGame,
  opponent,
  setTactics,
  setTraining,
  sellPlayer,
  standings,
  startMatch,
  upgradeFacility,
} from './game.ts';
import type {
  Club,
  Formation,
  GameState,
  Mentality,
  Player,
  Press,
  Tab,
  Tempo,
  Training,
} from './game.ts';
import { TransferMarket } from './Market.tsx';
import { BACKGROUNDS, locked as clubLocked, repNeeded } from './start.ts';
import { LEAGUES, WORLD, clubOutlook, league as leagueDef, leagueName } from './world.ts';
import { WorldPanel } from './World.tsx';
import { agentFee, ffpLimit, ffpNet, releaseClause } from './finance.ts';
import { RegensPanel } from './Regens.tsx';
import { DepthPanel } from './Depth.tsx';
import { haptic, setBackHandler } from './native';
import { celebrations, type Celebration } from './fun.ts';
import { Celebrate } from './Celebrate.tsx';
import { CareerCard } from './Career.tsx';
import { AssignSheet, LineupPicker } from './Lineup.tsx';
import { SubsPanel } from './Subs.tsx';
import { placeOf } from './lineup.ts';
import { JobCentre } from './Jobs.tsx';
import { ScoutsPanel } from './Scouts.tsx';
import { FreeAgents, Inbox } from './Inbox.tsx';
import { StaffRoom } from './Staff.tsx';
import { dofDiscount } from './staff.ts';
import { offerBlock } from './budget.ts';
import { BudgetLine } from './BudgetLine.tsx';
import { StatsPanel } from './Stats.tsx';
import { HallCard, RecordsCard } from './Records.tsx';
import { isDerby, managerName } from './derby.ts';
import { PrePressCard } from './PrePress.tsx';
import { SCENARIOS, applyScenario, scenarioInfo, type ScenarioId } from './scenario.ts';
import { DressingPanel, PressRoom, TeamTalk } from './Dressing.tsx';
import { FacilityRows } from './Facilities.tsx';
import { TrainingPanel } from './Training.tsx';
import { YouthPanel } from './Youth.tsx';
import { Highlights } from './Highlights.tsx';
import { injuryName } from './injuries.ts';
import { MedicalNews, MedicalPanel } from './Medical.tsx';
import { simToEnd, avgRating } from './highlights.ts';
import { NextStep } from './NextStep.tsx';
import type { StepId } from './nextstep.ts';
import { judgeObjective, objectiveText } from './objectives.ts';
import { dramaLine, liveMood, momentCard } from './narrate.ts';
import { DeepTacticsPanel } from './TacticsPanel.tsx';
import { FORMATIONS } from './tactics.ts';
import { CupPanel } from './Cup.tsx';
import { BoardRoom, SackedModal } from './Board.tsx';
import { askingPrice, saleFee } from './game.ts';
import { decodeSave, encodeSave, loadSave, storeSave } from './save.ts';
import { Investments } from './Investments.tsx';

const money = (n: number) =>
  n >= 1000 ? `£${(n / 1000).toFixed(2)}m` : `£${Math.round(n)}k`;
const ordinal = (n: number) =>
  `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
const nav = [
  { id: 'home', label: 'Overview', icon: Home },
  { id: 'squad', label: 'Squad', icon: Users },
  { id: 'tactics', label: 'Tactics', icon: Settings2 },
  { id: 'transfers', label: 'Transfers', icon: ArrowLeftRight },
  { id: 'recruitment', label: 'Recruitment', icon: Search },
  { id: 'finance', label: 'Finance', icon: PiggyBank },
  { id: 'club', label: 'Club', icon: Landmark },
] as const;
function Crest({
  team,
  small = false,
}: {
  team: Pick<Club, 'color' | 'short'>;
  small?: boolean;
}) {
  return (
    <span
      className={`crest ${small ? 'small' : ''}`}
      style={{ '--crest': team.color } as React.CSSProperties}
    >
      <Shield />
      <b>{team.short.slice(0, 1)}</b>
    </span>
  );
}
function Meter({ value, color = 'lime' }: { value: number; color?: string }) {
  return (
    <span className={`meter ${color}`}>
      <i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </span>
  );
}
function Form({ values }: { values: string[] }) {
  return (
    <span className="form">
      {values.length ? (
        values.map((v, i) => (
          <i className={v} key={i}>
            {v}
          </i>
        ))
      ) : (
        <span className="muted">New season</span>
      )}
    </span>
  );
}
function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function ClubSquadModal({ state, clubId, onClose, onOffer }: { state: GameState; clubId: string; onClose: () => void; onOffer: (p: Player) => void }) {
  const c = state.clubs.find((x) => x.id === clubId); const [pick, setPick] = useState<string | null>(null);
  if (!c) return null;
  const squad = clubSquad(state, clubId), mine = clubId === state.clubId;
  const win = windowStatus(state);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="help-modal club-squad" role="dialog" aria-label={`${c.name} squad`} onClick={(e) => e.stopPropagation()}>
        <button className="close-button" aria-label="Close" onClick={onClose}><X /></button>
        <span className="eyebrow">SQUAD · {squad.length} PLAYERS</span>
        <h2><Crest team={c} small /> {c.name}</h2>
        {!mine && (
          <div className={`win-banner ${win.deadline ? 'deadline' : win.open ? 'open' : 'closed'}`}>
            <b>{win.title}</b>
            <small>{win.open ? win.sub : `${win.sub} — offers agreed now complete then.`}</small>
          </div>
        )}
        <ul className="squad-list">
          {squad.map((p) => {
            const why = offerBlocked(state, p), open = pick === p.id;
            return (
              <li key={p.id} className={open ? 'open' : ''}>
                <button className="squad-row" onClick={() => setPick(open ? null : p.id)}>
                  <b className="sq-pos">{slotPeek(p)}</b><span className="sq-name">{p.name}</span><small>{p.age}y</small><b className="sq-rt">{p.rating}</b><small className="sq-val" title="Market value">MV {money(p.price)}</small>
                </button>
                {open && !mine && (
                  <div className="squad-act">
                    <small>Wage {money(p.wage)}/wk · MV {money(p.price)} · contract {p.contract}y · potential {p.potential}</small>
                    <button className="primary" disabled={!!why} onClick={() => onOffer(p)}>Make transfer offer</button>
                    {why && <small className="neg">{why}</small>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Table({ state, full = false, division, onClub }: { state: GameState; full?: boolean; division?: number; onClub?: (id: string) => void }) {
  const own = club(state);
  const teams = standings(state).filter((c) => c.division === (division ?? own.division));
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>CLUB</th>
            <th>P</th>
            {full && (
              <>
                <th>W</th>
                <th>D</th>
                <th>L</th>
                <th title="Goal difference: goals scored minus goals conceded">GD</th>
                <th className="th-form">FORM</th>
              </>
            )}
            <th>PTS</th>
          </tr>
        </thead>
        <tbody>
          {teams.slice(0, full ? teams.length : 5).map((c, i) => (
            <tr className={`${c.id === state.clubId ? 'your-club' : ''}${onClub ? ' tappable' : ''}`} key={c.id} onClick={onClub ? () => onClub(c.id) : undefined}>
              <td>
                <span
                  className={i < 2 ? 'promotion' : full && i >= teams.length - 3 ? 'relegation' : ''}
                >
                  {i + 1}
                </span>
              </td>
              <td>
                <Crest team={c} small />
                <span>{c.name}</span>
                {c.id === state.clubId && <small>YOU</small>}
              </td>
              <td>{c.played}</td>
              {full && (
                <>
                  <td>{c.wins}</td>
                  <td>{c.draws}</td>
                  <td>{c.losses}</td>
                  <td>
                    {c.gf - c.ga > 0 ? '+' : ''}
                    {c.gf - c.ga}
                  </td>
                  <td className="td-form"><Form values={c.form} /></td>
                </>
              )}
              <td>
                <b>{c.points}</b>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const ATTR_LABEL: Record<string, string> = {
  pace: 'PAC',
  shooting: 'SHO',
  passing: 'PAS',
  defending: 'DEF',
  stamina: 'STA',
  mental: 'MEN',
  goalkeeping: 'GK',
};
export function Stars({ p }: { p: Player }) {
  const n = potentialStars(p);
  return (
    <span className="stars" title={`Potential ${p.potential}`}>
      {'★'.repeat(Math.floor(n))}
      {n % 1 ? '½' : ''}
    </span>
  );
}
export function AttrGrid({ p }: { p: Player }) {
  const a = attributes(p);
  return (
    <div className="attr-grid">
      {Object.entries(a)
        .filter(([k]) => (p.position === 'GK') === (k === 'goalkeeping') || k === 'mental' || k === 'passing')
        .map(([k, v]) => (
          <span key={k}>
            {ATTR_LABEL[k]} <b>{v}</b>
          </span>
        ))}
      {Object.entries(ext(p)).map(([k, v]) => (
        <span key={k}>
          {EXT_LABEL[k as keyof typeof EXT_LABEL]} <b>{v}</b>
        </span>
      ))}
    </div>
  );
}
function PlayerCard({
  player,
  onStart,
  onAssign,
  place,
  onSell,
  sellFee,
  onRenew,
  onNegotiate,
  renewLabel,
  locked,
}: {
  player: Player;
  onStart?: () => void;
  onAssign?: () => void;
  place?: string;
  onSell?: () => void;
  sellFee?: number;
  onRenew?: () => void;
  onNegotiate?: () => void;
  renewLabel?: string;
  locked: boolean;
}) {
  return (
    <div className={`player-card ${player.starting ? 'selected' : ''}`} data-pid={player.id}>
      <div className="player-avatar" data-pos={player.position}>
        <span>
          {player.name
            .split(' ')
            .map((n) => n[0])
            .join('')}
        </span>
        <small>{slotOf(player)}</small>
      </div>
      <div className="player-info">
        <h3>
          {player.name}
          {player.academyGraduate && <Sprout size={14} />}
        </h3>
        {isProtected(player) && <span className="prot-badge" title="Protected: never sold or let go without your approval">{PROTECTED_BADGE}</span>}
        <p>
          {player.age} years · {slotOf(player)} · {FOOT_LABEL[footOf(player)]}
          {player.injured ? ` · 🚑 ${injuryName(player.injury?.type)} ${player.injured}w` : ''}
          {player.suspended ? ` · 🟥 Banned ${player.suspended}` : player.yellows ? ` · 🟨${player.yellows}` : ''}
        </p>
        <p className="pc-money">{money(player.wage)}/wk · <b title="Market value, updated weekly">MV {money(player.price)}</b></p>
        <p>
          {player.personality} · <Stars p={player} /> ·{' '}
          {player.loan ? 'On loan' : `Contract ${player.contract ?? '?'}y`}
        </p>
        {!!player.apps && (
          <p>
            {player.apps} apps · avg {avgRating(player).toFixed(2)}
            {player.motm ? ` · ★ MOTM ×${player.motm}` : ''}
          </p>
        )}
        <AttrGrid p={player} />
        <TraitLine p={player} />
        <div className="player-bars">
          <span>
            FIT <Meter value={player.fitness} />
          </span>
          <span>
            MOR <Meter value={player.morale} color="blue" />
          </span>
        </div>
      </div>
      <div className="rating">
        <b>{player.rating}</b>
        <small title="Overall rating">OVR</small>
      </div>
      <div className="player-actions">
        {onAssign ? (
          <>
            <span className="place-tag">{place}</span>
            <button className="secondary assign-btn" disabled={locked} onClick={onAssign}>
              Assign
            </button>
          </>
        ) : player.starting ? (
          <span className="xi-badge">
            <Check size={12} /> XI
          </span>
        ) : onStart ? (
          <button
            className="mini"
            disabled={locked || !!player.injured || !!player.suspended}
            onClick={onStart}
          >
            Start
          </button>
        ) : null}
        {onRenew && !player.loan && (player.contract ?? 9) <= 1 && (
          <>
            <button className="text-button renew-quick" disabled={locked} onClick={onRenew}>
              {renewLabel ?? 'Renew'}
            </button>
            {onNegotiate && <button className="text-button" disabled={locked} onClick={onNegotiate}>Talks</button>}
          </>
        )}
        {onSell && !player.starting && !player.loan && (
          <button className="text-button" disabled={locked} onClick={onSell}>
            Sell {money(sellFee ?? Math.round(player.price * 0.68))}
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<GameState | null>(loadSave);
  const [tab, setTabRaw] = useState<Tab>(() => { const t = localStorage.getItem('touchline-tab'); return (['home','squad','tactics','transfers','recruitment','finance','club'] as string[]).includes(t ?? '') ? (t as Tab) : 'home'; });
  const setTab = (t: Tab) => { setTabRaw(t); try { localStorage.setItem('touchline-tab', t); } catch { /* ignore */ } };
  const [seenOffers, setSeenOffers] = useState<string[]>([]);
  const [chosen, setChosen] = useState('wrexham');
  const [pickDiff, setPickDiff] = useState<Difficulty>('medium');
  const [pickScen, setPickScen] = useState<ScenarioId>('none');
  const [pickMode, setPickMode] = useState<Mode>('manager');
  const [pickLeague, setPickLeague] = useState(2);
  const [bg, setBg] = useState('sandbox');
  const bgRep = BACKGROUNDS.find((b) => b.id === bg)?.rep ?? null;
  const [subs, setSubs] = useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem('touchline-subtabs') ?? '{}') ?? {}; } catch { return {}; } });
  const sub = pickSub(tab, subs[tab]);
  const setSub = (id: string) => { const n = { ...subs, [tab]: id }; setSubs(n); localStorage.setItem('touchline-subtabs', JSON.stringify(n)); };
  const [tableDiv, setTableDiv] = useState<number | null>(null);
  const [toast, setToast] = useState('');
  const [cel, setCel] = useState<Celebration[]>([]);
  const prevState = useRef<GameState | null>(state);
  useEffect(() => {
    const found = celebrations(prevState.current, state);
    prevState.current = state;
    if (found.length) setCel((c) => [...c, ...found].slice(0, 4));
  }, [state]);
  const [goalFx, setGoalFx] = useState<{ side: 'us' | 'them'; n: number } | null>(null);
  const lastScore = useRef<[number, number] | null>(null);
  useEffect(() => {
    const m = state?.match;
    if (!m) { lastScore.current = null; return; }
    const prev = lastScore.current;
    lastScore.current = [m.us, m.them];
    if (!prev || m.complete) return;
    const side = m.us > prev[0] ? 'us' : m.them > prev[1] ? 'them' : null;
    if (!side) return;
    setGoalFx({ side, n: m.us + m.them });
    void haptic('goal');
    const id = setTimeout(() => setGoalFx(null), 2200);
    return () => clearTimeout(id);
  }, [state?.match?.us, state?.match?.them, !!state?.match]);
  const [help, setHelp] = useState(false);
  const [saveOk, setSaveOk] = useState(true);
  const [filter, setFilter] = useState('All');
  const [compact, setCompactRaw] = useState(() => { try { return localStorage.getItem('touchline-compact') !== '0'; } catch { return true; } });
  const setCompact = (v: boolean) => { setCompactRaw(v); try { localStorage.setItem('touchline-compact', v ? '1' : '0'); } catch { /* ignore */ } };
  const [assign, setAssign] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string | null>(null);
  const openProfile = useCallback((id: string) => {
    setProfileId(id);
    try { if (history.state?.pp !== true) history.pushState({ pp: true }, ''); } catch { /* ignore */ }
  }, []);
  const openRef = useRef(false);
  openRef.current = profileId !== null;
  const closeProfile = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setProfileId(null);
    try { if (history.state?.pp === true) history.back(); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    const pop = () => setProfileId(null);
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  usePlayerTaps(state, openProfile);
  useEffect(() => {
    setBackHandler(() => {
      if (profileId) { closeProfile(); return true; }
      if (assign) { setAssign(null); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return false;
    });
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [squadClub, setSquadClub] = useState<string | null>(null);
  const [talks, setTalks] = useState<string | null>(null);
  const [deal, setDeal] = useState<{
    id: string;
    fee: number;
    wage: number;
    years: number;
    instalments: boolean;
    swapId: string;
    sellOn?: number;
  } | null>(null);
  /** The other side's last reply, kept in the modal so it outlives the toast. */
  const [answer, setAnswer] = useState<{ id: string; text: string } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const container = useRef<HTMLElement>(null);
  const active = state ? activeOffers(state) : null;
  const offerIds = active ? [...active.bids.map((b) => b.id), ...active.msgs.map((m) => m.id)] : [];
  const unread = offerIds.filter((x) => !seenOffers.includes(x)).length;
  useEffect(() => {
    if (tab === 'transfers' && unread) setSeenOffers(offerIds);
  }, [tab, unread]);
  useEffect(() => {
    if (state) setSaveOk(storeSave(state));
  }, [state]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    container.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [tab, !!state?.match, state?.clubId]);
  const update = (next: GameState, message?: string) => {
    if (next === state) {
      if (message) setToast('That action is unavailable right now.');
      return;
    }
    setState(next);
    if (message) setToast(message);
  };
  const exportGame = () => {
    if (!state) return;
    const blob = new Blob([encodeSave(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `touchline-season-${state.season}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importGame = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (selected.size > 6_000_000) {
      setToast('Save is too large. Please choose a Touchline JSON save.');
      return;
    }
    const parsed = decodeSave(await selected.text());
    if (parsed) {
      setState(parsed);
      setTab('home');
      setToast('Career imported. Welcome back, gaffer.');
    } else setToast('Invalid save. Your current career has been kept.');
    event.target.value = '';
  };
  const hiddenFile = (
    <input
      ref={file}
      type="file"
      accept=".json,application/json"
      className="file-input"
      aria-label="Import career save"
      onChange={importGame}
    />
  );
  if (!state) {
    return (
      <div className="welcome">
        <div className="welcome-brand">
          <Goal /> TOUCHLINE <span>CLUB ARCHITECT</span>
        </div>
        <div className="welcome-grid">
          <div className="welcome-copy">
            <span className="eyebrow">A CLUB. A TOWN. YOUR LEGACY.</span>
            <h1>
              The next great
              <br />
              football story
              <br />
              <em>starts with you.</em>
            </h1>
            <p>
              Build a squad. Find your identity. Turn a hopeful little club into
              a name they’ll remember.
            </p>
            <div className="welcome-features">
              <span>
                <Trophy /> 8 leagues · 152 clubs
              </span>
              <span>
                <Sprout /> Growing talent
              </span>
              <span>
                <Zap /> Matchday decisions
              </span>
            </div>
            <p className="fine">
              An original, single-player management game. No purchases. No
              accounts. Your career saves in this browser.
            </p>
          </div>
          <div className="club-select">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR FIRST CHAPTER</span>
                <h2>Choose your club</h2>
              </div>
              <span className="tag">SEASON 01</span>
            </div>
            <select className="league-select" value={bg} onChange={(e) => setBg(e.target.value)} aria-label="Manager background">
              {BACKGROUNDS.map((b) => (
                <option key={b.id} value={b.id}>{b.label}{b.rep !== null ? ` · reputation ${b.rep}` : ''}</option>
              ))}
            </select>
            <p className="bg-blurb">{BACKGROUNDS.find((b) => b.id === bg)?.blurb}</p>
            <select className="league-select" value={pickDiff} onChange={(e) => setPickDiff(e.target.value as Difficulty)} aria-label="Difficulty">
              {DIFFICULTIES.map((d) => (
                <option key={d.id} value={d.id}>Difficulty · {d.label}</option>
              ))}
            </select>
            <p className="bg-blurb">{DIFFICULTIES.find((d) => d.id === pickDiff)?.blurb}</p>
            <div className="mode-pick" role="radiogroup" aria-label="Career mode">
              {MODES.map((m) => (<button key={m.id} role="radio" aria-checked={pickMode === m.id} className={`mode-opt ${pickMode === m.id ? 'active' : ''}`} onClick={() => setPickMode(m.id)}><b>{m.label}</b><small>{m.short}</small></button>))}
            </div>
            <p className="bg-blurb">{MODES.find((m) => m.id === pickMode)?.blurb}</p>
            <select className="league-select" value={pickScen} onChange={(e) => setPickScen(e.target.value as ScenarioId)} aria-label="Challenge">
              {SCENARIOS.map((x) => (<option key={x.id} value={x.id}>{x.id === 'none' ? 'Challenge · none' : `Challenge · ${x.label}`}</option>))}
            </select>
            {pickScen !== 'none' && <p className="bg-blurb">{scenarioInfo(pickScen)?.blurb} Goal: {scenarioInfo(pickScen)?.goal}.</p>}
            <select className="league-select" value={pickLeague} onChange={(e) => setPickLeague(+e.target.value)}>
              {LEAGUES.map((l) => (
                <option key={l.division} value={l.division}>{l.flag} {l.name} · {l.country}</option>
              ))}
            </select>
            <div className="club-pick-list">
              {WORLD.filter((w) => w.division === pickLeague).map((c) => (
                <button className={`club-option ${chosen === c.id ? 'active' : ''} ${clubLocked(c, bgRep) ? 'locked' : ''}`} key={c.id} disabled={clubLocked(c, bgRep)} onClick={() => setChosen(c.id)}>
                  <Crest team={{ ...c, short: c.name.split(' ').slice(-1)[0]! }} />
                  <div>
                    <small>{(() => { const o = clubOutlook(WORLD, c.id); return `${o.label} · ${o.expected}`; })()}</small>
                    <h3>{c.name}</h3>
                    <p>Strength {c.rating}{clubLocked(c, bgRep) ? ` · 🔒 Needs reputation ${repNeeded(c)}` : ''}</p>
                  </div>
                  <span className="radio-check">{chosen === c.id && <Check size={14} />}</span>
                </button>
              ))}
            </div>
            <button
              className="primary wide"
              disabled={clubLocked(WORLD.find((w) => w.id === chosen) ?? WORLD[0]!, bgRep)}
              onClick={() => setState(setMode(applyScenario(newGame(Date.now() >>> 0, chosen, bgRep, pickDiff), pickScen), pickMode))}
            >
              {pickMode === 'manager' ? 'Take the manager’s seat' : pickMode === 'chairman' ? 'Take the chair' : pickMode === 'owner' ? 'Buy the club' : 'Take the DoF office'} <ArrowRight size={18} />
            </button>
            <button
              className="text-button import-start"
              onClick={() => file.current?.click()}
            >
              <Upload size={15} /> Continue from an exported save
            </button>
            {hiddenFile}
          </div>
        </div>
        <div className="welcome-footer">
          <span>EVERY SEASON, A DIFFERENT STORY.</span>
          <span>FICTIONAL WORLD · REAL DECISIONS</span>
        </div>
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </div>
    );
  }
  const team = club(state),
    opp = opponent(state),
    home = homeFixture(state),
    roster = state.players.filter((p) => p.clubId === state.clubId),
    starters = roster.filter((p) => p.starting),
    league = standings(state).filter((c) => c.division === team.division),
    rank = league.findIndex((c) => c.id === team.id) + 1;
  const average = (key: 'fitness' | 'morale' | 'rating') =>
    Math.round(starters.reduce((a, p) => a + p[key], 0) / 11);
  const locked = !!state.match;
  const seasonLabel = `${String(2026 + state.season).slice(2)}/${String(2027 + state.season).slice(2)}`;
  if (tab === 'tactics' && !isManagerMode(state)) queueMicrotask(() => setTab('home'));
  const matchAction = () => {
    if (!state.match) update(isManagerMode(state) ? startMatch(state) : simToEnd(startMatch(state)));
    else if (state.match.complete)
      update(advanceWeek(state), 'A new week. A fresh challenge.');
    else update(advanceMatch(state));
  };
  const actionLabel = !state.match
    ? isManagerMode(state) ? 'Go to matchday' : 'Simulate matchday'
    : state.match.complete
      ? 'Continue to next week'
      : state.match.minute === 45
        ? 'Start second half'
        : `Play next 15 minutes`;
  const stepAction = (id: StepId) => {
    if (id === 'kickoff' || id === 'simulate' || id === 'half' || id === 'passage' || id === 'continue') { matchAction(); return; }
    if (id === 'press') { document.getElementById('pre-press')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (id === 'story') { document.getElementById('desk-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const n = { ...subs, transfers: 'offers' };
    setSubs(n);
    localStorage.setItem('touchline-subtabs', JSON.stringify(n));
    setTab('transfers');
  };
  const matchDerby = !!state.match && isDerby(state, state.match.opponentId);
  const matchMood = state.match ? liveMood(state, matchDerby) : null;
  const matchDrama = state.match ? dramaLine(state, team.short, opp.short, matchDerby) : '';
  const matchMoment = momentCard(state);
  const TacticChoice = ({
    label,
    value,
    values,
    change,
  }: {
    label: string;
    value: string;
    values: readonly string[];
    change: (v: string) => void;
  }) => (
    <div className="tactic-control">
      <span>{label}</span>
      <div className="segmented">
        {values.map((v) => (
          <button
            key={v}
            disabled={!!state.match?.complete}
            className={value === v ? 'active' : ''}
            onClick={() => change(v)}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setTab('home');
          }}
        >
          <Goal />
          <span>
            TOUCHLINE<small>CLUB ARCHITECT</small>
          </span>
        </a>
        <div className="side-club">
          <Crest team={team} />
          <div>
            <b>{team.name}</b>
            <span>{state.mode === 'chairman' ? 'Chairman' : state.mode === 'owner' ? 'Owner-Director' : state.mode === 'director' ? 'Director of Football' : 'Head coach'}</span>
          </div>
        </div>
        <span className="nav-caption">THE MANAGER’S OFFICE</span>
        <nav>
          {nav.filter((n) => n.id !== 'tactics' || isManagerMode(state)).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={tab === id ? 'active' : ''}
              onClick={() => setTab(id)}
            >
              <Icon size={19} />
              {label}
              {id === 'home' && state.inbox && !state.inbox.resolved && (
                <span className="nav-dot" />
              )}
              {id === 'transfers' && unread > 0 && <span className="nav-badge" aria-label={`${unread} unread offers`}>{unread}</span>}
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <span className="live-dot" /> Career in progress{' '}
          <button aria-label="How to play" onClick={() => setHelp(true)}>
            <CircleHelp size={18} />
          </button>
          <small>
            Season {state.season} · {seasonLabel}
          </small>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand">
            <Goal size={23} />
            <b>TOUCHLINE</b>
          </div>
          <div className="breadcrumb">
            Manager’s office <ChevronRight size={13} />{' '}
            <b>{nav.find((n) => n.id === tab)?.label}</b>
          </div>
          <div className="topbar-right">
            <span className="saved">
              <span className={saveOk ? 'live-dot' : 'error-dot'} />
              {saveOk ? 'Autosaved' : 'Save unavailable'}
            </span>
            <button
              className="icon-button"
              aria-label="How to play"
              onClick={() => setHelp(true)}
            >
              <CircleHelp size={19} />
            </button>
            <span className="manager-avatar">YOU</span>
          </div>
        </header>
        <main ref={container} key={tab}>
          {!saveOk && (
            <div className="save-warning">
              Autosave is unavailable. Export your career from Club before
              closing the game.
            </div>
          )}
          <div className="page-heading one-line">
            <h1>
              <span className="eyebrow">S{String(state.season).padStart(2, '0')} · W{String(state.week + 1).padStart(2, '0')}</span>
              {state.match ? 'Matchday' : ({ home: 'Overview', squad: 'Squad', tactics: 'Tactics', transfers: 'Transfers', recruitment: 'Recruitment', club: 'Club' } as Record<string, string>)[tab]}
            </h1>
            <div className="season-pill">
              <Flag size={15} />{' '}
              {leagueName(team.division)}
            </div>
          </div>
          {state.match ? (
            <div className="match-layout">
              <section className="match-centre card">
                <div className="match-status">
                  <span>
                    <Radio size={14} />{' '}
                    {state.match.complete
                      ? 'FULL-TIME'
                      : state.match.minute === 45
                        ? 'HALF-TIME'
                        : 'MATCHDAY LIVE'}
                  </span>
                  <b>{state.match.minute}′</b>
                </div>
                <div className="scoreboard">
                  <div>
                    <Crest team={team} />
                    <h3>{team.name}</h3>
                    <small>{home ? 'HOME' : 'AWAY'}</small>
                  </div>
                  <div className={`score${goalFx ? ' bump' : ''}`} key={goalFx ? `g${goalFx.n}` : 'score'}>
                    {state.match.us}
                    <span>:</span>
                    {state.match.them}
                  </div>
                  <div>
                    <Crest team={opp} />
                    <h3>{opp.name}</h3>
                    <small>{home ? 'AWAY' : 'HOME'}</small>
                  </div>
                </div>
                {goalFx && <div className={`goal-banner ${goalFx.side}`} role="status">{goalFx.side === 'us' ? `⚽ GOAL! ${team.name} ${state.match.us}–${state.match.them}` : `${opp.name} score · ${state.match.us}–${state.match.them}`}</div>}
                <div className="match-progress">
                  <i style={{ width: `${(state.match.minute / 90) * 100}%` }} />
                </div>
                <div className="xg-row">
                  <span>{state.match.xgUs.toFixed(2)}</span>
                  <small title="How many goals each side’s chances are worth.">LIKELY GOALS</small>
                  <span>{state.match.xgThem.toFixed(2)}</span>
                </div>
                {state.match.complete ? (
                  <div className="ft-report">
                    <h3>
                      {state.match.us > state.match.them
                        ? 'Victory!'
                        : state.match.us < state.match.them
                          ? 'Defeat'
                          : 'All square'}
                    </h3>
                    <p className="ft-scorers">
                      {state.match.timeline
                        .filter((e) => e.kind === 'goal')
                        .map(
                          (e) =>
                            `${e.side === 'us' ? (roster.find((p) => p.id === e.playerId)?.name ?? team.short) : opp.short} ${e.minute}′`,
                        )
                        .join(' · ') || 'No goals'}
                    </p>
                    {(() => {
                      const m = state.match;
                      const v = m ? judgeObjective(state, m) : null;
                      const t = v ? objectiveText(v.id) : null;
                      if (!v || !t) return null;
                      return (
                        <p className={`ft-goal ${v.ok ? 'ok' : 'missed'}`}>
                          🎯 Weekly goal — {t.title.toLowerCase()}: {v.ok ? `done! ${t.reward} settles when you continue.` : 'just missed. A fresh goal arrives next week.'}
                        </p>
                      );
                    })()}
                    <div className="ft-ratings">
                      {roster
                        .filter((p) => state.match!.ratings?.[p.id] !== undefined)
                        .sort(
                          (a, b) =>
                            (state.match!.ratings?.[b.id] ?? 0) -
                            (state.match!.ratings?.[a.id] ?? 0),
                        )
                        .map((p) => (
                          <span
                            key={p.id}
                            className={p.id === state.match!.motm ? 'motm' : ''}
                          >
                            <small>{p.position}</small> {p.name}
                            {state.match!.subs?.some((x) => x.on === p.id) && ' 🔼'}
                            {state.match!.subs?.some((x) => x.off === p.id) && ' 🔽'}
                            <b>
                              {state.match!.motm === p.id && '★ '}
                              {state.match!.ratings?.[p.id]?.toFixed(1) ?? '-'}
                            </b>
                          </span>
                        ))}
                    </div>
                  </div>
                ) : null}
                <TeamTalk state={state} onUpdate={update} />
                <MatchStatsPanel state={state} />
                <TacticSets state={state} onUpdate={update} compact />
                <Shouts state={state} onUpdate={update} />
                <PressRoom state={state} onUpdate={update} />
                <SubsPanel state={state} onUpdate={update} />
                <Highlights state={state} onSkip={() => update(simToEnd(state))} />
                <div className="match-cta">
                  <button className="primary wide" onClick={matchAction}>
                    {actionLabel}
                    <ArrowRight size={18} />
                  </button>
                  <small>
                    {state.match.complete
                      ? 'Results, training and finances settle when you continue.'
                      : 'Your tactical changes affect the next passage of play.'}
                  </small>
                </div>
              </section>
              <div className="match-right">
                <section className="card live-tactics">
                  <SectionTitle
                    eyebrow="FROM THE TOUCHLINE"
                    title="Change the game"
                  />
                  <TacticChoice
                    label="Mentality"
                    value={state.tactics.mentality}
                    values={['cautious', 'balanced', 'attacking']}
                    change={(v) =>
                      update(setTactics(state, { mentality: v as Mentality }))
                    }
                  />
                  <TacticChoice
                    label="Pressing"
                    value={state.tactics.press}
                    values={['low', 'normal', 'high']}
                    change={(v) =>
                      update(setTactics(state, { press: v as Press }))
                    }
                  />
                  <p className="fine">
                    Attacking and high pressing create more chances but expose
                    your defence and drain energy.
                  </p>
                </section>
                <section className="card commentary">
                  <SectionTitle
                    eyebrow="THE MATCH STORY"
                    title="From the press box"
                  />
                  {matchMood && (
                    <div className={`drama-line${matchMood.level >= 70 ? ' hot' : ''}`} role="status">
                      <span className="drama-mood">{matchMood.label} · {state.match!.minute}′</span>
                      <p>{matchDrama}</p>
                    </div>
                  )}
                  {matchMoment && (
                    <div className={`key-moment ${matchMoment.side}`}>
                      <span>⚡ KEY MOMENT</span>
                      <p><b>{matchMoment.minute}′</b> {matchMoment.text}</p>
                    </div>
                  )}
                  <div className="timeline" aria-live="polite">
                    {[...state.match.timeline].reverse().map((e, i) => (
                      <div
                        className={`timeline-event ${e.kind} ${e.side}`}
                        key={`${e.minute}-${i}`}
                      >
                        <b>{e.minute}′</b>
                        <div>
                          {e.kind === 'goal' && (
                            <strong>
                              <Goal size={15} /> GOAL
                            </strong>
                          )}
                          <p>{e.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <>
              {tab === 'home' && (
                <>
                  <NextStep state={state} onAction={stepAction} />
                  <div className="overview-grid">
                    <section className="fixture-hero">
                      <div className="fixture-top">
                        <span className="eyebrow">
                          <span className="live-dot" /> THE NEXT CHAPTER
                        </span>
                        <span>LEAGUE · MATCHWEEK {state.week + 1}</span>
                      </div>
                      <h2>
                        Make your
                        <br />
                        <em>mark.</em>
                      </h2>
                      <div className="fixture-teams">
                        <div>
                          <Crest team={team} />
                          <b>{team.name}</b>
                          <small>{home ? 'HOME' : 'AWAY'}</small>
                        </div>
                        <span className="versus">VS</span>
                        <div>
                          <Crest team={opp} />
                          <b>{opp.name}</b>
                          <small>{home ? 'AWAY' : 'HOME'} · {managerName(state, opp.id)}</small>
                          {isDerby(state, opp.id) && <small className="derby-tag">🔥 DERBY</small>}
                        </div>
                      </div>
                      <div className="hero-footer">
                        <span>
                          <Target size={14} /> Opponent: {opp.style} football
                        </span>
                        <small className="hero-note">Kick off from the card above — it always shows your next step.</small>
                      </div>
                      <div className="hero-lines" aria-hidden="true" />
                    </section>
                    <section className="briefing card">
                      <div className="section-heading">
                        <span className="eyebrow">THE BIG PICTURE</span>
                        <span className="tag">{seasonLabel}</span>
                      </div>
                      <div className="position-stat">
                        <b>{ordinal(rank)}</b>
                        <span>
                          in the {leagueDef(team.division).name}
                          <br />
                          <strong>{team.points} points</strong> from{' '}
                          {team.played} matches
                        </span>
                      </div>
                      <div className="stat-separator" />
                      <div className="brief-stat">
                        <span>Recent form</span>
                        <Form values={team.form} />
                      </div>
                      <div className="brief-stat">
                        <span>Available funds</span>
                        <b>{state.budget < 0 ? cashLabel(state.budget) : money(state.budget)}</b>
                      </div>
                      <div className="brief-stat">
                        <span>Board confidence</span>
                        <b>{state.trust}%</b>
                      </div>
                      <Meter value={state.trust} />
                      <p className="fine">
                        {rank <= 2
                          ? 'The promotion places are in reach. Keep your momentum.'
                          : state.trust < 35
                            ? 'The board is losing patience. Results and financial discipline matter.'
                            : 'The board wants a stable club and progress up the table.'}
                      </p>
                    </section>
                  </div>
                  <div id="pre-press" className="press-slot">
                    <PrePressCard state={state} onUpdate={update} />
                  </div>
                  <CareerCard state={state} />
                  <div className="metrics">
                    <div>
                      <Users />
                      <span>
                        Squad quality
                        <b>
                          {average('rating')}
                          <small>/100</small>
                        </b>
                      </span>
                      <small>Starting eleven</small>
                    </div>
                    <div>
                      <Zap />
                      <span>
                        Match readiness
                        <b>
                          {average('fitness')}
                          <small>%</small>
                        </b>
                      </span>
                      <Meter value={average('fitness')} />
                    </div>
                    <div>
                      <Shield />
                      <span>
                        Dressing room
                        <b>
                          {average('morale')}
                          <small>%</small>
                        </b>
                      </span>
                      <Meter value={average('morale')} color="blue" />
                    </div>
                    <div>
                      <Flag />
                      <span>
                        Fan sentiment
                        <b>
                          {state.fans}
                          <small>%</small>
                        </b>
                      </span>
                      <Meter value={state.fans} color="orange" />
                    </div>
                  </div>
                  <div className="content-columns">
                    <section className="card inbox" id="desk-card">
                      <SectionTitle
                        eyebrow="A MANAGER’S WORK IS NEVER DONE"
                        title="On your desk"
                        action={
                          <span className="notification">
                            <Bell size={16} />
                            {state.inbox?.resolved ? 'DONE' : '1 NEW'}
                          </span>
                        }
                      />
                      {state.inbox && (
                        <>
                          <span className="story-topic">
                            {state.inbox.id.toUpperCase()} · WEEK{' '}
                            {state.week + 1}
                          </span>
                          <h3>{state.inbox.title}</h3>
                          <p>{state.inbox.body}</p>
                          {state.inbox.resolved ? (
                            <div className="decision-result">
                              <Check size={18} />
                              <p>{state.inbox.outcome}</p>
                            </div>
                          ) : (
                            <div className="decision-buttons">
                              {state.inbox.options.map((text, i) => (
                                <button
                                  key={text}
                                  onClick={() =>
                                    update(
                                      chooseEvent(state, i as 0 | 1),
                                      'Decision made. The club moves forward.',
                                    )
                                  }
                                >
                                  {text}
                                  <ArrowUpRight size={16} />
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </section>
                    <section className="card">
                      <SectionTitle
                        eyebrow="THE RACE TAKES SHAPE"
                        title="League snapshot"
                        action={
                          <button
                            className="text-button"
                            onClick={() => { const n = { ...subs, club: 'fixtures' }; setSubs(n); localStorage.setItem('touchline-subtabs', JSON.stringify(n)); setTab('club'); }}
                          >
                            Full table <ArrowRight size={14} />
                          </button>
                        }
                      />
                      <Table state={state} />
                      <button
                        type="button"
                        className="ls-shortcut"
                        onClick={() => { const n = { ...subs, club: 'stats' }; setSubs(n); localStorage.setItem('touchline-subtabs', JSON.stringify(n)); setTab('club'); }}
                      >
                        📊 League stats &amp; top scorers <ArrowRight size={14} />
                      </button>
                      <p className="table-note">
                        <span className="live-dot" /> Top two go up · Bottom two
                        go down in the Premier League
                      </p>
                    </section>
                  </div>
                  <section className="news-strip">
                    <span className="eyebrow">AROUND THE CLUB</span>
                    {state.headlines.slice(0, 3).map((n, i) => (
                      <p key={i}>
                        <span>{String(i + 1).padStart(2, '0')}</span>
                        {n}
                      </p>
                    ))}
                  </section>
                </>
              )}
              {tab === 'squad' && (
                <>
<SubTabs tab={tab} value={sub} onChange={setSub} />
{sub === 'dressing' && (<>
                  <CaptaincyCard state={state} onUpdate={update} />
                  <DressingPanel state={state} onUpdate={update} />
</>)}
{sub === 'depth' && (<>
                  <DepthPanel state={state} onUpdate={update} />
</>)}
{sub === 'contracts' && <ContractsPanel state={state} onUpdate={update} />}
{sub === 'medical' && (<>
                  <MedicalPanel state={state} onUpdate={update} />
</>)}
{sub === 'players' && (<>
                  <div className="squad-banner">
                    <div>
                      <span className="eyebrow">
                        ONE BADGE. {roster.length} STORIES.
                      </span>
                      <h2>Your first team ({roster.length})</h2>
                      <p>
                        {starters.length} starters ·{' '}
                        {roster.filter((p) => p.injured).length} injuries ·{' '}
                        {money(roster.reduce((a, p) => a + p.wage, 0))} weekly
                        wages
                      </p>
                    </div>
                    <button
                      className="secondary"
                      onClick={() => setTab('tactics')}
                    >
                      Pick lineup <ArrowRight size={15} />
                    </button>
                  </div>
                  <div className="filter-row">
                    {['All', 'GK', 'DF', 'MF', 'FW'].map((v) => (
                      <button
                        className={filter === v ? 'active' : ''}
                        key={v}
                        onClick={() => setFilter(v)}
                      >
                        {({ All: 'All', GK: 'GK', DF: 'DEF', MF: 'MID', FW: 'ATT' } as Record<string, string>)[v]}
                      </button>
                    ))}
                    <button className={`view-toggle${compact ? '' : ' active'}`} aria-pressed={!compact} onClick={() => setCompact(!compact)}>{compact ? 'Show details' : 'Compact'}</button>
                  </div>
                  {talks && <RenewTalks state={state} playerId={talks} onUpdate={update} onClose={() => setTalks(null)} />}
                  {assign && <AssignSheet state={state} playerId={assign} onUpdate={update} onClose={() => setAssign(null)} />}
                  <div className={`squad-grid${compact ? ' compact' : ''}`}>
                    {roster.filter((p) => filter === 'All' || p.position === filter).length === 0 && <p className="empty-note">No players in this group yet — try another filter or sign one in Transfers.</p>}
                    {roster
                      .filter((p) => filter === 'All' || p.position === filter)
                      .sort(
                        (a, b) =>
                          Number(b.starting) - Number(a.starting) ||
                          b.rating - a.rating,
                      )
                      .map((p) => (
                        <PlayerCard
                          key={p.id}
                          player={p}
                          locked={locked}
                          place={placeOf(state, p.id)}
                          onAssign={() => setAssign(p.id)}
                          renewLabel={(() => { const y = renewYears(p); return `Renew ${y}y · £${wageDemand(state, p, y).ask}k`; })()}
                          onRenew={() => { const y = renewYears(p), n = renewContract(state, p.id, y); update(n, n === state ? undefined : `${p.name} signs for ${y} year${y > 1 ? 's' : ''} at £${n.players.find((x) => x.id === p.id)?.wage}k/wk.`); }}
                          onNegotiate={() => setTalks(p.id)}
                        />
                      ))}
                  </div>
</>)}
                </>
              )}
              {tab === 'tactics' && (
                <div className="tactics-grid">
<SubTabs tab={tab} value={sub} onChange={setSub} />
{sub === 'lineup' && (<>
                  <LineupPicker state={state} onUpdate={update} />
</>)}
{sub === 'shape' && (<>
                  <section className="card tactic-settings">
                    <SectionTitle
                      eyebrow="YOUR FOOTBALL, YOUR WAY"
                      title="Team instructions"
                    />
                    <TacticChoice
                      label="Formation"
                      value={state.tactics.formation}
                      values={[...FORMATIONS]}
                      change={(v) =>
                        update(setTactics(state, { formation: v as Formation }))
                      }
                    />
                    <p className="control-hint">
                      Attacking shapes (4-3-3, 3-4-3) stretch cautious teams;
                      5-3-2, 4-1-4-1 and 3-5-2 blunt attacking sides; 4-2-3-1
                      and 4-4-2 suit balanced games. Match your XI to the shape.
                    </p>
                    <TacticChoice
                      label="Mentality"
                      value={state.tactics.mentality}
                      values={['cautious', 'balanced', 'attacking']}
                      change={(v) =>
                        update(setTactics(state, { mentality: v as Mentality }))
                      }
                    />
                    <TacticChoice
                      label="Pressing"
                      value={state.tactics.press}
                      values={['low', 'normal', 'high']}
                      change={(v) =>
                        update(setTactics(state, { press: v as Press }))
                      }
                    />
                    <TacticChoice
                      label="Tempo"
                      value={state.tactics.tempo}
                      values={['patient', 'normal', 'quick']}
                      change={(v) =>
                        update(setTactics(state, { tempo: v as Tempo }))
                      }
                    />
                    <div className="assistant-note">
                      <Sparkles size={20} />
                      <p>
                        <b>Assistant’s report</b>
                        {opp.name} favour {opp.style} football. Your squad is{' '}
                        {average('fitness') < 60
                          ? 'tired — protect their energy.'
                          : 'ready for the challenge.'}
                      </p>
                    </div>
                  </section>
                  <DeepTacticsPanel state={state} onUpdate={update} />
</>)}
{sub === 'training' && (<>
                  <section className="card training-card">
                    <SectionTitle
                      eyebrow="WORK ON THE TRAINING GROUND"
                      title="This week’s focus"
                    />
                    <div className="training-options">
                      {(
                        [
                          {
                            id: 'balanced',
                            name: 'Balanced',
                            description:
                              'Steady recovery and youth development.',
                          },
                          {
                            id: 'fitness',
                            name: 'Recovery',
                            description:
                              'Restore fitness; less technical work.',
                          },
                          {
                            id: 'attack',
                            name: 'Attacking',
                            description:
                              'Develop forwards at the cost of energy.',
                          },
                          {
                            id: 'defence',
                            name: 'Defending',
                            description:
                              'Develop defenders at the cost of energy.',
                          },
                          {
                            id: 'bonding',
                            name: 'Team bonding',
                            description: 'Build morale and recover together.',
                          },
                        ] as {
                          id: Training;
                          name: string;
                          description: string;
                        }[]
                      ).map((t) => (
                        <button
                          key={t.id}
                          className={state.training === t.id ? 'active' : ''}
                          onClick={() => update(setTraining(state, t.id))}
                        >
                          <span>
                            {state.training === t.id ? (
                              <Check size={17} />
                            ) : (
                              <Target size={17} />
                            )}
                          </span>
                          <div>
                            <b>{t.name}</b>
                            <small>{t.description}</small>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                  <TrainingPanel state={state} onUpdate={update} />
</>)}
                </div>
              )}
              {tab === 'recruitment' && (
                <>
                  <ScoutsPanel state={state} onUpdate={update} />
                  <RegensPanel state={state} />
                  <div className="recruitment-summary">
                    <div>
                      <Search size={25} />
                      <span>
                        Scouting network<b>Level {state.scouting}</b>
                      </span>
                    </div>
                    <div>
                      <Wallet size={25} />
                      <span>
                        Transfer funds<b>{state.budget < 0 ? cashLabel(state.budget) : money(state.budget)}</b>
                      </span>
                    </div>
                    <div>
                      <Users size={25} />
                      <span>
                        Squad spaces<b>{roster.length}/25</b>
                      </span>
                    </div>
                  </div>
                </>
              )}
              {tab === 'transfers' && (
                <>
<BudgetLine state={state} onMoney={() => setTab('finance')} />
<SubTabs tab={tab} value={sub} onChange={setSub} />
{sub === 'offers' && (<>
                  <MedicalNews state={state} />
                  <Inbox
                    state={state}
                    onUpdate={update}
                    onTalks={(p, wage) =>
                      setDeal({ id: p.id, fee: p.counter ?? Math.round(askingPrice(p, state) * 0.85), wage, years: 3, instalments: false, swapId: '' })
                    }
                  />
</>)}

{sub === 'market' && (<>
                  <SectionTitle eyebrow="BUY · SELL · LOAN" title="Transfer market" />
                  <TransferMarket
                    state={state}
                    locked={locked}
                    onUpdate={update}
                    onNegotiate={(p) =>
                      setDeal({
                        id: p.id,
                        fee: p.counter ?? Math.round(askingPrice(p, state) * 0.85),
                        wage: p.wage,
                        years: 3,
                        instalments: false,
                        swapId: '',
                      })
                    }
                  />
                  <FreeAgents state={state} onUpdate={update} />
                  <SectionTitle
                    eyebrow="EYES ON THE FUTURE"
                    title="The shortlist"
                    action={
                      <span className="tag">
                        REFRESH IN {3 - (state.week % 3)} WEEKS
                      </span>
                    }
                  />
                  <div className="market-grid">
                    {state.market.map((p) => (
                      <article className="market-card card" key={p.id}>
                        <div className="market-top">
                          <span className="position-pill">{p.position}</span>
                          <span className="scouted">
                            <Check size={12} /> SCOUTED
                          </span>
                        </div>
                        <div className="market-player">
                          <div className="portrait">
                            {p.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                            <i />
                          </div>
                          <div>
                            <h3>{p.name}</h3>
                            <p>
                              {p.age} years · {p.position} · {p.personality}
                            </p>
                            <Stars p={p} />
                          </div>
                          <div className="rating">
                            <b>{rangeText(abilityRange(state, p))}</b>
                            <small>OVR</small>
                          </div>
                        </div>
                        <AttrGrid p={p} />
                        <div className="market-stats">
                          <span>
                            Potential<b>{p.potential}</b>
                          </span>
                          <span>
                            Weekly wage<b>{money(p.wage)}</b>
                          </span>
                          <span>
                            Transfer fee<b>Free</b>
                          </span>
                        </div>
                        <div className="btn-row">
                          <button
                            className="secondary"
                            onClick={() =>
                              setDeal({
                                id: p.id,
                                fee: 0,
                                wage: p.wage,
                                years: 3,
                                instalments: false,
                                swapId: '',
                              })
                            }
                          >
                            Offer contract <ArrowUpRight size={16} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
</>)}
{sub === 'sell' && (<>
                  <section className="departures">
                    <SectionTitle
                      eyebrow="CREATE ROOM TO GROW"
                      title="Possible departures"
                    />
                    <p className="muted">
                      Reserve players can be sold for 68% of their listed value.
                      Keep at least 14 players.
                    </p>
                    <div className="squad-grid">
                      {roster
                        .filter((p) => !p.starting)
                        .map((p) => (
                          <PlayerCard
                            key={p.id}
                            player={p}
                            locked={locked || roster.length <= 14}
                            sellFee={saleFee(state, p)}
                            onSell={() => {
                              const inDeal = (state.agreed ?? []).some((d) => d.playerId === p.id || d.swapId === p.id);
                              if (inDeal) { setToast(`${p.name} is part of an agreed deal. Withdraw it from Transfers → Offers first.`); return; }
                              if (!windowOpen(state)) { setToast('Sales complete when the window opens. List him for sale to attract bids now.'); return; }
                              const n = sellPlayer(state, p.id);
                              if (n === state) { setToast(`${p.name} can't be sold right now.`); return; }
                              update(n, `${p.name} has left the club.`);
                            }}
                          />
                        ))}
                    </div>
                  </section>
</>)}
                </>
              )}
              {tab === 'finance' && (<>
                <FinanceTab state={state} onUpdate={update} />
                  <div className="recruitment-summary">
                    <div>
                      <Search size={25} />
                      <span>
                        FFP net spend<b>{money(ffpNet(state))} / {money(ffpLimit(state))}</b>
                      </span>
                    </div>
                    <div>
                      <Wallet size={25} />
                      <span>
                        Transfer funds<b>{state.budget < 0 ? cashLabel(state.budget) : money(state.budget)}</b>
                      </span>
                    </div>
                    <div>
                      <Users size={25} />
                      <span>
                        Squad spaces<b>{roster.length}/25</b>
                      </span>
                    </div>
                  </div>
              </>)}
              {tab === 'club' && (
                <>
                  <SubTabs tab={tab} value={sub} onChange={setSub} />
                  {sub === 'investments' && <Investments state={state} onUpdate={update} />}
                  {sub === 'cups' && (<>
                  <CupPanel state={state} />
                  <CupPanel state={state} kind="lcup" />
                  <CupPanel state={state} euro />
                  <CupPanel state={state} kind="euro2" />
                  </>)}
                  {sub === 'career' && (<>
                  <JobCentre state={state} onUpdate={update} />
                  <StatsPanel state={state} />
                  <RecordsCard state={state} />
                  <HallCard state={state} />
                  </>)}
                  {sub === 'board' && (<>
                  <BoardRoom state={state} onUpdate={update} />
                  <MeetingCard state={state} onUpdate={update} />
                  <MyFinancesCard state={state} onUpdate={update} onInvest={() => setSub('investments')} />
                  <ManagerCard state={state} onUpdate={update} />
                  <InvestorCard state={state} onUpdate={update} />
                  <ScenarioCard state={state} />
                  <FanCard state={state} />
                  <TicketsCard state={state} onUpdate={update} />
                  <SponsorCard state={state} onUpdate={update} />
                  <StaffRoom state={state} onUpdate={update} />
                  <YouthPanel state={state} onUpdate={update} />
                  <div className="content-columns">
                    <section className="card club-foundation">
                      <SectionTitle
                        eyebrow="INVEST IN THE LONG GAME"
                        title="The club’s foundations"
                      />
                      {(['academy', 'scouting'] as const).map((type) => (
                        <div className="facility" key={type}>
                          <span className="facility-icon">
                            {type === 'academy' ? <Sprout /> : <Search />}
                          </span>
                          <div>
                            <h3>
                              {type === 'academy'
                                ? 'Youth academy'
                                : 'Scouting network'}{' '}
                              <small>LVL {state[type]}/5</small>
                            </h3>
                            <p>
                              {type === 'academy'
                                ? 'Stronger annual intakes and faster youth development.'
                                : 'Better players appear on your transfer shortlist.'}
                            </p>
                            <button
                              className="mini"
                              disabled={
                                state[type] >= 5 ||
                                state.budget <
                                  (type === 'academy'
                                    ? 350 + state.academy * 250
                                    : 240 + state.scouting * 180)
                              }
                              onClick={() =>
                                update(
                                  upgradeFacility(state, type),
                                  'The club is building for the future.',
                                )
                              }
                            >
                              {state[type] >= 5
                                ? 'Fully developed'
                                : `Upgrade · ${money(type === 'academy' ? 350 + state.academy * 250 : 240 + state.scouting * 180)}`}
                            </button>
                          </div>
                        </div>
                      ))}
                      <FacilityRows state={state} onUpdate={update} />
                    </section>
                    <section className="legacy-card">
                      <Trophy size={31} />
                      <span className="eyebrow">YOUR MANAGERIAL RECORD</span>
                      <h2>Leave a legacy.</h2>
                      <div>
                        <span>
                          <b>{state.careerGames}</b>matches
                        </span>
                        <span>
                          <b>{state.careerWins}</b>wins
                        </span>
                        <span>
                          <b>
                            {
                              state.history.filter(
                                (h) => h.outcome === 'Champions',
                              ).length
                            }
                          </b>
                          titles
                        </span>
                      </div>
                      <p>
                        {state.history[0]
                          ? `Last season: ${state.history[0].outcome}, ${ordinal(state.history[0].position)} place.`
                          : 'The first chapter is still being written.'}
                      </p>
                    </section>
                  </div>
                  </>)}
                  {sub === 'stats' && <LeagueStats state={state} onOpen={(id) => setProfileId(id)} />}
                  {sub === 'fixtures' && (<>
                  <section className="card full-table">
                    <SectionTitle
                      eyebrow="EVERY POINT MATTERS"
                      title={leagueName(tableDiv ?? team.division)}
                      action={
                        <span className="tag">MATCHWEEK {state.week + 1}</span>
                      }
                    />
                    <select className="league-select" value={tableDiv ?? team.division} onChange={(e) => setTableDiv(+e.target.value)}>
                      {LEAGUES.filter((l) => state.clubs.some((c) => c.division === l.division)).map((l) => (
                        <option key={l.division} value={l.division}>{l.flag} {l.name} ({l.country})</option>
                      ))}
                    </select>
                    <Table state={state} full division={tableDiv ?? team.division} onClub={setSquadClub} />
                    <p className="muted small">Tap a club to view its squad.</p>
                    <p className="table-note">
                      England: top three of the Championship go up, bottom three of the Premier Division go down. Top finishers in the big leagues qualify for the Champions Cup; the next-best finishers, the national cup winner and second-tier champions enter the Continental Trophy. Points: 3 for a win, 1 for a draw.
                    </p>
                  </section>
                  <FixturesCard state={state} onUpdate={update} />
                  </>)}
                  {sub === 'career' && (<>
                  {state.history.length > 0 && (
                    <section className="card history">
                      <SectionTitle
                        eyebrow="THE STORY SO FAR"
                        title="Season archive"
                      />
                      {state.history.map((h) => (
                        <div key={h.season}>
                          <b>Season {h.season}</b>
                          <span>
                            {leagueDef(h.division).name} ·{' '}
                            {ordinal(h.position)} · {h.points} pts
                          </span>
                          <strong>{h.outcome}</strong>
                        </div>
                      ))}
                    </section>
                  )}
                  <section className="card save-panel">
                    <div>
                      <span className="eyebrow">KEEP YOUR STORY SAFE</span>
                      <h2>Your career, everywhere.</h2>
                      <p>
                        Autosaved in this browser. Export a backup before
                        changing phones, clearing browser data or moving to
                        another game URL.
                      </p>
                    </div>
                    <label className="diff-setting">
                      Difficulty{' '}
                      <select
                        className="league-select"
                        aria-label="Change difficulty"
                        value={state.difficulty ?? 'medium'}
                        onChange={(e) => update(setDifficulty(structuredClone(state), e.target.value as Difficulty), 'Difficulty updated.')}
                      >
                        {DIFFICULTIES.map((d) => (
                          <option key={d.id} value={d.id}>{d.label}</option>
                        ))}
                      </select>
                    </label>
                    <div className="save-buttons">
                      <button className="secondary" onClick={exportGame}>
                        <Download size={16} /> Export save
                      </button>
                      <button
                        className="secondary"
                        onClick={() => file.current?.click()}
                      >
                        <Upload size={16} /> Import save
                      </button>
                      <button
                        className="text-button danger"
                        onClick={() => setConfirmReset(true)}
                      >
                        New career
                      </button>
                    </div>
                  </section>
                  <WorldPanel state={state} onUpdate={update} />
                  </>)}
                  {hiddenFile}
                </>
              )}
            </>
          )}
          <footer className="page-footer">
            <span>
              TOUCHLINE <b>CLUB ARCHITECT</b>
            </span>
            <small>
              Fictional clubs. Your story. ·{' '}
              {saveOk
                ? 'Career autosaved'
                : 'Export your career to keep it safe'}
            </small>
          </footer>
        </main>
        <nav className="mobile-nav" aria-label="Main navigation">
          {nav.filter((n) => n.id !== 'tactics' || isManagerMode(state)).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={tab === id ? 'active' : ''}
              onClick={() => setTab(id)}
            >
              <Icon size={21} />
              <span>{label === 'Recruitment' ? 'Scouting' : label === 'Overview' ? 'Home' : label}</span>
              {id === 'transfers' && unread > 0 && <span className="nav-badge" aria-label={`${unread} unread offers`}>{unread}</span>}
            </button>
          ))}
        </nav>
      </div>
      {profileId && <PlayerModal state={state} id={profileId} onClose={closeProfile} onOffer={state.rivals?.some((p) => p.id === profileId) || state.market.some((p) => p.id === profileId) ? () => { const p = state.rivals?.find((x) => x.id === profileId) ?? state.market.find((x) => x.id === profileId)!; closeProfile(); setDeal({ id: p.id, fee: p.counter ?? Math.round(askingPrice(p, state) * 0.85), wage: p.wage, years: 3, instalments: false, swapId: '' }); } : undefined} />}
      {cel.length > 0 && !state.match && <Celebrate items={cel} onDone={() => setCel((c) => c.slice(1))} />}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
      {help && (
        <div className="modal-backdrop" onClick={() => setHelp(false)}>
          <section
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-label="How to play"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button"
              aria-label="Close help"
              onClick={() => setHelp(false)}
            >
              <X />
            </button>
            <span className="eyebrow">WELCOME TO THE DUGOUT</span>
            <h2>One week. Big decisions.</h2>
            <p>
              Handle the story on your desk, set your lineup, choose training,
              then go to matchday. Play each 15-minute passage and change your
              approach when needed.
            </p>
            <ol>
              <li>
                <b>Build your team.</b> In Squad, start a reserve to replace a
                player in the same position.
              </li>
              <li>
                <b>Find a balance.</b> High pressing and quick play improve
                chance creation but cost energy. Attack leaves space behind you.
              </li>
              <li>
                <b>Think long term.</b> Recruit within your funds, sell
                reserves, improve facilities and develop youth. At least three
                academy players arrive every season.
              </li>
              <li>
                <b>Climb the pyramid.</b> Each season has 18 fixtures. The top
                two National League clubs go up; the bottom two Premier League
                clubs come down.
              </li>
              <li>
                <b>Keep your career.</b> Everything is saved here. Use Club →
                Export save for a backup.
              </li>
            </ol>
            <p className="fine">
              This is a seeded decision simulation with simplified opponents,
              not a 3D match engine. No time passes while the game is closed.
            </p>
            <button className="primary wide" onClick={() => setHelp(false)}>
              Back to the club <ArrowRight size={17} />
            </button>
          </section>
        </div>
      )}
      <SackedModal state={state} onUpdate={update} onNewCareer={() => setConfirmReset(true)} />
      <ReviewModal state={state} onUpdate={update} />
      {squadClub && <ClubSquadModal state={state} clubId={squadClub} onClose={() => setSquadClub(null)} onOffer={(p) => { setSquadClub(null); setDeal({ id: p.id, fee: p.counter ?? Math.round(askingPrice(p, state) * 0.85), wage: p.wage, years: 3, instalments: false, swapId: '' }); }} />}
      {deal && (() => {
        const t = state.market.find((p) => p.id === deal.id) ?? state.rivals?.find((p) => p.id === deal.id);
        if (!t) return null;
        const ask = askingPrice(t, state);
        const free = t.clubId === 'market';
        const win = windowStatus(state), open = windowOpen(state);
        const weeks = weeksToWindow(state);
        const agreed = agreedFor(state, t.id);
        const view = dealView(state, t.id);
        const clause = releaseClause(t);
        const unlock = clause ? Math.min(ask, clause) : ask;
        const feeLocked = view.feeLocked > 0;
        const wageLocked = view.termsLocked > 0 && deal.wage < (view.termsAsk ?? 0);
        const feeWalked = feeLocked && deal.fee < unlock;
        const walked = !free && (feeWalked || wageLocked);
        const lastAnswer = answer && answer.id === deal.id ? answer.text : '';
        const sellerName = free ? 'Free agent' : (state.clubs.find((c) => c.id === t.clubId)?.name ?? 'their club');
        const doWithdraw = () => {
          if (!agreed) return;
          const [next, wmsg] = withdrawAgreed(state, agreed.id);
          if (next !== state) update(next, wmsg); else setToast(wmsg);
          setAnswer(null);
        };
        const submit = () => {
          const [next, msg] = negotiate(state, deal.id, { ...deal, swapId: deal.swapId || undefined });
          if (next !== state) setState(next);
          setToast(msg);
          setAnswer({ id: deal.id, text: msg });
          const still = next.market.find((p) => p.id === deal.id) ?? next.rivals?.find((p) => p.id === deal.id);
          if (!still) setDeal(null);
          else { const c = still.counter; if (c) setDeal({ ...deal, fee: c }); }
        };
        const why = offerBlock(state, t, deal.fee, deal.instalments, deal.swapId || undefined);
        const feeLo = Math.min(Math.round(ask * 0.5), deal.fee), feeHi = Math.max(Math.round(ask * 1.3), deal.fee);
        const wageLo = Math.max(1, Math.min(Math.round(t.wage * 0.6), deal.wage)), wageHi = Math.max(Math.round(t.wage * 1.6) + 2, deal.wage);
        return (
          <div className="modal-backdrop" onClick={() => setDeal(null)}>
            <section className="help-modal deal-modal" role="dialog" aria-label="Negotiate" onClick={(e) => e.stopPropagation()}>
              <button className="close-button" aria-label="Close" onClick={() => setDeal(null)}><X /></button>
              <div className="deal-body">
                <div className={`win-banner ${win.deadline ? 'deadline' : win.open ? 'open' : 'closed'}`}>
                  <b>{win.title}</b>
                  <small>{win.open ? win.sub : free ? 'Free agents sign any time — this one joins straight away.' : `If they say yes, the deal is agreed now and completes in ${windowWeekText(state)} (${weeks} week${weeks === 1 ? '' : 's'}).`}</small>
                </div>
                <span className="eyebrow">NEGOTIATION</span>
                <h2>{t.name}</h2>
                <p>
                  {sellerName}{t.listed ? ' (listed)' : ''}{free ? '' : ` · asking ${money(ask)}`}{t.counter ? ` · they ask ${money(t.counter)}` : ''} · wants about {money(t.wage)}/wk · {t.personality}
                </p>
                {free && <p className="muted small">Free agent: no transfer fee, no agent fee. Wages only.</p>}
                {agreed ? (
                  <div className="agreed-strip">
                    <span>
                      <b>🤝 Agreed — completes {windowWeekText(state)}</b>
                      <small>
                        {agreed.kind === 'buy' ? 'Buying from' : 'Selling to'} {state.clubs.find((c) => c.id === agreed.clubId)?.name ?? 'the other club'} · £{agreed.fee}k{agreed.wage ? ` · ${money(agreed.wage)}/wk` : ''}{agreed.years ? ` · ${agreed.years}y` : ''}{agreed.instalments ? ' · instalments' : ''}{agreed.swapId ? ' · plus a swap' : ''}{agreed.sellOn ? ` · ${agreed.sellOn}% sell-on` : ''}.
                      </small>
                      <small>You can withdraw any time before then — no penalty.</small>
                    </span>
                  </div>
                ) : (
                  <>
                    {!free && <label className="deal-field">Fee offer: <b>{money(deal.fee)}</b>
                      <input type="range" min={feeLo} max={feeHi} value={deal.fee} onChange={(e) => setDeal({ ...deal, fee: +e.target.value })} />
                    </label>}
                    <label className="deal-field">Weekly wage: <b>{money(deal.wage)}</b>
                      <input type="range" min={wageLo} max={wageHi} value={deal.wage} onChange={(e) => setDeal({ ...deal, wage: +e.target.value })} />
                    </label>
                    <label className="deal-field">Contract: <b>{deal.years} years</b>
                      <input type="range" min={1} max={5} value={deal.years} onChange={(e) => setDeal({ ...deal, years: +e.target.value })} />
                    </label>
                    {!free && <><label className="deal-check">
                      <input type="checkbox" checked={deal.instalments} onChange={(e) => setDeal({ ...deal, instalments: e.target.checked })} /> Pay in instalments (40% now, rest over 6 weeks, +5% cost)
                    </label>
                    <p className="muted small">
                      Agent fee £{Math.round(agentFee(t, deal.fee) * dofDiscount(state))}k{clause ? ` · release clause £${clause}k (meet it and they must sell)` : ''}
                    </p></>}
                    {!free && (
                      <div className="seg-row" aria-label="Sell-on clause">
                        {[0, 10, 20, 30].map((v) => (
                          <button key={v} className={(deal.sellOn ?? 0) === v ? 'on' : ''} onClick={() => setDeal({ ...deal, sellOn: v })}>{v ? `${v}% sell-on` : 'No sell-on'}</button>
                        ))}
                      </div>
                    )}
                    {!free && <label className="deal-field">Swap a reserve (counts 80% of value)
                      <select value={deal.swapId} onChange={(e) => setDeal({ ...deal, swapId: e.target.value })}>
                        <option value="">No swap</option>
                        {roster.filter((p) => !p.starting && !p.loan).map((p) => (
                          <option key={p.id} value={p.id}>{p.name} ({p.position} {p.rating}, {money(Math.round(p.price * 0.8))})</option>
                        ))}
                      </select>
                    </label>}
                    {(() => {
                      const feeC = view.counter, wageC = view.wageCounter;
                      if (!lastAnswer && !walked && feeC === undefined && wageC === undefined) return null;
                      return (
                        <div className="their-answer" aria-live="polite">
                          <b>Their answer</b>
                          {lastAnswer && <p>{lastAnswer}</p>}
                          {walked && <p role="alert">They walked away — back in {view.lockedWeeks} week{view.lockedWeeks === 1 ? '' : 's'}{feeWalked ? `, or pay the full ${money(unlock)}` : ''}{wageLocked ? `, or match the full ${money(view.termsAsk ?? deal.wage)} a week` : ''}.</p>}
                          {!walked && view.roundsLeft !== undefined && view.roundsLeft > 0 && <p className="muted small">{view.roundsLeft} round{view.roundsLeft === 1 ? '' : 's'} of talks left.</p>}
                          {!walked && feeC !== undefined && <button className="secondary" onClick={() => setDeal({ ...deal, fee: feeC })}>Accept their {money(feeC)}</button>}
                          {!walked && wageC !== undefined && <button className="secondary" onClick={() => setDeal({ ...deal, wage: wageC })}>Match his {money(wageC)}/wk ask</button>}
                        </div>
                      );
                    })()}
                    <BudgetLine state={state} extraWage={deal.wage} />
                  </>
                )}
              </div>
              <div className="deal-actions">
                {agreed ? (
                  <>
                    <button className="secondary" onClick={doWithdraw}>Withdraw</button>
                    <button className="secondary" onClick={() => setDeal(null)}>Not now</button>
                  </>
                ) : (
                  <>
                    {why && <p className="offer-why" role="alert">⛔ {why}</p>}
                    <button className="primary" disabled={!!why || walked} onClick={submit}>{open || free ? 'Submit offer' : `Make offer · completes ${windowWeekText(state)}`}</button>
                    <button className="secondary" onClick={() => setDeal(null)}>Not now</button>
                  </>
                )}
              </div>
            </section>
          </div>
        );
      })()}
      {confirmReset && (
        <div className="modal-backdrop">
          <section
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Start a new career"
          >
            <h2>A new chapter?</h2>
            <p>
              This replaces the career in this browser. Export a save first if
              you want to keep it.
            </p>
            <button className="secondary wide" onClick={exportGame}>
              <Download size={16} /> Export this career
            </button>
            <button
              className="primary wide"
              onClick={() => {
                setState(null);
                setTab('home');
                setConfirmReset(false);
              }}
            >
              Choose a new club
            </button>
            <button
              className="text-button wide"
              onClick={() => setConfirmReset(false)}
            >
              Keep playing
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

