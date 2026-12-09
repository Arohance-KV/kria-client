import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGsap } from '../motion';
import { DRAW_ROUNDS } from './data';
import { knockoutLayout, knockoutRounds } from './knockout';

const TABS = [['ko', 'Knockout'], ['league', 'League'], ['groups', 'Group stage']] as const;
type Tab = (typeof TABS)[number][0];

const LABELS = ['Quarter-finals', 'Semi-finals', 'Final', 'Champion'];
const DRAW = knockoutLayout(DRAW_ROUNDS);
const ROUNDS = knockoutRounds(DRAW_ROUNDS);
const LEAGUE = [['Thunder Smashers', 4, 1], ['Net Ninjas', 4, 1], ['Court Kings', 3, 2], ['Rally Riders', 2, 3], ['Drop Shots', 1, 4], ['Net Rushers', 1, 4]] as const;
const GROUPS = [
    ['Group A', [['Thunder Smashers', 2, 0, true], ['Court Kings', 1, 1, true], ['Drop Shots', 0, 2, false]]],
    ['Group B', [['Net Ninjas', 2, 0, true], ['Rally Riders', 1, 1, true], ['Net Rushers', 0, 2, false]]],
] as const;

function Knockout() {
    const last = DRAW_ROUNDS.length;
    return (
        <svg viewBox="0 0 1180 450" role="img" aria-label="Example knockout draw: eight players from the quarter-finals to a champion">
            {LABELS.map((l, r) => <text key={l} className="lbl" x={r * 320 + 2} y={18}>{l}</text>)}
            <g fill="none" stroke="#55555E" strokeWidth="2">
                {DRAW.lines.map(l => <path key={l.d} className={`kl r${l.round}`} d={l.d} />)}
            </g>
            {DRAW.boxes.map(b => (
                <g key={`${b.round}-${b.y}`} className={`kbx r${b.round}${b.won ? ' w' : ''}${b.round === last ? ' champ' : ''}`}>
                    <rect x={b.x + 1} y={b.y - 20} width={198} height={40} rx={10} />
                    <text x={b.x + 16} y={b.y + 5}>{b.name}</text>
                </g>
            ))}
        </svg>
    );
}

export function Formats() {
    const ref = useRef<HTMLElement>(null);
    const [tab, setTab] = useState<Tab>('ko');
    const switched = useRef(false);

    const animate = useGsap(ref, () => {
        // The draw fills in round by round as you scroll.
        gsap.set('.kl', { strokeDasharray: 400, strokeDashoffset: 400 });
        gsap.set('.kbx.r2, .kbx.r3, .kbx.r4', { opacity: 0 });
        gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.kb', start: 'top 75%', end: 'bottom 40%', scrub: 1 } })
            .to('.kl.r1', { strokeDashoffset: 0, stagger: 0.04 })
            .to('.kbx.r2', { opacity: 1, stagger: 0.05 })
            .to('.kl.r2', { strokeDashoffset: 0, stagger: 0.04 })
            .to('.kbx.r3', { opacity: 1, stagger: 0.05 })
            .to('.kl.r3', { strokeDashoffset: 0, stagger: 0.04 })
            .to('.kbx.r4', { opacity: 1 });
    });

    useEffect(() => {
        if (!switched.current) return;
        animate(() => {
            gsap.fromTo(`.fm-panel[data-p="${tab}"]`, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });
        });
        ScrollTrigger.refresh();
    }, [tab, animate]);

    const pick = (t: Tab) => { switched.current = true; setTab(t); };
    return (
        <section ref={ref} className="formats" id="formats">
            <div className="wrap">
                <div className="org-head">
                    <div><p className="tag">Draws</p><h2 className="d h2 rv">Knockout, league or groups.</h2></div>
                    <p className="lead rv">Build the draw from the entries you approved. Badminton can also play a group stage before the knockout.</p>
                </div>
                <div className="fm-tabs" role="group" aria-label="Format">
                    {TABS.map(([key, label]) => (
                        <button key={key} type="button" aria-pressed={tab === key} onClick={() => pick(key)}>{label}</button>
                    ))}
                </div>
                <div className="fm-panel kb" data-p="ko" hidden={tab !== 'ko'}>
                    <Knockout />
                    {/* Small screens get the draw as rounds of match cards; CSS shows one or the other. */}
                    <ol className="kb-list" aria-label="Example knockout draw, round by round">
                        {ROUNDS.map((matches, r) => (
                            <li key={LABELS[r]}>
                                <h3>{LABELS[r]}</h3>
                                <ul>
                                    {matches.map(m => (
                                        <li key={m.players.join()} className={r === ROUNDS.length - 1 ? 'kb-m kb-champ' : 'kb-m'}>
                                            {m.players.map(p => <span key={p} className={p === m.winner ? 'w' : undefined}>{p}</span>)}
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="fm-panel" data-p="league" hidden={tab !== 'league'}>
                    <table className="ltable">
                        <caption>Example league · Men's open teams</caption>
                        <thead><tr><th scope="col">Team</th><th scope="col">Played</th><th scope="col">Won</th><th scope="col">Lost</th></tr></thead>
                        <tbody>{LEAGUE.map(([team, won, lost]) => <tr key={team} className="fx"><td>{team}</td><td>{won + lost}</td><td>{won}</td><td>{lost}</td></tr>)}</tbody>
                    </table>
                </div>
                <div className="fm-panel" data-p="groups" hidden={tab !== 'groups'}>
                    <div className="groups">
                        {GROUPS.map(([name, rows]) => (
                            <div key={name} className="gcard fx">
                                <b>{name}</b>
                                <table className="ltable">
                                    <thead><tr><th scope="col">Team</th><th scope="col">Won</th><th scope="col">Lost</th></tr></thead>
                                    <tbody>{rows.map(([team, won, lost, through]) => (
                                        <tr key={team}><td>{team}{through && <span className="through">Through</span>}</td><td>{won}</td><td>{lost}</td></tr>
                                    ))}</tbody>
                                </table>
                            </div>
                        ))}
                        <div className="gcard fx">
                            <b>Semi-finals</b>
                            <div className="semis"><span className="muted">Knockout</span><p>Thunder Smashers v Rally Riders</p><p>Net Ninjas v Court Kings</p></div>
                        </div>
                    </div>
                </div>
                <p className="muted" style={{ marginTop: 20 }}>Draws show example data.</p>
            </div>
        </section>
    );
}
