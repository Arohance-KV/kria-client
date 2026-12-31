import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Brand } from './KriaMark';
import './site.css';

/** Leaving the form loses the typed details and the verified code (LAUNCH-AUDIT B8), so these open a new tab. */
function LegalLink({ to, children }: { to: string; children: ReactNode }) {
    return (
        <Link to={to} target="_blank" rel="noopener noreferrer">
            {children}<span className="sr-only"> (opens in a new tab)</span>
        </Link>
    );
}

/** The registration form pages: a slim header and footer, no site menu, no motion. */
export function CheckoutLayout({ secure = true, children }: { secure?: boolean; children: ReactNode }) {
    return (
        <div className="site co">
            <header className="co-head">
                <Brand />
                {secure && <span className="co-secure"><Lock aria-hidden size={14} />Secure entry</span>}
            </header>
            <main className="co-main">{children}</main>
            <footer className="co-foot">
                <nav aria-label="Legal">
                    <LegalLink to="/terms">Terms</LegalLink>
                    <LegalLink to="/privacy">Privacy</LegalLink>
                    <LegalLink to="/support">Help</LegalLink>
                </nav>
            </footer>
        </div>
    );
}
