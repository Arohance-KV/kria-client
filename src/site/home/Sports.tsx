import { useRef } from 'react';
import gsap from 'gsap';
import { useGsap } from '../motion';

const SPORTS = [
    {
        name: 'Badminton',
        glyph: <><circle cx="24" cy="38" r="6" /><path d="M19.5 34 11 8M28.5 34 37 8M24 32V6M11 8q13-5 26 0M14.5 19h19" /></>,
        text: 'Singles and doubles. Tournaments can be scored point by point, or as game scores at the end.',
        tournaments: true,
    },
    {
        name: 'Cricket',
        glyph: <><path d="M31 5l8 8-19 19h-6v-6zM14 32l-7 7" /><circle cx="36" cy="37" r="5" /></>,
        text: "Tournaments are scored ball by ball, with a public scoreboard for everyone who can't be there.",
        tournaments: true,
    },
    {
        name: 'Table tennis',
        glyph: <><circle cx="20" cy="20" r="13" /><path d="M29.5 29.5 40 40" /><circle cx="39" cy="11" r="3.5" /></>,
        text: 'Quick matches with friends, hosted and scored on your phone.',
        tournaments: false,
    },
];

export function Sports() {
    const ref = useRef<HTMLElement>(null);
    useGsap(ref, () => {
        gsap.from('.sport', { y: 80, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.sp-grid', start: 'top 85%', once: true } });
    });
    return (
        <section ref={ref} className="sports" id="sports">
            <div className="wrap">
                <div className="org-head">
                    <div><p className="tag">Sports</p><h2 className="d h2 rv">Pick your sport.</h2></div>
                    <p className="lead rv">Each sport has its own rank. You get one after 5 decided matches in that sport.</p>
                </div>
                <div className="sp-grid">
                    {SPORTS.map(s => (
                        <article key={s.name} className="sport">
                            <svg className="glyph" viewBox="0 0 48 48" aria-hidden="true">{s.glyph}</svg>
                            <h3>{s.name}</h3>
                            <p>{s.text}</p>
                            <ul>
                                <li>Quick matches<b>Yes</b></li>
                                <li>Tournaments{s.tournaments ? <b>Yes</b> : <b className="no">Not yet</b>}</li>
                            </ul>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
