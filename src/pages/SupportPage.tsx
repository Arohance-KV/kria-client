import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { SiteLayout } from '@/site/SiteLayout';
import { useGsap } from '@/site/motion';
import { usePageTitle } from '@/site/usePageTitle';

// Every answer here is checked against the code before it ships (spec §6.7).
const FAQ = [
    { id: 'g-start', title: 'Getting started', items: [
        ['How do I run a tournament on Kria?', "Create an organiser account on this site, then choose Create tournament. Add its sports, dates and venue, then add a category for each event you run, such as men's singles, with its own format and entry fee."],
        ['Can one tournament have several categories?', "Yes. Each category has its own format, entry fee and entries, so men's singles and mixed doubles can run side by side."],
        ['Which sports can I run tournaments for?', 'Badminton and cricket.'],
        ['Can other people help me run it?', 'Yes. In Staff, add people with their own login. They can manage everything except payments, staff, and editing or deleting the tournament.'],
    ] },
    { id: 'g-entries', title: 'Entries and payments', items: [
        ['How do players enter my tournament?', 'In the Kria app: they find your tournament, pick a category and pay the entry fee online. You approve or reject each entry in Registrations. The app is coming soon to Android and iOS.'],
        ['Can I reject an entry?', 'Yes, and you can add a reason when you do.'],
    ] },
    { id: 'g-auction', title: 'Auction', items: [
        ['What kinds of auction can I run?', 'Live: you run the bidding on Kria while a venue screen shows every lot, bid and team purse. Manual: you hold the draft offline and record each pick.'],
        ['How do I show the auction on a big screen?', "Open the display link from the Auction section on the venue's screen. It updates as you bid, with no login needed."],
        ['Can I undo a sale?', "Yes. Undo last sale puts the player back on the block and returns the money to the team's purse."],
    ] },
    { id: 'g-draws', title: 'Draws and scoring', items: [
        ['Which formats can I use?', 'Knockout or league. Badminton can also play a group stage before the knockout, for singles, doubles or team events.'],
        ['Who enters the scores?', 'You and your staff. Cricket is scored ball by ball. Badminton can be scored point by point, or entered as game scores at the end.'],
        ['Can people follow a match live?', 'Yes. Every match has a public scoreboard link you can share or put on a screen.'],
    ] },
    { id: 'g-app', title: 'The Kria app', items: [
        ['When can I get the app?', "It's coming soon to Android and iOS."],
        ['What is a quick match?', 'A match you host from the app. Pick badminton, cricket or table tennis, share the join code, and score it from your phone. The result counts toward your record.'],
        ['How do rankings work?', 'Each sport has its own ranking. You get a rank once you have 5 decided matches in that sport.'],
    ] },
    { id: 'g-account', title: 'Account', items: [
        ['How do I reset my password?', 'Organisers: on the sign-in page here, choose Forgot password. We email you a 6-digit code; enter it with your new password, which needs 8 or more characters. Players reset theirs in the Kria app, from its sign-in screen.'],
        ['How do I delete my account?', 'Player accounts can be deleted on the Delete your account page, or in the app under Profile, then Settings. To close an organiser account, write to info@arohance.com.'],
    ] },
];

export default function SupportPage() {
    usePageTitle('Support · Kria');
    const ref = useRef<HTMLDivElement>(null);
    useGsap(ref, () => {
        gsap.fromTo('.ph > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' });
    });

    const [query, setQuery] = useState('');
    const s = query.trim().toLowerCase();
    // A question matches on its own text, its answer, or its group's title.
    const hits = (group: string, q: string, a: string) => !s || `${group} ${q} ${a}`.toLowerCase().includes(s);
    const any = FAQ.some(g => g.items.some(([q, a]) => hits(g.title, q, a)));

    return (
        <SiteLayout>
            <div ref={ref} className="page">
                <section className="wrap ph">
                    <p className="tag">Support</p>
                    <h1 className="d ph-h">How can we help?</h1>
                    <label className="search">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                        <input type="search" aria-label="Search questions" placeholder="Search questions" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)} />
                    </label>
                </section>
                <section className="wrap faq">
                    <nav className="faq-nav" aria-label="Topics">
                        {FAQ.map(g => <a key={g.id} href={`#${g.id}`}>{g.title}</a>)}
                    </nav>
                    <div>
                        {FAQ.map(g => {
                            const shown = g.items.filter(([q, a]) => hits(g.title, q, a)).length;
                            return (
                                <div key={g.id} className="fgroup" id={g.id} hidden={shown === 0}>
                                    <h2>{g.title}</h2>
                                    {g.items.map(([q, a]) => (
                                        <details key={q} hidden={!hits(g.title, q, a)} open={s ? true : undefined}>
                                            <summary>{q}</summary>
                                            <p>{a}</p>
                                        </details>
                                    ))}
                                </div>
                            );
                        })}
                        <p className="muted" hidden={any}>No questions match that. Try another word, or write to us.</p>
                    </div>
                </section>
                <section className="wrap">
                    <div className="help">
                        <div><h2 className="d">Still stuck?</h2><p className="muted" style={{ marginTop: 8 }}>Write to info@arohance.com, or send us a message.</p></div>
                        <Link className="btn light" to="/contact">Contact us</Link>
                    </div>
                </section>
            </div>
        </SiteLayout>
    );
}
