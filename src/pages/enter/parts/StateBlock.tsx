// A centred outcome: an icon, a heading and what to do next. Spec 5.2.7 and 5.3.
import type { ReactNode } from 'react';

export function StateBlock({ tone, icon, eyebrow, title, level = 1, children }: {
    tone: 'brand' | 'neutral' | 'danger';
    icon?: ReactNode;
    eyebrow?: ReactNode;
    title: string;
    level?: 1 | 2;
    children?: ReactNode;
}) {
    const Heading = level === 1 ? 'h1' : 'h2';
    return (
        <div className="en-state" data-tone={tone}>
            {icon && <span className="en-state-icon">{icon}</span>}
            {eyebrow}
            <Heading className="d en-state-h">{title}</Heading>
            {children}
        </div>
    );
}
