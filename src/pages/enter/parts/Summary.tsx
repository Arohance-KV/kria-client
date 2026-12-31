// What the player is entering: the full summary card (spec 5.2.1) and its one-line strip (5.2.2).
import { useState } from 'react';
import { CalendarDays, ChevronDown, MapPin, Trophy, Users } from 'lucide-react';
import type { PublicForm } from '@/api/formEntry';
import { FORMAT, GENDER, matchTypeLabel } from '@/lib/categoryLabels';
import { sportLabel } from '@/lib/sports';
import { inr } from '@/site/home/data';
import { dateRange, shortDateRange, takenShare } from '../enterView';

/** The tournament's banner, gone for good if its link is broken. */
export function Banner({ src, className }: { src?: string; className: string }) {
    const [broken, setBroken] = useState(false);
    if (!src || broken) return null;
    return <img className={className} src={src} alt="" onError={() => setBroken(true)} />;
}

/** One line in place of the card, from the code step on, on phones. Spec 5.2.2. */
export function SummaryStrip({ form, today, expanded = false, onToggle, controls }: {
    form: PublicForm; today: Date; expanded?: boolean; onToggle?: () => void; controls?: string;
}) {
    const { tournament, category } = form;
    const inner = (
        <>
            <span className="en-strip-tile">
                <Trophy aria-hidden size={20} />
                <Banner className="en-strip-img" src={tournament.bannerImage} />
            </span>
            <span className="en-strip-text">
                <span className="en-strip-name">{category.name}</span>
                <span className="en-strip-sub">{tournament.name} · {shortDateRange(tournament.startDate, tournament.endDate, today)}</span>
            </span>
            <span className="en-strip-fee">{inr(category.registrationFee)}</span>
            {onToggle && <ChevronDown aria-hidden size={18} className="en-strip-chev" />}
        </>
    );
    return onToggle
        ? <button type="button" className="en-strip" aria-expanded={expanded} aria-controls={controls} onClick={onToggle}>{inner}</button>
        : <div className="en-strip">{inner}</div>;
}

export function SummaryCard({ form, id, collapsed = false, stepped = false }: { form: PublicForm; id?: string; collapsed?: boolean; stepped?: boolean }) {
    const { tournament, category } = form;
    const { venue } = tournament;
    // A team league is played in sub-matches, so its own match type says nothing.
    const chips = [
        GENDER[category.gender] ?? category.gender,
        category.ageGroup?.label,
        category.bracketType === 'team_league' ? '' : matchTypeLabel(category.matchType),
        FORMAT[category.bracketType] ?? category.bracketType,
    ].filter(Boolean);
    const left = category.spotsLeft;
    const max = category.maxRegistrations;
    const share = takenShare(left, max);
    return (
        <section className="en-sum" id={id} data-collapsed={collapsed || undefined} data-stepped={stepped || undefined} aria-label="What you're entering">
            <Banner className="en-sum-banner" src={tournament.bannerImage} />
            <div className="en-sum-in">
                <div>
                    <p className="en-eyebrow">{sportLabel(tournament.sport)} · Tournament entry</p>
                    <h1 className="d en-title">{tournament.name}</h1>
                </div>
                <div className="en-cat">
                    <p className="en-cat-name">{category.name}</p>
                    <ul className="en-chips">{chips.map(c => <li key={c}>{c}</li>)}</ul>
                </div>
                <ul className="en-facts">
                    <li><CalendarDays aria-hidden size={18} /><span>{dateRange(tournament.startDate, tournament.endDate)}</span></li>
                    <li><MapPin aria-hidden size={18} /><span>{venue.name}, {venue.city}</span></li>
                    {left !== null && (
                        <li className="en-spots">
                            <span className="en-spots-line">
                                <Users aria-hidden size={18} />
                                <span><b>{left} {left === 1 ? 'spot' : 'spots'} left</b>{max ? ` of ${max}` : ''}</span>
                            </span>
                            {share !== null && <span className="en-bar"><i style={{ width: `${share * 100}%` }} /></span>}
                        </li>
                    )}
                </ul>
                <div className="en-fee">
                    <span>Entry fee</span>
                    <span className="d">{inr(category.registrationFee)}</span>
                </div>
            </div>
        </section>
    );
}
