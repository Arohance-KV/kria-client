import type { ReactNode } from 'react';
import { SiteLayout } from './SiteLayout';
import { usePageTitle } from './usePageTitle';

/** When the privacy policy and terms last changed. Update it with the text. */
export const LEGAL_EFFECTIVE = '29 December 2026';
export const LEGAL_EMAIL = 'info@arohance.com';

/** The privacy policy and terms (LAUNCH-AUDIT B8): one long-read layout. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
    usePageTitle(`${title} · Kria`);
    return (
        <SiteLayout>
            <div className="page">
                <section className="wrap ph narrow">
                    <p className="tag">Legal</p>
                    <h1 className="d ph-h">{title}</h1>
                    <p className="muted">Effective {LEGAL_EFFECTIVE}</p>
                    <div className="legal">{children}</div>
                </section>
            </div>
        </SiteLayout>
    );
}

export const Mail = () => <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;
