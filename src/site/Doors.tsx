import { useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGsap } from './motion';
import { StoreButtons } from './StoreButtons';

/** "Two ways in": players get the app, organisers create an account. */
export function Doors() {
    const ref = useRef<HTMLElement>(null);
    useGsap(ref, () => {
        gsap.from('.door', { y: 70, opacity: 0, stagger: 0.14, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.door-grid', start: 'top 85%', once: true } });
    });
    return (
        <section ref={ref} className="doors" id="get-app">
            <div className="wrap">
                <h2 className="d h2 rv">Two ways in.</h2>
                <div className="door-grid">
                    <article className="door">
                        <p className="tag">For players</p>
                        <h3 className="d">Play, rank up and enter tournaments.</h3>
                        <p className="body">Quick matches, knockouts, your record and every tournament you enter, in one app.</p>
                        <div className="cta"><StoreButtons /></div>
                    </article>
                    <article className="door">
                        <p className="tag">For organisers</p>
                        <h3 className="d">Run your next tournament on Kria.</h3>
                        <p className="body">Create an account on the web, set up your categories and open entries.</p>
                        <div className="cta">
                            <Link className="btn light" to="/register">Create an organiser account</Link>
                            <Link className="lnk" to="/login">Sign in</Link>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}
