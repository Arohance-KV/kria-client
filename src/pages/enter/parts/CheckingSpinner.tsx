// The ring shown while a payment is checked. site.css can't hold @keyframes (its guard test),
// so the arc turns with SMIL, rendered only while the player hasn't asked for reduced motion.
import { useEffect, useState } from 'react';

const REDUCE = '(prefers-reduced-motion: reduce)';

function useReducedMotion() {
    const [reduce, setReduce] = useState(() => window.matchMedia(REDUCE).matches);
    useEffect(() => {
        const query = window.matchMedia(REDUCE);
        const update = () => setReduce(query.matches);
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return reduce;
}

export function CheckingSpinner() {
    const reduce = useReducedMotion();
    return (
        <svg className="en-spin" width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
            <circle className="en-spin-track" cx="28" cy="28" r="24" fill="none" strokeWidth="5" />
            <path className="en-spin-arc" d="M28 4a24 24 0 0 1 24 24" fill="none" strokeWidth="5" strokeLinecap="round">
                {!reduce && <animateTransform attributeName="transform" type="rotate" from="0 28 28" to="360 28 28" dur="0.9s" repeatCount="indefinite" />}
            </path>
        </svg>
    );
}
