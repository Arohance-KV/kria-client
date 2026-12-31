// The public registration form of a paid category: prove the email with a code,
// give your details, pay the entry fee. No Kria account or login needed.
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CircleCheck, Info, Lock, Mail, Ticket, UserRound, Users } from 'lucide-react';
import { serverMessage } from '@/api/axios';
import {
    getPublicForm, sendFormCode, startFormOrder, verifyFormCode,
    type Gender, type PublicForm, type SkillLevel, type VerifyResult,
} from '@/api/formEntry';
import { matchTypeLabel } from '@/lib/categoryLabels';
import { CheckoutLayout } from '@/site/CheckoutLayout';
import { usePageTitle } from '@/site/usePageTitle';
import { openCheckout } from './checkout';
import { guardianNeeded, normaliseIndianMobile, tooYoung } from './enterView';
import { ChoiceCards } from './parts/ChoiceCards';
import { CodeBoxes } from './parts/CodeBoxes';
import { PayBar } from './parts/PayBar';
import { StateBlock } from './parts/StateBlock';
import { StepProgress, type FormStep } from './parts/StepProgress';
import { SummaryCard, SummaryStrip } from './parts/Summary';

type Step = FormStep | 'entered';

const TIMED_OUT = 'Your form timed out. Enter your email again.';
const FAILED = "That didn't work. Check your connection and try again.";
const SKILLS: SkillLevel[] = ['beginner', 'intermediate', 'advanced', 'professional'];
const EMPTY = { firstName: '', lastName: '', phone: '', skillLevel: '', dateOfBirth: '', gender: '' };

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const SKILL_OPTIONS = SKILLS.map(s => ({ value: s, label: capital(s) }));
const GENDER_OPTIONS: { value: Gender; label: string }[] = [{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }];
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
    const [summaryOpen, setSummaryOpen] = useState(false); // the card opened from the strip, phones only
    usePageTitle(form ? `Enter ${form.tournament.name} · Kria` : 'Enter a tournament · Kria');

    useEffect(() => {
        getPublicForm(formId).then(setForm, err => setLoadError(serverMessage(err, "Couldn't load this form. Reload the page to try again.")));
    }, [formId]);

    // Back on the email step (Change, or a timed-out form), the card shows in full again.
    useEffect(() => {
        if (step === 'email') setSummaryOpen(false);
    }, [step]);

    const field = (key: keyof typeof EMPTY) => ({
        value: details[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDetails(d => ({ ...d, [key]: e.target.value })),
    });
    const choose = (key: 'skillLevel' | 'gender') => (value: string) => setDetails(d => ({ ...d, [key]: value }));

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

    const getApp = <Link className="btn ghost" to="/#get-app">Get the Kria app</Link>;

    let body: React.ReactNode;
    if (loadError) {
        body = <div className="en-state en-state-card"><p className="status" role="alert">{loadError}</p></div>;
    } else if (!form) {
        body = (
            <div className="en-skel" role="status">
                <i /><i /><i /><i />
                <span className="sr-only">Loading</span>
            </div>
        );
    } else if (!form.open) {
        // The strip (phones) and the card (desktop) still say which tournament this was.
        body = (
            <>
                <SummaryStrip form={form} today={new Date()} />
                <SummaryCard form={form} id="en-sum" collapsed stepped />
                <div className="en-main">
                    <StateBlock tone="neutral" eyebrow={<span className="en-chip">Closed</span>} title={form.closedReason ?? "This form isn't taking entries"} level={2}>
                        <p>Find other tournaments to play in the Kria app.</p>
                        {getApp}
                    </StateBlock>
                </div>
            </>
        );
    } else {
        const { category } = form;
        // A team league is played in sub-matches, so its own match type says nothing.
        const matchType = category.bracketType === 'team_league' ? '' : matchTypeLabel(category.matchType);
        const doublesNote = matchType === 'Doubles' && (
            <div className="en-note"><Users aria-hidden size={18} /><p>Each partner enters and pays on this form; the organiser pairs you.</p></div>
        );
        const stepped = step !== 'email';
        body = (
            <>
                {step === 'code' || step === 'details'
                    ? <SummaryStrip form={form} today={new Date()} expanded={summaryOpen} onToggle={() => setSummaryOpen(o => !o)} controls="en-sum" />
                    : step === 'entered' && <SummaryStrip form={form} today={new Date()} />}
                <SummaryCard form={form} id="en-sum" collapsed={step === 'entered' || (stepped && !summaryOpen)} stepped={stepped} />
                <div className="en-main">
                    {step === 'email' && doublesNote}
                    {step !== 'entered' && <StepProgress step={step} />}

                    {step === 'email' && (
                        <section className="en-step" aria-labelledby="en-step-h">
                            <h2 id="en-step-h" className="en-step-h">Start with your email</h2>
                            <form className="en-step-body" onSubmit={sendCode}>
                                <p className="en-step-sub">We'll send a 6-digit code to check it's you. No password needed.</p>
                                <label htmlFor="en-email">Email
                                    <input id="en-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
                                </label>
                                <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Sending' : <>Send code<ArrowRight aria-hidden size={18} /></>}</button>
                                {errorLine}
                                <p className="en-hint"><Info aria-hidden size={16} />Already on Kria? Use the email on your account, so the entry lands there.</p>
                            </form>
                        </section>
                    )}

                    {step === 'code' && (
                        <>
                            <section className="en-step" aria-labelledby="en-step-h">
                                <span className="en-step-badge"><Mail aria-hidden size={20} /></span>
                                <h2 id="en-step-h" className="en-step-h">Check your email</h2>
                                <form className="en-step-body" onSubmit={verify}>
                                    <p className="en-step-sub">Enter the 6-digit code we sent to <b>{email}</b></p>
                                    <CodeBoxes id="en-code" value={code} onChange={setCode} />
                                    <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Working' : 'Continue'}</button>
                                    <div className="en-code-links">
                                        <p>Didn't get it? <button className="en-textbtn en-or" type="button" disabled={busy} onClick={resend}>Send a new code</button></p>
                                        <button className="en-textbtn" type="button" disabled={busy} onClick={changeEmail}><ArrowLeft aria-hidden size={16} />Use a different email</button>
                                    </div>
                                    {notice && <p className="muted" role="status">{notice}</p>}
                                    {errorLine}
                                </form>
                            </section>
                            <p className="en-fine">The code works for 10 minutes. Check your spam folder if it hasn't arrived.</p>
                        </>
                    )}

                    {step === 'details' && (
                        <section className="en-step" aria-labelledby="en-step-h">
                            <h2 id="en-step-h" className="en-step-h">Your details</h2>
                            <div className="en-who">
                                <CircleCheck aria-hidden size={18} />
                                <span>{email}</span>
                                <button className="en-textbtn en-or" type="button" disabled={busy} onClick={changeEmail}>Change</button>
                            </div>
                            <form className="en-step-body en-details" onSubmit={pay}>
                                <div className="two">
                                    <label htmlFor="en-first">First name<input id="en-first" autoComplete="given-name" maxLength={50} required {...field('firstName')} /></label>
                                    <label htmlFor="en-last">Last name<input id="en-last" autoComplete="family-name" maxLength={50} required {...field('lastName')} /></label>
                                </div>
                                <div className="en-field">
                                    {/* The label stays "Mobile number": the +91 is decoration, normaliseIndianMobile decides. */}
                                    <label htmlFor="en-phone">Mobile number</label>
                                    <div className="en-tel">
                                        <span aria-hidden="true">+91</span>
                                        <input id="en-phone" type="tel" autoComplete="tel" required {...field('phone')} />
                                    </div>
                                </div>
                                <ChoiceCards legend="Skill level" name="en-skill" wide options={SKILL_OPTIONS} value={details.skillLevel as SkillLevel | ''} onChange={choose('skillLevel')} />
                                {(account?.dateOfBirth || account?.gender) && (
                                    <div className="en-ro">
                                        <dl>
                                            {account.dateOfBirth && <div><dt>Date of birth</dt><dd>{day(account.dateOfBirth)}</dd></div>}
                                            {account.gender && <div><dt>Gender</dt><dd>{capital(account.gender)}</dd></div>}
                                        </dl>
                                        <p><Lock aria-hidden size={14} />Change these in the Kria app</p>
                                    </div>
                                )}
                                {!account?.dateOfBirth && (
                                    <div className="en-field">
                                        <label htmlFor="en-dob">Date of birth</label>
                                        <input id="en-dob" type="date" autoComplete="bday" required aria-describedby="en-dob-hint" {...field('dateOfBirth')} />
                                        <p id="en-dob-hint" className="en-field-hint">Kria is for players 13 and over.</p>
                                    </div>
                                )}
                                {!account?.gender && (
                                    <ChoiceCards legend="Gender" name="en-gender" options={GENDER_OPTIONS} value={details.gender as Gender | ''} onChange={choose('gender')} />
                                )}
                                {guardian && (
                                    <label className="tick en-tick" htmlFor="en-guardian">
                                        <input id="en-guardian" type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} />
                                        <span><b>My parent or guardian agrees</b> Players under 18 need their OK to use Kria and enter tournaments.</span>
                                    </label>
                                )}
                                {!account && (
                                    <div className="en-acct"><UserRound aria-hidden size={18} /><p>Paying makes a Kria account for {email}. Sign in to the Kria app with this email and a code.</p></div>
                                )}
                                {doublesNote}
                                {/* LAUNCH-AUDIT B8: paying can make an account. New tab: leaving would lose the form. */}
                                <p className="muted en-agree">By paying, you agree to Kria's <Link className="lnk" to="/terms" target="_blank" rel="noopener noreferrer">Terms of use</Link> and <Link className="lnk" to="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</Link>.</p>
                                <PayBar fee={category.registrationFee} gateway={form.gateway} busy={busy} error={errorLine} />
                            </form>
                        </section>
                    )}

                    {step === 'entered' && (
                        <div role="status">
                            <StateBlock tone="brand" icon={<Ticket aria-hidden size={26} />} title="You already have an entry in this category." level={2}>
                                <p>See its status in the Kria app.</p>
                                {getApp}
                            </StateBlock>
                        </div>
                    )}
                </div>
            </>
        );
    }

    return (
        <CheckoutLayout>
            {/* Two columns on desktop whenever the summary card is on the page. */}
            <div className={form ? 'en-page en-split' : 'en-page'}>{body}</div>
        </CheckoutLayout>
    );
}
