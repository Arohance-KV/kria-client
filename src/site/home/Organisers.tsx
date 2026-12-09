import { useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGsap } from '../motion';
import { inr, PURSES, TEAMS } from './data';

const FEATURES = [
    [<><path d="M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z" /><path d="M14 7v12" /></>, 'Entries and payments', 'Categories with their own fees. Players enter and pay online, and you approve each entry.'],
    [<path d="M14 4l6 6M11 7l6 6M12.5 5.5l-6 6 6 6M3 21l6-6" />, 'Player auction', 'Run bidding from your laptop while the venue screen shows every lot, bid and team purse.'],
    [<path d="M3 5h5v5H3zM3 14h5v5H3zM8 7.5h4v9H8M12 12h4M16 9h5v6h-5z" />, 'Draws your way', 'Knockout, league or groups, built from the entries you approved.'],
    [<><circle cx="12" cy="12" r="3" /><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7" /></>, 'Live scoring', 'Ball by ball for cricket, point by point for badminton, with a public scoreboard link to share.'],
    [<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5.5 5.5 0 0 1 3.5 6" /></>, 'Staff accounts', 'Bring in helpers to score matches and run the day with you.'],
    [<><circle cx="12" cy="9" r="6" /><path d="M8.5 14l-1.5 7 5-3 5 3-1.5-7" /></>, 'Awards and updates', "Post announcements and give awards that go on each player's record."],
] as const;

const SIDE = ['Overview', 'Categories', 'Registrations', 'Auction', 'Teams', 'Matches', 'Staff', 'Announcements'];

export function Organisers() {
    const ref = useRef<HTMLElement>(null);
    useGsap(ref, () => {
        // The tilt-in shrinks the mock past reading on phones; there it just sits flat.
        gsap.matchMedia().add('(min-width: 601px)', () => {
            gsap.fromTo('.dash', { rotateX: 26, scale: 0.9, y: 80 }, { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.persp', start: 'top 95%', end: 'top 30%', scrub: true } });
        });
        const out = ref.current?.querySelector('.bid');
        const bid = { v: 2000 };
        gsap.to(bid, {
            v: 14500, duration: 2, ease: 'power2.out',
            scrollTrigger: { trigger: '.dash', start: 'top 60%', once: true },
            onUpdate: () => { if (out) out.textContent = inr(Math.round(bid.v / 500) * 500); },
        });
        gsap.from('.bar i', { scaleX: 0, transformOrigin: 'left', stagger: 0.08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.purse', start: 'top 80%', once: true } });
        gsap.from('.feat', { y: 36, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.feats', start: 'top 85%', once: true } });
    });

    return (
        <section ref={ref} className="org" id="organisers">
            <div className="wrap">
                <div className="org-head">
                    <div><p className="tag">For organisers</p><h2 className="d h2 rv">Run the whole tournament from one place.</h2></div>
                    <p className="lead rv">Set it up on the web. Entries, payments, the auction, the draw and live scores all run from one dashboard.</p>
                </div>
                <div className="persp">
                    <div className="dash" role="img" aria-label="Organiser dashboard showing a live player auction: current bid 14,500 rupees and four team purses">
                        <div className="dside">{SIDE.map(s => <span key={s} className={s === 'Auction' ? 'on' : undefined}>{s}</span>)}</div>
                        <div className="dmain">
                            <div className="row"><div><b style={{ fontSize: 20 }}>Men's open · Auction</b><p className="muted">Lot 14 of 48</p></div><span className="pill or"><i />Live</span></div>
                            <div className="dgrid">
                                <div className="card">
                                    <div className="row" style={{ justifyContent: 'flex-start', gap: 12 }}><span className="av">VK</span><div><b>Vikram K.</b><p className="muted">Base ₹2,000 · all-rounder</p></div></div>
                                    <p className="muted" style={{ marginTop: 18 }}>Current bid</p>
                                    <b className="d bid">{inr(14500)}</b>
                                    <p className="muted">Thunder Smashers lead</p>
                                    <div className="dbtns"><span className="t">Sold</span><span>Next bid ₹15,000</span><span>Skip</span></div>
                                </div>
                                <div className="card purse">
                                    <b>Team purses</b>
                                    {TEAMS.map((team, i) => (
                                        <div key={team}>
                                            <span className="row"><span>{team}</span><span className="muted">{inr(PURSES[i])} left</span></span>
                                            <span className="bar"><i style={{ width: `${PURSES[i] / 1000}%` }} /></span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="feats">
                    {FEATURES.map(([icon, title, text]) => (
                        <div key={title} className="feat">
                            <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </div>
                    ))}
                </div>
                <div className="cta">
                    <Link className="btn pri" to="/register">Create an organiser account</Link>
                    <Link className="lnk" to="/login">Sign in</Link>
                </div>
            </div>
        </section>
    );
}
