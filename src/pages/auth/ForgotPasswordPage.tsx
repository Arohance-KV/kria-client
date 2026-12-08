import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API, { serverMessage } from '@/api/axios';
import { AuthLayout } from '@/site/AuthLayout';
import { usePageTitle } from '@/site/usePageTitle';

// LAUNCH-AUDIT H24: both steps used to be a setTimeout. The web resets organiser passwords
// only; players reset theirs in the app.
export default function ForgotPasswordPage() {
    usePageTitle('Reset your password · Kria');
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState<1 | 2>(1);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const sendCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await API.post('/organizer/auth/forgot-password', { email: email.trim() });
            setStep(2);
        } catch (err) {
            setError(serverMessage(err, "Couldn't send the code. Try again."));
        }
        setIsLoading(false);
    };

    const resetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await API.post('/organizer/auth/reset-password', { email: email.trim(), otp: otp.trim(), newPassword });
            navigate('/login');
        } catch (err) {
            setError(serverMessage(err, "Couldn't reset the password. Try again."));
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout>
            <p className="tag">Organiser account</p>
            <h1 className="d" style={{ marginBottom: 14 }}>Reset your password.</h1>
            {step === 1 ? (
                <form onSubmit={sendCode}>
                    <p className="muted">We'll email you a 6-digit code.</p>
                    <label htmlFor="fg-email">Email
                        <input id="fg-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
                    </label>
                    <button className="btn pri" type="submit" disabled={isLoading}>{isLoading ? 'Sending' : 'Send code'}</button>
                </form>
            ) : (
                <form onSubmit={resetPassword}>
                    <p className="muted">Enter the code we sent and choose a new password.</p>
                    <label htmlFor="fg-code">Code
                        <input id="fg-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={otp} onChange={e => setOtp(e.target.value)} />
                    </label>
                    <label htmlFor="fg-pass">New password
                        <input id="fg-pass" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                    </label>
                    <p className="muted">8 or more characters.</p>
                    <button className="btn pri" type="submit" disabled={isLoading}>{isLoading ? 'Resetting' : 'Reset password'}</button>
                </form>
            )}
            {error && <p className="status" role="alert">{error}</p>}
            <p><Link className="lnk" to="/login">Back to sign in</Link></p>
        </AuthLayout>
    );
}
