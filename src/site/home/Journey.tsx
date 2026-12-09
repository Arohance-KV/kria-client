import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import welcome from '@/assets/welcome.webp';
import { useGsap } from '../motion';

const WORDS = ['Play', 'Record', 'Step up'];
const STEPS = [
    ['Play', 'Start a match in a minute.', 'Pick a sport, share a join code and score it point by point from your phone. Got a group? Run a quick knockout and Kria draws the bracket.'],
    ['Build your record', 'Every result goes on your record.', 'Your win rate, your rank in each sport once you have 5 decided matches, and every title and award you earn. Weekly streaks are coming soon.'],
    ['Step up', 'Take it to a real tournament.', 'Find tournaments by sport and city, enter and pay in the app, then follow the auction, the draw and live scores. Coming soon: organisers see your record when you enter.'],
];

const Bar = () => <div className="sbar"><span>9:41</span><span className="bat" /></div>;

/**
 * Play → record → step up. The step in the middle of the viewport is active; it picks the
 * phone screen. That works with or without motion; GSAP only animates the switch.
 */
export function Journey() {
    const ref = useRef<HTMLElement>(null);
    const [active, setActive] = useState(0);

    const animate = useGsap(ref, () => {
        gsap.matchMedia().add('(min-width: 901px)', () => {
            gsap.fromTo('.prog i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 55%', end: 'bottom 55%', scrub: true } });
        });
    });

    useEffect(() => {
        const steps = ref.current?.querySelectorAll<HTMLElement>('.step');
        if (!steps) return;
        const io = new IntersectionObserver(entries => {
            for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }, { rootMargin: '-45% 0px -45% 0px' });
        steps.forEach(s => io.observe(s));
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        animate(() => {
            gsap.fromTo('.bgword', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
            if (active === 0) {
                gsap.fromTo('.sa', { textContent: 14 }, { textContent: 17, snap: { textContent: 1 }, duration: 1.2, ease: 'power1.inOut' });
                gsap.fromTo('.sb', { textContent: 13 }, { textContent: 15, snap: { textContent: 1 }, duration: 1.2, ease: 'power1.inOut' });
            } else if (active === 1) {
                gsap.fromTo('.jring', { strokeDashoffset: 213.6 }, { strokeDashoffset: 79, duration: 1.4, ease: 'power3.out' });
                gsap.fromTo('.phone .coin', { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.1, duration: 0.6, ease: 'back.out(2)', delay: 0.3 });
            } else {
                gsap.fromTo('.banner img', { scale: 1.2 }, { scale: 1, duration: 1.4, ease: 'power3.out' });
            }
        });
    }, [active, animate]);

    const on = (i: number) => (i === active ? ' on' : '');
    return (
        <section ref={ref} className="journey" id="how">
            <div className="wrap">
                <div className="j-head">
                    <h2 className="d h2 rv">From a quick game to the big draw.</h2>
                    <p className="lead rv">Kria is one place for the whole run: the games you play with friends, the record they build, and the tournaments that record takes you to.</p>
                </div>
                {/* Phones and tablets: pick a step instead of scrolling past three. */}
                <div className="j-tabs" role="group" aria-label="Step">
                    {WORDS.map((w, i) => <button key={w} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{w}</button>)}
                </div>
                <div className="jgrid">
                    <div className="steps">
                        <div className="prog" aria-hidden="true"><i style={{ '--p': String((active + 1) / STEPS.length) } as CSSProperties} /></div>
                        {STEPS.map(([tag, title, text], i) => (
                            <article key={tag} className={`step${on(i)}`} data-i={i}>
                                <p className="tag">{tag}</p>
                                <h3>{title}</h3>
                                <p>{text}</p>
                            </article>
                        ))}
                    </div>
                    <div className="stage">
                        <div className="bgword" aria-hidden="true">{WORDS[active]}</div>
                        <div className="phones">
                            <div className={`phone${on(0)}`} role="img" aria-label="App screen: a live badminton match, 17 to 15, with a join code">
                                <div className="scr">
                                    <Bar />
                                    <div className="row"><span className="pill">Badminton · Singles</span><span className="pill or"><i />Live</span></div>
                                    <p className="muted">Game 2 of 3 · You're hosting</p>
                                    <div className="score">
                                        <div className="side lead2"><span className="nm">Asha</span><b className="d sa">17</b></div>
                                        <div className="side"><span className="nm">Rohit</span><b className="d sb">15</b></div>
                                    </div>
                                    <p className="muted" style={{ textAlign: 'center' }}>Swipe up on a side to add a point</p>
                                    <div className="code"><span className="muted">Join code</span><b className="mono">K7QX2</b></div>
                                </div>
                            </div>
                            <div className={`phone${on(1)}`} role="img" aria-label="App screen: a player record with rank 12 in badminton, 63% win rate and three awards">
                                <div className="scr">
                                    <Bar />
                                    <div className="row" style={{ justifyContent: 'flex-start', gap: 12 }}><span className="av">AR</span><div><b>Asha Rao</b><p className="muted">Badminton</p></div></div>
                                    <div className="card row"><div><b className="d rank">#12</b><p className="muted">in badminton</p></div><p className="muted" style={{ textAlign: 'right' }}>41 decided<br />matches</p></div>
                                    <div className="card row">
                                        <svg className="wr-ring" viewBox="0 0 80 80" aria-hidden="true">
                                            <circle cx="40" cy="40" r="34" fill="none" stroke="#1D1D21" strokeWidth="8" />
                                            <circle className="jring" cx="40" cy="40" r="34" fill="none" stroke="#FF5A1F" strokeWidth="8" strokeLinecap="round" strokeDasharray="213.6" strokeDashoffset="79" />
                                        </svg>
                                        <div style={{ textAlign: 'right' }}><b className="d" style={{ fontSize: 44 }}>63%</b><p className="muted">win rate · 26 won, 15 lost</p></div>
                                    </div>
                                    <div className="coins">
                                        <div><span className="coin c-gold">1</span>Champion</div>
                                        <div><span className="coin c-silver">50</span>50 matches</div>
                                        <div><span className="coin c-bronze">K</span>Knockout win</div>
                                    </div>
                                    <div className="row card" style={{ padding: '12px 16px' }}><span className="muted">Weekly streak</span><span className="pill">Coming soon</span></div>
                                </div>
                            </div>
                            <div className={`phone${on(2)}`} role="img" aria-label="App screen: a badminton tournament with three categories and an Enter button">
                                <div className="scr">
                                    <Bar />
                                    <div className="banner"><img src={welcome} alt="" /><span className="pill or">Entries open</span></div>
                                    <div><b style={{ fontSize: 20 }}>Lakeside Badminton Open</b><p className="muted">Sat 14 Feb · Bengaluru · Auction on 7 Feb</p></div>
                                    <div className="cats">
                                        <div><span>Men's singles</span><b>₹500</b></div>
                                        <div><span>Women's singles</span><b>₹500</b></div>
                                        <div><span>Mixed doubles</span><b>₹800</b></div>
                                    </div>
                                    <div className="ph-btn">Enter men's singles</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <p className="muted" style={{ marginTop: 32 }}>Screens on this page show example data.</p>
            </div>
        </section>
    );
}
