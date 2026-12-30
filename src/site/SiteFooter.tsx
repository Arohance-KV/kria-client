import { Link } from 'react-router-dom';
import { Brand } from './KriaMark';

const COLUMNS = [
    ['Kria', [['How it works', '/#how'], ['For organisers', '/#organisers'], ['Get the app', '/#get-app']]],
    ['Company', [['Our story', '/story'], ['Contact', '/contact'], ['Support', '/support'], ['Privacy policy', '/privacy'], ['Terms of use', '/terms']]],
    ['Account', [['Sign in', '/login'], ['Create an organiser account', '/register'], ['Delete your account', '/delete-account']]],
] as const;

export function SiteFooter() {
    return (
        <footer className="foot">
            <div className="wrap fgrid">
                <div>
                    <Brand />
                    <p className="muted" style={{ marginTop: 14 }}><a href="mailto:info@arohance.com">info@arohance.com</a></p>
                </div>
                {COLUMNS.map(([title, links]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <nav aria-label={title}>
                            {links.map(([text, to]) => <Link key={to} to={to}>{text}</Link>)}
                        </nav>
                    </div>
                ))}
            </div>
            <div className="wrap fbase"><span>© 2026 Arohance Tech</span></div>
            <div className="giant" aria-hidden="true">Kria</div>
        </footer>
    );
}
