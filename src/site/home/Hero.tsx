import { useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGsap } from '../motion';

const LINE1 = 'Every match';
const STEPS = [
    ['01', 'Play', 'Quick matches with friends, scored on your phone.'],
    ['02', 'Build a record', 'Every result counts toward your rank and awards.'],
    ['03', 'Step up', 'Enter tournaments run by organisers.'],
];

export function Hero() {
    const ref = useRef<HTMLElement>(null);
    useGsap(ref, () => {
        gsap.timeline({ defaults: { ease: 'power4.out' } })
            .fromTo('.hB-1 span', { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.035 }, 0.1)
            .fromTo('.hB-2', { yPercent: 105 }, { yPercent: 0, duration: 1.3 }, 0.4)
            .fromTo('.hB-2', { backgroundSize: '160%' }, { backgroundSize: '100%', duration: 2.2, ease: 'power2.out' }, 0.4)
            .fromTo('.b-in', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1 }, 0.9);
        // On scroll the two lines slide apart and the photo pans inside the letters.
        const scrub = () => ({ trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true });
        gsap.to('.hB-1', { xPercent: -14, ease: 'none', scrollTrigger: scrub() });
        gsap.to('.hB-2w', { xPercent: 10, ease: 'none', scrollTrigger: scrub() });
        gsap.to('.hB-2', { backgroundPosition: '80% 38%', ease: 'none', scrollTrigger: scrub() });
    });

    return (
        <section ref={ref} className="hero">
            <h1 className="hB-type" aria-label="Every match counts.">
                <span className="hB-l hB-1" aria-hidden="true">
                    {[...LINE1].map((c, i) => <span key={i}>{c === ' ' ? ' ' : c}</span>)}
                </span>
                <span className="hB-l hB-2w" aria-hidden="true"><span className="hB-2">counts.</span></span>
            </h1>
            <div className="wrap hB-foot">
                <div className="b-in">
                    <p className="lead">Play quick matches with friends, build a record that follows you, and take it into tournaments run by organisers. Badminton, cricket and table tennis.</p>
                    <div className="cta">
                        <Link className="btn pri" to="/#get-app">Get the app</Link>
                        <Link className="btn ghost" to="/register">Run a tournament</Link>
                    </div>
                    <p className="muted" style={{ marginTop: 12 }}>Coming soon to Android and iOS.</p>
                </div>
                <div className="hB-steps b-in">
                    {STEPS.map(([n, title, text]) => <div key={n}><span>{n}</span><b>{title}</b><p>{text}</p></div>)}
                </div>
            </div>
        </section>
    );
}
