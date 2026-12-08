import { useRef } from 'react';
import gsap from 'gsap';
import welcome from '@/assets/welcome.webp';
import { Doors } from '@/site/Doors';
import { SiteLayout } from '@/site/SiteLayout';
import { useGsap } from '@/site/motion';
import { usePageTitle } from '@/site/usePageTitle';

const WHAT = [
    ['Play', 'Quick matches with friends, hosted and scored on your phone.'],
    ['Build a record', 'Every result counts toward your rank, win rate and awards in each sport.'],
    ['Step up', 'Organisers run real tournaments on Kria, from entries and the auction to the final. Soon your record goes with you when you enter.'],
];

// What happened, without stats (the user's call, 2026-12-08).
const TIMELINE = [
    ['2023', 'The idea', 'We co-founded a local badminton league in Bangalore and ran its auction on paper. We asked why no proper platform existed for it.'],
    ['Early 2024', 'The first build', 'One sport, one city. Our first tournament ran on an early prototype.'],
    ['Mid 2024', 'The auction engine', 'Staff-assisted bidding went live, with every bid logged and every team budget tracked as it happened.'],
    ['Late 2024', 'A bigger team', 'We grew the team and started on categories, leaderboards and player career profiles.'],
    ['2025', 'The goal gets clearer', 'Proper tournament infrastructure for every local athlete, whatever the city or sport.'],
    ['2026', 'The Kria app for players', 'Quick matches, a record that builds with every result, and tournament entry in one app. Coming soon to Android and iOS.'],
];

const TEAM = [['KB', 'Kaivanya Bhandari', 'Co-Founder'], ['NA', 'Neer Ajbani', 'CEO'], ['RS', 'Rohan Sunwar', 'Product Manager and Lead Engineer']];

export default function OurStoryPage() {
    usePageTitle('Our story · Kria');
    const ref = useRef<HTMLDivElement>(null);
    useGsap(ref, () => {
        gsap.fromTo('.ph > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' });
        gsap.fromTo('.photo-band img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.photo-band', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo('.tl-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.tl-list', start: 'top 70%', end: 'bottom 70%', scrub: true } });
    });

    return (
        <SiteLayout>
            <div ref={ref} className="page">
                <section className="wrap ph">
                    <p className="tag">Our story</p>
                    <h1 className="d ph-h">Started at a badminton league in Bangalore.</h1>
                    <p className="lead">In 2023 we co-founded a local badminton league and ran its player auction on paper. Watching that, we asked why no proper platform existed for it. Kria is what we built instead.</p>
                </section>
                <div className="photo-band"><img src={welcome} alt="A batter in a floodlit stadium at dusk" /></div>
                <section className="wrap split">
                    <h2 className="d h2 rv">One place for the whole run.</h2>
                    <div className="trio">{WHAT.map(([title, text]) => <p key={title}><b>{title}</b>{text}</p>)}</div>
                </section>
                <section className="wrap tl">
                    <h2 className="d h2 rv">How we got here.</h2>
                    <div className="tl-list">
                        <div className="tl-line" aria-hidden="true"><i /></div>
                        {TIMELINE.map(([year, title, text]) => (
                            <div key={year} className="tl-row"><span className="yr">{year}</span><div><h3>{title}</h3><p>{text}</p></div></div>
                        ))}
                    </div>
                </section>
                <section className="wrap team">
                    <h2 className="d h2 rv">The team.</h2>
                    <div className="team-grid">
                        {TEAM.map(([initials, name, role]) => (
                            <div key={name} className="member"><span className="av">{initials}</span><div><b>{name}</b><span className="muted">{role}</span></div></div>
                        ))}
                    </div>
                </section>
                <Doors />
            </div>
        </SiteLayout>
    );
}
