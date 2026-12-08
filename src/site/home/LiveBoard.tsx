import { useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useGsap } from '../motion';
import { useLoop } from '../useLoop';
import { inr, TEAMS } from './data';

const BARS = [[TEAMS[0], '62%'], [TEAMS[1], '48%'], [TEAMS[2], '71%']];

export function LiveBoard() {
    const ref = useRef<HTMLElement>(null);
    const [score, setScore] = useState<[number, number]>([17, 15]);
    const [bid, setBid] = useState({ amount: 14500, lead: 0 });

    const animate = useGsap(ref, () => {
        gsap.timeline({ defaults: { ease: 'power4.out' }, scrollTrigger: { trigger: '.bento', start: 'top 80%', once: true } })
            .fromTo('.tile', { scale: 0.9, rotateX: -14, opacity: 0 }, { scale: 1, rotateX: 0, opacity: 1, duration: 1, stagger: 0.07 }, 0)
            .fromTo('.cring', { strokeDashoffset: 213.6 }, { strokeDashoffset: 79, duration: 1.4, ease: 'power3.out' }, 0.5)
            .fromTo('.brl', { strokeDasharray: 200, strokeDashoffset: 200 }, { strokeDashoffset: 0, duration: 1.2, stagger: 0.12, ease: 'power2.inOut' }, 0.5)
            .fromTo('.t-bid .bars i', { '--w': '0%' }, { '--w': (_: number, el: HTMLElement) => el.dataset.w, duration: 1.2, stagger: 0.1 }, 0.6);
        // The two tile columns drift at slightly different speeds.
        const drift = () => ({ trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true });
        gsap.to('.t-score, .t-rank, .t-code', { y: -20, ease: 'none', scrollTrigger: drift() });
        gsap.to('.t-bid, .t-coins, .t-link', { y: 14, ease: 'none', scrollTrigger: drift() });
    });
    const pop = (sel: string) => animate(() => {
        gsap.fromTo(sel, { yPercent: -30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' });
    });

    // Example numbers keep moving while the board is on screen.
    useLoop(ref, () => {
        if (Math.random() < 0.6) {
            setScore(([a, b]) => [a >= 21 ? 11 : a + 1, b]);
            pop('.c1');
        } else {
            setScore(([a, b]) => [a, b >= 21 ? 9 : b + 1]);
            pop('.c2');
        }
        return 2600;
    }, 2600);
    useLoop(ref, () => {
        setBid(({ amount, lead }) => ({ amount: amount >= 24000 ? 14500 : amount + 500, lead: (lead + 1) % 3 }));
        pop('.cbid');
        return 2100;
    }, 2100);

    return (
        <section ref={ref} className="live" id="live">
            <div className="wrap live-in">
                <div className="live-txt">
                    <p className="tag">Live on Kria</p>
                    <h2 className="d h2 rv">Everything updates as it happens.</h2>
                    <p className="lead rv">Scores point by point or ball by ball, auction bids as they land, and ranks that move with every result. Players follow in the app. Anyone else can open the public link.</p>
                    <p className="muted">Tiles show example data.</p>
                </div>
                <div className="bento" role="img" aria-label="Example live tiles: a badminton score, an auction bid, a player rank, a knockout draw, awards, a join code and a public scoreboard link">
                    <div className="tile t-score">
                        <div className="row"><span className="pill">Badminton · Singles</span><span className="pill or"><i />Live</span></div>
                        <div className="nums">
                            <div><span className="muted">Asha</span><b className="d tab c1">{score[0]}</b></div>
                            <div><span className="muted">Rohit</span><b className="d tab c2">{score[1]}</b></div>
                        </div>
                        <span className="muted">Game 2 of 3</span>
                    </div>
                    <div className="tile t-bid">
                        <div className="row"><span className="muted">Auction · Lot 14 of 48</span><span className="pill or"><i />Live</span></div>
                        <div className="row" style={{ justifyContent: 'flex-start', gap: 12 }}>
                            <span className="av">VK</span>
                            <div><b>Vikram K.</b><p className="muted">Base ₹2,000</p></div>
                        </div>
                        <b className="d amt tab cbid">{inr(bid.amount)}</b>
                        <span className="muted">{TEAMS[bid.lead]} lead</span>
                        <div className="bars">
                            {BARS.map(([team, w]) => <div key={team}><span>{team}</span><i style={{ '--w': w } as CSSProperties} data-w={w} /></div>)}
                        </div>
                    </div>
                    <div className="tile t-rank">
                        <div><b className="d big">#12</b><p className="muted">in badminton</p></div>
                        <svg className="wr-ring" viewBox="0 0 80 80" aria-hidden="true">
                            <circle cx="40" cy="40" r="34" fill="none" stroke="#1D1D21" strokeWidth="8" />
                            <circle className="cring" cx="40" cy="40" r="34" fill="none" stroke="#FF5A1F" strokeWidth="8" strokeLinecap="round" strokeDasharray="213.6" strokeDashoffset="79" />
                        </svg>
                    </div>
                    <div className="tile t-br">
                        <span className="muted">Men's singles · Knockout</span>
                        <svg viewBox="0 0 220 160" aria-hidden="true">
                            <g fill="none" stroke="#55555E" strokeWidth="2" strokeLinecap="round">
                                <path className="brl" d="M62 20H80V60H62M80 40H100" />
                                <path className="brl" d="M62 100H80V140H62M80 120H100" />
                                <path className="brl" d="M146 40H165V120H146M165 80H180" />
                            </g>
                            <text x="0" y="24">Asha R.</text><text x="0" y="64">Meera S.</text>
                            <text x="0" y="104">Rohit P.</text><text x="0" y="144">Dev A.</text>
                            <text x="104" y="44">Asha</text><text x="104" y="124">Rohit</text>
                            <text x="184" y="84" style={{ fill: 'var(--ori)' }}>Final</text>
                        </svg>
                    </div>
                    <div className="tile t-coins">
                        <span className="muted">Awards</span>
                        <div className="row"><span className="coin c-gold">1</span><span className="coin c-silver">50</span><span className="coin c-bronze">K</span></div>
                    </div>
                    <div className="tile t-code"><span className="muted">Join code</span><b className="mono">K7QX2</b></div>
                    <div className="tile t-link"><span className="muted">Public scoreboard</span><b style={{ fontSize: 15 }}>Anyone with the link can follow live.</b></div>
                </div>
            </div>
        </section>
    );
}
