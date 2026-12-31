// The emailed code: one real input, drawn as six boxes. Spec 5.2.5.
// The input lies over the boxes, transparent, so taps, paste and SMS autofill all reach it.
import { useState } from 'react';

const LENGTH = 6;

export function CodeBoxes({ id, value, onChange }: { id: string; value: string; onChange: (digits: string) => void }) {
    const [focused, setFocused] = useState(false);
    const active = Math.min(value.length, LENGTH - 1);
    return (
        <div className="en-code">
            <label htmlFor={id}>Code</label>
            <div className="en-code-row">
                {Array.from({ length: LENGTH }, (_, i) => (
                    <span key={i} className="en-code-box" aria-hidden="true" data-active={(focused && i === active) || undefined}>{value[i] ?? ''}</span>
                ))}
                {/* Not maxLength: the browser would cut a pasted " 123 456" short before the spaces are stripped. */}
                <input
                    id={id} className="en-code-input" inputMode="numeric" autoComplete="one-time-code" required value={value}
                    onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, LENGTH))}
                    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                />
            </div>
        </div>
    );
}
