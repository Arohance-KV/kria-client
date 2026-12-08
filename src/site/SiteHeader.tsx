import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { getAppLenis } from '@/context/LenisContext';
import { Brand } from './KriaMark';
import { useGsap } from './motion';

const MAIN = [['How it works', '/#how'], ['For organisers', '/#organisers'], ['Get the app', '/#get-app']] as const;
const MORE = [['Our story', '/story'], ['Support', '/support'], ['Contact', '/contact']] as const;

const MenuIcon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

/**
 * Transparent over the home hero, solid once scrolled or on any other page; hides on scroll
 * down and comes back on scroll up. Under 900px the links fold into a full-screen menu sheet.
 * The auth pages show only the mark and Get the app.
 */
export function SiteHeader({ variant = 'full' }: { variant?: 'full' | 'auth' }) {
    const full = variant === 'full';
    const { pathname, key } = useLocation();
    const [scroll, setScroll] = useState({ solid: false, hide: false });
    const [open, setOpen] = useState(false);
    const header = useRef<HTMLElement>(null);
    const sheet = useRef<HTMLDivElement>(null);
    const openBtn = useRef<HTMLButtonElement>(null);
    const closeBtn = useRef<HTMLButtonElement>(null);
    const animate = useGsap(header);

    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            const next = { solid: y > 80, hide: y > 600 && y > last };
            last = y;
            setScroll(s => (s.solid === next.solid && s.hide === next.hide ? s : next));
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Any navigation closes the sheet.
    useEffect(() => { setOpen(false); }, [key]);

    // While the sheet is open the page underneath doesn't scroll; closing or leaving undoes it.
    useEffect(() => {
        if (!open) return;
        const html = document.documentElement;
        html.style.overflow = 'hidden';
        getAppLenis()?.stop();
        closeBtn.current?.focus();
        const items = sheet.current?.querySelectorAll('nav a, .cta > *');
        if (items) animate(() => gsap.fromTo(items, { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: 0.5, ease: 'power3.out' }));
        // The sheet covers the page: Escape works wherever focus is, and Tab wraps inside it.
        const onKey = (e: globalThis.KeyboardEvent) => {
            if (e.key === 'Escape') { setOpen(false); openBtn.current?.focus(); return; }
            const all = sheet.current ? [...sheet.current.querySelectorAll<HTMLElement>('a[href], button')] : [];
            if (e.key !== 'Tab' || !all.length) return;
            const at = document.activeElement;
            const edge = e.shiftKey ? all[0] : all[all.length - 1];
            if (at === edge || !sheet.current?.contains(at)) {
                e.preventDefault();
                (e.shiftKey ? all[all.length - 1] : all[0]).focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('keydown', onKey);
            html.style.overflow = '';
            getAppLenis()?.start();
        };
    }, [open, animate]);

    const closeAndReturn = () => {
        setOpen(false);
        openBtn.current?.focus();
    };
    const close = () => setOpen(false);

    const solid = !full || pathname !== '/' || scroll.solid;
    return (
        <>
            <header ref={header} className={`nav${solid ? ' solid' : ''}${scroll.hide ? ' hide' : ''}`}>
                <div className="wrap nav-in">
                    <Brand />
                    {full && (
                        <nav className="links" aria-label="Main">
                            {MAIN.map(([text, to]) => <Link key={to} to={to}>{text}</Link>)}
                        </nav>
                    )}
                    <div className="nav-r">
                        {full && <Link className="lnk" to="/login">Sign in</Link>}
                        <Link className="btn light" to="/#get-app">Get the app</Link>
                        {full && (
                            <button ref={openBtn} className="menu-btn" type="button" aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}>
                                <MenuIcon d="M4 8h16M4 16h16" />
                            </button>
                        )}
                    </div>
                </div>
            </header>
            {open && (
                <div ref={sheet} className="sheet" id="site-menu" role="dialog" aria-modal="true" aria-label="Menu">
                    <div className="sheet-top">
                        <Brand onClick={close} />
                        <button ref={closeBtn} className="menu-btn" type="button" aria-label="Close menu" style={{ display: 'grid' }} onClick={closeAndReturn}>
                            <MenuIcon d="M6 6l12 12M18 6L6 18" />
                        </button>
                    </div>
                    <nav aria-label="Menu">
                        {[...MAIN, ...MORE].map(([text, to]) => <Link key={to} to={to} onClick={close}>{text}</Link>)}
                    </nav>
                    <div className="cta">
                        <Link className="btn pri" to="/register" onClick={close}>Create an organiser account</Link>
                        <Link className="btn ghost" to="/login" onClick={close}>Sign in</Link>
                    </div>
                </div>
            )}
        </>
    );
}
