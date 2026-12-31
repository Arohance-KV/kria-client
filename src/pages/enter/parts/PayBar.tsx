// The form's one Pay button, with the fee and the gateway. Spec 5.2.6.
// Stuck to the bottom of the screen on phones (CSS), inline on desktop.
import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { GATEWAY_LABEL } from '@/lib/gateways';
import { inr } from '@/site/home/data';

export function PayBar({ fee, gateway, busy, error }: { fee: number; gateway: string; busy: boolean; error?: ReactNode }) {
    return (
        <div className="en-paybar">
            {error}
            <div className="en-paybar-row">
                <span className="en-paybar-fee"><span>Entry fee</span><b className="d">{inr(fee)}</b></span>
                <button className="btn pri" type="submit" disabled={busy}>
                    <Lock aria-hidden size={18} />
                    {busy ? 'Working' : `Pay ${inr(fee)}`}
                </button>
            </div>
            <p className="en-paybar-gw">Secure payment by {GATEWAY_LABEL[gateway] ?? gateway}</p>
        </div>
    );
}
