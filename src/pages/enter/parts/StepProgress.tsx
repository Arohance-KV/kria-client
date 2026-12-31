// Which of the form's three steps the player is on. Spec 5.2.3.
import { Check } from 'lucide-react';

export type FormStep = 'email' | 'code' | 'details';

const STEPS: { key: FormStep; label: string }[] = [
    { key: 'email', label: 'Email' },
    { key: 'code', label: 'Code' },
    { key: 'details', label: 'Details' },
];

export function StepProgress({ step }: { step: FormStep }) {
    const at = STEPS.findIndex(s => s.key === step);
    return (
        <ol className="en-prog" aria-label="Steps">
            {STEPS.map((s, i) => {
                const done = i < at;
                return (
                    <li key={s.key} data-done={done || undefined} data-on={i <= at || undefined} aria-current={i === at ? 'step' : undefined}>
                        <span className="en-prog-bar" />
                        <span className="en-prog-label">
                            {done && <Check aria-hidden size={13} strokeWidth={2.6} />}
                            {s.label}
                            {done && <span className="sr-only"> (done)</span>}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
