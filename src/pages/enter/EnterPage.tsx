// The public registration form of a paid category: prove the email with a code,
// give your details, pay the entry fee. No Kria account or login needed.
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { serverMessage } from '@/api/axios';
import {
    getPublicForm, sendFormCode, startFormOrder, verifyFormCode,
    type Gender, type PublicForm, type SkillLevel, type VerifyResult,
} from '@/api/formEntry';
import { FORMAT, GENDER, matchTypeLabel } from '@/lib/categoryLabels';
import { inr } from '@/site/home/data';
import { SiteLayout } from '@/site/SiteLayout';
import { usePageTitle } from '@/site/usePageTitle';
import { openCheckout } from './checkout';
import { guardianNeeded, normaliseIndianMobile, tooYoung } from './enterView';

type Step = 'email' | 'code' | 'details' | 'entered';

const TIMED_OUT = 'Your form timed out. Enter your email again.';
const FAILED = "That didn't work. Check your connection and try again.";
const SKILLS: SkillLevel[] = ['beginner', 'intermediate', 'advanced', 'professional'];
const EMPTY = { firstName: '', lastName: '', phone: '', skillLevel: '', dateOfBirth: '', gender: '' };

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const day = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export default function EnterPage() {
    const { formId = '' } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState<PublicForm | null>(null);
    const [loadError, setLoadError] = useState('');
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [verified, setVerified] = useState<VerifyResult | null>(null); // holds the form token: memory only
    const [details, setDetails] = useState(EMPTY);
    const [consent, setConsent] = useState(false);
    const [busy, setBusy] = useState(false);
    const running = useRef(false); // the guard itself: two submits can land before `busy` redraws
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    usePageTitle(form ? `Enter ${form.tournament.name} · Kria` : 'Enter a tournament · Kria');

    useEffect(() => {
        getPublicForm(formId).then(setForm, err => setLoadError(serverMessage(err, "Couldn't load this form. Reload the page to try again.")));
    }, [formId]);

    const field = (key: keyof typeof EMPTY) => ({
        value: details[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setDetails(d => ({ ...d, [key]: e.target.value })),
    });

    const run = async (work: () => Promise<void>) => {
        if (running.current) return;
        running.current = true;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            await work();
        } catch (err) {
            const message = serverMessage(err, FAILED);
            if (message === TIMED_OUT) { setStep('email'); setCode(''); setVerified(null); }
            setError(message);
        }
        running.current = false;
        setBusy(false);
    };

    const sendCode = (e: React.FormEvent) => {
        e.preventDefault();
        const clean = email.trim().toLowerCase();
        setEmail(clean);
        run(async () => { await sendFormCode(formId, clean); setStep('code'); });
    };

    const resend = () => run(async () => {
        await sendFormCode(formId, email);
        setCode('');
        setNotice('A new code is on its way.');
    });

    const verify = (e: React.FormEvent) => {
        e.preventDefault();
        run(async () => {
            const result = await verifyFormCode(formId, email, code);
            const { account } = result;
            setVerified(result);
            setDetails({ ...EMPTY, firstName: account?.firstName ?? '', lastName: account?.lastName ?? '', phone: account?.phone ?? '' });
            setConsent(false);
            setStep(result.alreadyEntered ? 'entered' : 'details');
        });
    };

    const changeEmail = () => {
        setStep('email');
        setCode('');
        setError('');
        setNotice('');
    };

    const account = verified?.account;
    const dateOfBirth = account?.dateOfBirth ?? details.dateOfBirth;
    const guardian = guardianNeeded(dateOfBirth, new Date());

    const pay = (e: React.FormEvent) => {
        e.preventDefault();
        const phone = normaliseIndianMobile(details.phone);
        if (!phone) return setError('Enter a 10-digit mobile number.');
        if (tooYoung(dateOfBirth, new Date())) return setError('Kria is for players 13 and over.');
        run(async () => {
            const order = await startFormOrder(formId, {
                formToken: verified!.formToken,
                firstName: details.firstName.trim(),
                lastName: details.lastName.trim(),
                phone,
                skillLevel: details.skillLevel as SkillLevel,
                // An account's own date of birth and gender stand; only what was typed here is sent.
                ...(!account?.dateOfBirth && { dateOfBirth: details.dateOfBirth }),
                ...(!account?.gender && { gender: details.gender as Gender }),
                ...(guardian && { guardianConsent: consent }),
            });
            if (order.alreadyEntered) return setStep('entered');
            try {
                await openCheckout(order.checkout, formId, order.orderId, navigate);
            } catch {
                // Cashfree's script is fetched once per visit, so only a reload fetches it again.
                setError("Couldn't open the payment window. Check your connection, reload the page and try again.");
            }
        });
    };

    const errorLine = error && <p className="status" role="alert">{error}</p>;

    let body: React.ReactNode;
    if (loadError) {
        body = <p className="status" role="alert">{loadError}</p>;
    } else if (!form) {
        body = <p className="muted" role="status">Loading</p>;
    } else if (!form.open) {
        body = <h1 className="d ph-h">{form.closedReason}</h1>;
    } else {
        const { tournament, category } = form;
        const { venue } = tournament;
        const [start, end] = [day(tournament.startDate), day(tournament.endDate)];
        // A team league is played in sub-matches, so its own match type says nothing.
        const matchType = category.bracketType === 'team_league' ? '' : matchTypeLabel(category.matchType);
        body = (
            <>
                <p className="tag">Tournament entry</p>
                <h1 className="d ph-h">{tournament.name}</h1>
                <div className="facts">
                    <p><b>{category.name}</b></p>
                    <p>{GENDER[category.gender] ?? category.gender}</p>
                    {category.ageGroup?.label && <p>{category.ageGroup.label}</p>}
                    {matchType && <p>{matchType}</p>}
                    <p>{FORMAT[category.bracketType] ?? category.bracketType}</p>
                    <p>Entry fee <b>{inr(category.registrationFee)}</b></p>
                    <p>{start === end ? start : `${start} to ${end}`}</p>
                    <p>{venue.name}, {venue.city}</p>
                    {category.spotsLeft !== null && <p>{category.spotsLeft} {category.spotsLeft === 1 ? 'spot' : 'spots'} left</p>}
                </div>
                {matchType === 'Doubles' && <p className="muted">Each partner enters and pays on this form; the organiser pairs you.</p>}

                {step === 'email' && (
                    <form className="stepcard" onSubmit={sendCode}>
                        <label htmlFor="en-email">Email
                            <input id="en-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
                        </label>
                        <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Sending' : 'Send code'}</button>
                        {errorLine}
                    </form>
                )}

                {step === 'code' && (
                    <form className="stepcard" onSubmit={verify}>
                        <p className="muted">We sent a 6-digit code to {email}.</p>
                        <label htmlFor="en-code">Code
                            {/* Not maxLength: the browser would cut a pasted " 123 456" short before the spaces are stripped. */}
                            <input id="en-code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
                        </label>
                        <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Working' : 'Continue'}</button>
                        <button className="lnk" type="button" disabled={busy} onClick={resend}>Send a new code</button>
                        <button className="lnk" type="button" disabled={busy} onClick={changeEmail}>Use a different email</button>
                        {notice && <p className="muted" role="status">{notice}</p>}
                        {errorLine}
                    </form>
                )}

                {step === 'details' && (
                    <form className="stepcard" onSubmit={pay}>
                        <div className="two">
                            <label htmlFor="en-first">First name<input id="en-first" autoComplete="given-name" maxLength={50} required {...field('firstName')} /></label>
                            <label htmlFor="en-last">Last name<input id="en-last" autoComplete="family-name" maxLength={50} required {...field('lastName')} /></label>
                        </div>
                        <label htmlFor="en-phone">Mobile number<input id="en-phone" type="tel" autoComplete="tel" required {...field('phone')} /></label>
                        <label htmlFor="en-skill">Skill level
                            <select id="en-skill" required {...field('skillLevel')}>
                                <option value="" disabled>Choose one</option>
                                {SKILLS.map(s => <option key={s} value={s}>{capital(s)}</option>)}
                            </select>
                        </label>
                        {account?.dateOfBirth
                            ? <p className="muted">Date of birth <b>{day(account.dateOfBirth)}</b></p>
                            : <label htmlFor="en-dob">Date of birth<input id="en-dob" type="date" autoComplete="bday" required {...field('dateOfBirth')} /></label>}
                        {account?.gender
                            ? <p className="muted">Gender <b>{capital(account.gender)}</b></p>
                            : (
                                <label htmlFor="en-gender">Gender
                                    <select id="en-gender" required {...field('gender')}>
                                        <option value="" disabled>Choose one</option>
                                        <option value="female">Female</option>
                                        <option value="male">Male</option>
                                    </select>
                                </label>
                            )}
                        {(account?.dateOfBirth || account?.gender) && <p className="muted">Change these in the Kria app</p>}
                        {guardian && (
                            <label className="tick" htmlFor="en-guardian">
                                <input id="en-guardian" type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} />
                                <span>My parent or guardian agrees. Players under 18 need their OK to use Kria and enter tournaments.</span>
                            </label>
                        )}
                        {!account && <p className="muted">Paying makes a Kria account for {email}. Sign in to the Kria app with this email and a code.</p>}
                        {/* LAUNCH-AUDIT B8: paying can make an account. New tab: leaving would lose the form. */}
                        <p className="muted">By paying, you agree to Kria's <Link className="lnk" to="/terms" target="_blank" rel="noopener noreferrer">Terms of use</Link> and <Link className="lnk" to="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</Link>.</p>
                        <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Working' : `Pay ${inr(category.registrationFee)}`}</button>
                        {errorLine}
                    </form>
                )}

                {step === 'entered' && (
                    <div className="stepcard" role="status">
                        <h2 className="d" style={{ fontSize: 48 }}>You already have an entry in this category.</h2>
                        <p className="muted">See its status in the Kria app.</p>
                    </div>
                )}
            </>
        );
    }

    return (
        <SiteLayout>
            <div className="page">
                <section className="wrap ph narrow">{body}</section>
            </div>
        </SiteLayout>
    );
}
