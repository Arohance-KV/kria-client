import React, { useState } from 'react';
import { deleteWithCode, sendDeletionCode } from '@/api/deleteAccount';
import { SiteLayout } from '@/site/SiteLayout';
import { usePageTitle } from '@/site/usePageTitle';

// LAUNCH-AUDIT B7: Google Play needs a public page where a player can delete
// their Kria account without the app. Same rules as in the app.

type Step = 'email' | 'code' | 'done';

export default function DeleteAccountPage() {
    usePageTitle('Delete your account · Kria');
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const run = async (work: () => Promise<void>, next: Step) => {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            await work();
            setStep(next);
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const send = (e: React.FormEvent) => {
        e.preventDefault();
        const clean = email.trim().toLowerCase();
        setEmail(clean);
        run(() => sendDeletionCode(clean), 'code');
    };
    const remove = (e: React.FormEvent) => {
        e.preventDefault();
        run(() => deleteWithCode(email, code.trim()), 'done');
    };

    return (
        <SiteLayout>
            <div className="page">
                <section className="wrap ph narrow">
                    <p className="tag">Account</p>
                    <h1 className="d ph-h">Delete your Kria account.</h1>
                    {step === 'done' ? (
                        <div className="stepcard" role="status">
                            <h2 className="d" style={{ fontSize: 48 }}>Your account has been deleted.</h2>
                            <p className="muted">You've been signed out everywhere. You can sign up again with the same email whenever you like.</p>
                        </div>
                    ) : (
                        <>
                            <div className="facts">
                                <p>Your name, email, phone, photo and sign-in go for good. Your match results stay, shown as "Deleted player", so other players' brackets and records still add up. Payment records are kept because the law requires it.</p>
                                <p>You can also do this in the Kria app: Profile, then Settings, then Delete account.</p>
                            </div>
                            {step === 'email' ? (
                                <form className="stepcard" onSubmit={send}>
                                    <label htmlFor="del-email">Email on your player account
                                        <input id="del-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
                                    </label>
                                    <button className="btn light" type="submit" disabled={busy}>{busy ? 'Sending' : 'Send me a code'}</button>
                                </form>
                            ) : (
                                <form className="stepcard" onSubmit={remove}>
                                    <p className="muted">We sent a 6-digit code to {email}.</p>
                                    <label htmlFor="del-code">Code
                                        <input id="del-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={e => setCode(e.target.value)} />
                                    </label>
                                    <button className="btn danger" type="submit" disabled={busy}>{busy ? 'Deleting' : 'Delete my account'}</button>
                                    <button className="lnk" type="button" disabled={busy} onClick={() => { setStep('email'); setCode(''); setError(''); }}>Use a different email</button>
                                </form>
                            )}
                            {error && <p className="status" role="alert">{error}</p>}
                        </>
                    )}
                    <p className="muted" style={{ marginTop: 32 }}>Organiser accounts: write to info@arohance.com to close one.</p>
                </section>
            </div>
        </SiteLayout>
    );
}
