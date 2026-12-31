// What the player is entering: the full summary card. Spec 5.2.1.
import { useState } from 'react';
import { CalendarDays, MapPin, Users } from 'lucide-react';
import type { PublicForm } from '@/api/formEntry';
import { FORMAT, GENDER, matchTypeLabel } from '@/lib/categoryLabels';
import { sportLabel } from '@/lib/sports';
import { inr } from '@/site/home/data';
import { dateRange, takenShare } from '../enterView';

/** The tournament's banner, gone for good if its link is broken. */
export function Banner({ src, className }: { src?: string; className: string }) {
    const [broken, setBroken] = useState(false);
    if (!src || broken) return null;
    return <img className={className} src={src} alt="" onError={() => setBroken(true)} />;
}

export function SummaryCard({ form, id, collapsed = false }: { form: PublicForm; id?: string; collapsed?: boolean }) {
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
        <section className="en-sum" id={id} data-collapsed={collapsed || undefined} aria-label="What you're entering">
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
