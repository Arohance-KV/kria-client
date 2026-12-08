import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import welcome from '@/assets/welcome.webp';
import { useGsap } from './motion';
import { SiteHeader } from './SiteHeader';
import './site.css';

const POINTS = ['Entries and online payments', 'Player auction with a venue screen', 'Knockout, league or groups', 'Live scoring and public scoreboards'];

/** Organiser sign-up, sign-in and password reset: form on the left, photo panel from 900px up. */
export function AuthLayout({ tab, children }: { tab?: 'signup' | 'signin'; children: ReactNode }) {
    const root = useRef<HTMLDivElement>(null);
    useGsap(root, () => {
        gsap.fromTo('.auth-form > *, .auth-side div > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' });
    });
    const current = (t: 'signup' | 'signin') => (tab === t ? 'page' : undefined);
    return (
        <div ref={root} className="site">
            <SiteHeader variant="auth" />
            <main className="auth">
                <div className="auth-form">
                    {tab && (
                        <nav className="seg" aria-label="Account">
                            <Link to="/register" aria-current={current('signup')}>Create account</Link>
                            <Link to="/login" aria-current={current('signin')}>Sign in</Link>
                        </nav>
                    )}
                    {children}
                    <p className="muted">Here to play, not organise? <Link className="lnk" to="/#get-app">Get the app</Link></p>
                </div>
                <div className="auth-side">
                    <img src={welcome} alt="" />
                    <div>
                        <h2 className="d">From the first entry to the final award.</h2>
                        <ul>{POINTS.map(p => <li key={p}>{p}</li>)}</ul>
                    </div>
                </div>
            </main>
        </div>
    );
}
