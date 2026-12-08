import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '@/site/AuthLayout';
import { usePageTitle } from '@/site/usePageTitle';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearError, loginUser, requestLoginOtp, verifyLoginOtp, type Role } from '../../store/slices/authSlice';

export default function SignInPage() {
    usePageTitle('Sign in · Kria');
    // Player portal is off for now (players use the mobile app): the web signs in organizers only.
    const role: Role = 'organizer';
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoading, error, accessToken, role: signedInAs } = useAppSelector((state) => state.auth);

    const [mode, setMode] = useState<'password' | 'code'>('password');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [codeSent, setCodeSent] = useState(false);

    useEffect(() => {
        dispatch(clearError());
    }, [mode, dispatch]);

    useEffect(() => {
        // A leftover player session stays here so the person can sign in as an organizer.
        if (accessToken && signedInAs === 'organizer') navigate('/organizer/home');
    }, [accessToken, navigate, signedInAs]);

    const signInWithPassword = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch(loginUser({ role, data: { email, password } }));
    };
    const sendCode = async (e: React.FormEvent) => {
        e.preventDefault();
        const action = await dispatch(requestLoginOtp({ role, data: { email } }));
        if (requestLoginOtp.fulfilled.match(action)) setCodeSent(true);
    };
    const signInWithCode = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch(verifyLoginOtp({ role, data: { email, otp } }));
    };
    const usePassword = () => {
        setMode('password');
        setCodeSent(false);
        setOtp('');
    };

    const emailField = (
        <label htmlFor="in-email">Email
            <input id="in-email" type="email" autoComplete="email" required value={email}
                onChange={e => { setEmail(e.target.value); setCodeSent(false); setOtp(''); }} />
        </label>
    );

    return (
        <AuthLayout tab="signin">
            <p className="tag">Organiser account</p>
            <h1 className="d" style={{ marginBottom: 22 }}>Welcome back.</h1>
            {mode === 'password' ? (
                <form onSubmit={signInWithPassword}>
                    {emailField}
                    <label htmlFor="in-pass">Password
                        <input id="in-pass" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
                    </label>
                    <div className="frow">
                        <Link className="lnk" to="/forgot-password">Forgot password?</Link>
                        <button className="lnk" type="button" onClick={() => setMode('code')}>Email me a code instead</button>
                    </div>
                    <button className="btn pri" type="submit" disabled={isLoading}>{isLoading ? 'Signing in' : 'Sign in'}</button>
                </form>
            ) : (
                <form onSubmit={codeSent ? signInWithCode : sendCode}>
                    {emailField}
                    {codeSent && (
                        <>
                            <p className="muted">We sent a 6-digit code to {email}.</p>
                            <label htmlFor="in-code">Code
                                <input id="in-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={otp} onChange={e => setOtp(e.target.value)} />
                            </label>
                        </>
                    )}
                    <button className="btn pri" type="submit" disabled={isLoading}>
                        {codeSent ? (isLoading ? 'Signing in' : 'Sign in') : (isLoading ? 'Sending' : 'Send code')}
                    </button>
                    <div className="frow"><button className="lnk" type="button" onClick={usePassword}>Use a password instead</button></div>
                </form>
            )}
            {error && <p className="status" role="alert">{error}</p>}
        </AuthLayout>
    );
}
