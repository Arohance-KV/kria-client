import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGsap } from '../motion';
import { useLoop } from '../useLoop';
import { inr, LOTS, TEAMS } from './data';
import { TV_START, tvStep, type TvState } from './tvLoop';

/** The auction on the venue screen: lots open, bids climb, a team buys and its purse drops. */
export function BigScreen() {
    const ref = useRef<HTMLElement>(null);
    const [tv, setTv] = useState<TvState>(TV_START);
    const current = useRef(tv);

    const animate = useGsap(ref, () => {
        // The tilt-in shrinks the mock past reading on phones; there it just sits flat.
        gsap.matchMedia().add('(min-width: 601px)', () => {
            gsap.fromTo('.tv', { scale: 0.84, rotateX: 14, y: 40 }, { scale: 1, rotateX: 0, y: 0, ease: 'none', scrollTrigger: { trigger: '.tv-wrap', start: 'top 95%', end: 'top 25%', scrub: true } });
        });
    });

    useLoop(ref, () => {
        const { next, delay } = tvStep(current.current);
        current.current = next;
        setTv(next);
        return delay;
    }, 1400);

    // Each beat animates once it's on screen.
    useEffect(() => {
        animate(() => {
            if (tv.phase === 'open') gsap.fromTo('.tv-who, .tv-bid, .tv-lead', { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: 'power3.out' });
            else if (tv.phase === 'bidding') gsap.fromTo('.tv-bid', { yPercent: -30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' });
            else gsap.fromTo('.tv-sold', { scale: 1.6, opacity: 0, rotate: -8 }, { scale: 1, opacity: 1, rotate: -4, duration: 0.5, ease: 'back.out(2.2)' });
        });
    }, [tv, animate]);

    const lot = LOTS[tv.lot];
    return (
        <section ref={ref} className="screen-sec" id="screen">
            <div className="wrap">
                <div className="org-head">
                    <div><p className="tag">The auction</p><h2 className="d h2 rv">Put the auction on the big screen.</h2></div>
                    <p className="lead rv">Open the display link on the venue's screen. Every lot, bid and team purse updates as you run the bidding, with no login needed.</p>
                </div>
                <div className="tv-wrap">
                    <div className="tv" role="img" aria-label="Example venue screen for a live player auction: the player up for bid, the current bid and four team purses">
                        <div className="tv-scr">
                            <div className="tv-top"><b>Men's open · Player auction</b><span className="tv-meta">Lot {tv.lotNo} of 48</span><span className="pill or"><i />Live</span></div>
                            <div className="tv-lot">
                                <div className="tv-who">
                                    <span className="av tv-av">{lot.initials}</span>
                                    <div><b className="d tv-name">{lot.name}</b><p className="tv-meta">{lot.role} · Base {inr(lot.base)}</p></div>
                                </div>
                                <p className="tv-meta">Current bid</p>
                                <b className="d tv-bid tab">{inr(tv.bid)}</b>
                                <p className="tv-lead">{tv.phase === 'open' ? 'Opening bid' : `${TEAMS[tv.bidder]} lead`}</p>
                                {tv.phase === 'sold' && <span className="tv-sold">Sold to {TEAMS[lot.buyer]}</span>}
                            </div>
                            <div className="tv-purses">
                                <span className="tv-meta">Team purses</span>
                                {TEAMS.map((team, i) => (
                                    <div key={team} className="tp">
                                        <span className="row"><span>{team}</span><span>{inr(tv.purses[i])} left</span></span>
                                        <span className="tv-bar"><i style={{ width: `${tv.purses[i] / 1000}%` }} /></span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                <p className="muted" style={{ marginTop: 20 }}>Screen shows example data.</p>
            </div>
        </section>
    );
}
