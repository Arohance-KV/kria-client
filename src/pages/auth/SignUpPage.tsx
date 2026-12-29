import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API, { serverMessage } from '@/api/axios';
import { AuthLayout } from '@/site/AuthLayout';
import { usePageTitle } from '@/site/usePageTitle';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { registerUser, resetRegistration, setPassword, verifyOtp, type Role } from '../../store/slices/authSlice';

const HEADINGS = ['Create your organiser account.', 'Check your email.', 'Set a password.'];

export default function SignUpPage() {
    usePageTitle('Create an organiser account · Kria');
    // Player portal is off for now (players use the mobile app): the web signs up organizers only.
    const role: Role = 'organizer';
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoading, error, registrationStep, registrationEmail, accessToken, role: signedInAs } = useAppSelector((state) => state.auth);

    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', otp: '', pwd: '', confirm: '' });
    const [mismatch, setMismatch] = useState(false);
    const field = (key: keyof typeof form) => ({
        value: form[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value })),
    });

    // Starts a fresh registration each visit.
    useEffect(() => {
        dispatch(resetRegistration());
    }, [dispatch]);

    useEffect(() => {
        if (accessToken && signedInAs === 'organizer') navigate('/organizer/home');
    }, [accessToken, navigate, signedInAs]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (registrationStep === 1) {
            dispatch(registerUser({ role, data: { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone } }));
        } else if (registrationStep === 2) {
            if (registrationEmail) dispatch(verifyOtp({ role, data: { email: registrationEmail, otp: form.otp } }));
        } else {
            if (form.pwd !== form.confirm) { setMismatch(true); return; }
            setMismatch(false);
            if (registrationEmail) dispatch(setPassword({ role, data: { email: registrationEmail, password: form.pwd } }));
        }
    };

    // The step lives in Redux, so going back restarts the registration.
    const startAgain = () => {
        setMismatch(false);
        dispatch(resetRegistration());
    };

    // LAUNCH-AUDIT H24: the button had no handler.
    const [resend, setResend] = useState<string | null>(null);
    const resendCode = async () => {
        setResend('sending');
        try {
            await API.post(`/${role}/auth/resend-otp`, { email: registrationEmail || form.email });
            setResend('A new code is on its way.');
        } catch (err) {
            setResend(serverMessage(err, "Couldn't send a new code. Try again."));
        }
    };

    const last = registrationStep === 3;
    return (
        <AuthLayout tab="signup">
            <p className="tag">Organiser account · step {registrationStep} of 3</p>
            <h1 className="d" style={{ marginBottom: 14 }}>{HEADINGS[registrationStep - 1]}</h1>
            <form onSubmit={submit}>
                {registrationStep === 1 && (
                    <>
                        <p className="muted">Next you confirm your email with a code, then set a password.</p>
                        <div className="two">
                            <label htmlFor="up-first">First name<input id="up-first" autoComplete="given-name" required {...field('firstName')} /></label>
                            <label htmlFor="up-last">Last name<input id="up-last" autoComplete="family-name" required {...field('lastName')} /></label>
                        </div>
                        <label htmlFor="up-email">Email<input id="up-email" type="email" autoComplete="email" required {...field('email')} /></label>
                        <label htmlFor="up-phone">Phone<input id="up-phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" required {...field('phone')} /></label>
                    </>
                )}
                {registrationStep === 2 && (
                    <>
                        <p className="muted">We sent a 6-digit code to {registrationEmail}.</p>
                        <label htmlFor="up-code">Code<input id="up-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required {...field('otp')} /></label>
                    </>
                )}
                {last && (
                    <>
                        <label htmlFor="up-pass">Password<input id="up-pass" type="password" autoComplete="new-password" minLength={8} required {...field('pwd')} /></label>
                        <label htmlFor="up-confirm">Confirm password<input id="up-confirm" type="password" autoComplete="new-password" minLength={8} required {...field('confirm')} /></label>
                        <p className="muted">8 or more characters.</p>
                    </>
                )}
                <button className="btn pri" type="submit" disabled={isLoading}>{isLoading ? 'Working' : last ? 'Create account' : 'Continue'}</button>
                {/* LAUNCH-AUDIT B8: agreement at sign-up, shown on every step. New tab: this page resets its steps on every visit. */}
                <p className="muted">By creating an account, you agree to Kria's <Link className="lnk" to="/terms" target="_blank" rel="noopener noreferrer">Terms of use</Link> and <Link className="lnk" to="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</Link>.</p>
                {mismatch && <p className="status" role="alert">Passwords don't match.</p>}
                {error && <p className="status" role="alert">{error}</p>}
            </form>
            {registrationStep > 1 && (
                <div className="frow">
                    {registrationStep === 2 && (
                        <button className="lnk" type="button" disabled={resend === 'sending'} onClick={resendCode}>Resend code</button>
                    )}
                    <button className="lnk" type="button" onClick={startAgain}>Start again</button>
                </div>
            )}
            {resend && resend !== 'sending' && registrationStep === 2 && <p className="muted" role="status">{resend}</p>}
        </AuthLayout>
    );
}
