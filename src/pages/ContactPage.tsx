import React, { useState } from 'react';
import API, { serverMessage } from '@/api/axios';
import { SiteLayout } from '@/site/SiteLayout';
import { usePageTitle } from '@/site/usePageTitle';

const SUBJECTS = ['Running a tournament', 'The auction', 'The Kria app', 'Something else'];
const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

export default function ContactPage() {
    usePageTitle('Contact · Kria');
    const [form, setForm] = useState(EMPTY);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const field = (key: keyof typeof EMPTY) => ({
        value: form[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm(f => ({ ...f, [key]: e.target.value })),
    });

    // LAUNCH-AUDIT H24: this used to be a setTimeout; nothing reached Kria.
    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const phone = form.phone.trim();
        try {
            await API.post('/contact', {
                fullName: form.name.trim(), email: form.email.trim(),
                ...(phone ? { isdCode: '+91', phoneNumber: phone } : {}),
                subject: form.subject, message: form.message.trim(), iss: 'kria.club/contact',
            });
            setSubmitted(true);
        } catch (err) {
            setError(serverMessage(err, "Your message didn't send. Try again, or email us."));
        }
        setLoading(false);
    };

    return (
        <SiteLayout>
            <div className="page">
                <section className="wrap contact">
                    <div>
                        <p className="tag">Contact</p>
                        <h1 className="d ph-h">Talk to us.</h1>
                        <p className="lead">Questions about running a tournament, the auction or the app.</p>
                        <div className="methods">
                            <div className="method">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
                                <div><b><a href="mailto:info@arohance.com">info@arohance.com</a></b><span className="muted">We typically respond within 24 hours.</span></div>
                            </div>
                            <div className="method">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
                                <div><b><a href="tel:+919327367979">+91 93273 67979</a></b><span className="muted">Mon to Sat, 9 AM to 6 PM IST.</span></div>
                            </div>
                            <div className="method">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
                                <div><b>Bangalore, India</b><span className="muted">Available for in-person demos.</span></div>
                            </div>
                        </div>
                    </div>
                    <div className="formcard">
                        {submitted ? (
                            <div className="sent" role="status">
                                <h2 className="d" style={{ fontSize: 48 }}>Message sent.</h2>
                                <p className="muted">We'll reply to the email you gave us.</p>
                                <button className="btn ghost" type="button" onClick={() => { setForm(EMPTY); setSubmitted(false); }}>Send another</button>
                            </div>
                        ) : (
                            <form onSubmit={submit}>
                                <label htmlFor="ct-name">Name<input id="ct-name" autoComplete="name" required {...field('name')} /></label>
                                <div className="two">
                                    <label htmlFor="ct-email">Email<input id="ct-email" type="email" autoComplete="email" required {...field('email')} /></label>
                                    <label htmlFor="ct-phone">Phone (optional)<input id="ct-phone" type="tel" autoComplete="tel" {...field('phone')} /></label>
                                </div>
                                <label htmlFor="ct-subject">Subject
                                    <select id="ct-subject" required {...field('subject')}>
                                        <option value="" disabled>Choose one</option>
                                        {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                                    </select>
                                </label>
                                <label htmlFor="ct-msg">Message<textarea id="ct-msg" required {...field('message')} /></label>
                                <button className="btn pri" type="submit" disabled={loading}>{loading ? 'Sending' : 'Send message'}</button>
                                {error && <p className="status" role="alert">{error}</p>}
                            </form>
                        )}
                    </div>
                </section>
            </div>
        </SiteLayout>
    );
}
