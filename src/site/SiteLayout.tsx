import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getAppLenis } from '@/context/LenisContext';
import { useGsap } from './motion';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import './site.css';

/** Header, page, footer, plus what every public page shares: anchor scrolling and the common motion. */
export function SiteLayout({ children }: { children: ReactNode }) {
    const root = useRef<HTMLDivElement>(null);
    const { hash, key } = useLocation();

    // `/#organisers` from another page, a fresh load, or a click while already on the page.
    // Runs after the page's sections mount and after App's ScrollToTop.
    useEffect(() => {
        const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
        if (!el) return;
        const lenis = getAppLenis();
        if (lenis) {
            // Lenis still holds the previous page's scroll limit; measure this page first.
            lenis.resize();
            lenis.scrollTo(el, { offset: -80, immediate: true });
        } else el.scrollIntoView();
    }, [hash, key]);

    useGsap(root, () => {
        const scope = root.current;
        gsap.utils.toArray<HTMLElement>('.rv', scope).forEach(el => gsap.from(el, {
            y: 56, opacity: 0, duration: 1.1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }));
        gsap.from('.giant', { yPercent: 55, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

        const off: Array<() => void> = [];
        if (window.matchMedia('(pointer: fine)').matches) {
            for (const b of gsap.utils.toArray<HTMLElement>('.btn', scope)) {
                const x = gsap.quickTo(b, 'x', { duration: 0.45, ease: 'power3' });
                const y = gsap.quickTo(b, 'y', { duration: 0.45, ease: 'power3' });
                const move = (e: PointerEvent) => {
                    const r = b.getBoundingClientRect();
                    x((e.clientX - r.left - r.width / 2) * 0.22);
                    y((e.clientY - r.top - r.height / 2) * 0.32);
                };
                const leave = () => { x(0); y(0); };
                b.addEventListener('pointermove', move);
                b.addEventListener('pointerleave', leave);
                off.push(() => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); });
            }
        }
        // A parent's layout effect runs after its children's: every section has made its triggers.
        ScrollTrigger.refresh();
        return () => off.forEach(f => f());
    });

    return (
        <div ref={root} className="site">
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
        </div>
    );
}
