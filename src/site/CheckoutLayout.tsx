import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Brand } from './KriaMark';
import './site.css';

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
                    <Link to="/terms">Terms</Link>
                    <Link to="/privacy">Privacy</Link>
                    <Link to="/support">Help</Link>
                </nav>
            </footer>
        </div>
    );
}
