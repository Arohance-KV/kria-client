import { Fragment, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGsap } from '../motion';

const WORDS = ['Badminton', 'Cricket', 'Table tennis', 'Quick matches', 'Knockouts', 'Auctions', 'Live scores'];

/** Endless sports strip that speeds up with scroll velocity and settles back. */
export function Marquee() {
    const ref = useRef<HTMLDivElement>(null);
    useGsap(ref, () => {
        const loop = gsap.to('.marq-track', { xPercent: -50, repeat: -1, duration: 30, ease: 'none' });
        ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: self => {
                const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 5);
                gsap.to(loop, { timeScale: boost, duration: 0.2, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: 1, duration: 1.2 }); } });
            },
        });
    });
    const group = (
        <div className="marq-group" aria-hidden="true">
            {WORDS.map(w => <Fragment key={w}><span>{w}</span><i /></Fragment>)}
        </div>
    );
    return (
        <div ref={ref} className="marq" aria-label={WORDS.join(', ')}>
            <div className="marq-track">{group}{group}</div>
        </div>
    );
}
