// Where the player lands after paying, in the same tab or after a full page load from a UPI app
// or bank. The server makes the entry when it sees the money; this page only reports.
import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getFormOrder, type OrderStatusView } from '@/api/formEntry';
import { inr } from '@/site/home/data';
import { SiteLayout } from '@/site/SiteLayout';
import { usePageTitle } from '@/site/usePageTitle';

const EVERY_MS = 3000;
const MAX_CHECKS = 20;

export default function EnterDonePage() {
    const { formId = '' } = useParams();
    const [params] = useSearchParams();
    const orderId = params.get('order_id') ?? '';
    const [order, setOrder] = useState<OrderStatusView | null>(null);
    const [unknown, setUnknown] = useState(!orderId);
    const [gaveUp, setGaveUp] = useState(false);
    const [round, setRound] = useState(0); // "Check again" starts a new one
    usePageTitle('Your entry · Kria');

    useEffect(() => {
        if (!orderId) return;
        let left = false;
        let timer: ReturnType<typeof setTimeout>;
        let checks = 0;
        // The next check is booked only once this one has answered, so two never overlap.
        const check = async () => {
            checks++;
            try {
                const next = await getFormOrder(orderId);
                if (left) return;
                setOrder(next);
                if (next.status !== 'pending') return;
            } catch (err) {
                if (left) return;
                // The server refuses this order id (not a slow-down): asking again won't help.
                const status = (err as { response?: { status?: number } }).response?.status;
                if (status && status >= 400 && status < 500 && status !== 429) return setUnknown(true);
            }
            if (checks < MAX_CHECKS) timer = setTimeout(check, EVERY_MS);
            else setGaveUp(true);
        };
        check();
        return () => {
            left = true;
            clearTimeout(timer);
        };
    }, [orderId, round]);

    const checkAgain = () => {
        setGaveUp(false);
        setRound(r => r + 1);
    };

    let body: React.ReactNode;
    if (unknown) {
        body = (
            <>
                <h1 className="d ph-h">We couldn't find this payment.</h1>
                <Link className="lnk" to={`/enter/${formId}`}>Back to the form</Link>
            </>
        );
    } else if (order?.status === 'paid') {
        body = (
            <>
                <p className="tag">Tournament entry</p>
                <h1 className="d ph-h">You're in</h1>
                <div className="facts">
                    <p><b>{order.tournamentName}</b></p>
                    <p><b>{order.categoryName}</b></p>
                    <p>Entry fee <b>{inr(order.amount)}</b></p>
                </div>
                <p className="muted">Follow the draw in the Kria app.</p>
            </>
        );
    } else if (order?.status === 'failed') {
        body = (
            <>
                <p className="tag">Tournament entry</p>
                <h1 className="d ph-h">Payment didn't go through</h1>
                <Link className="btn pri" to={`/enter/${formId}`}>Try again</Link>
            </>
        );
    } else {
        // Also where a player lands who closed the payment window, so there's always a way back.
        body = (
            <div className="stepcard">
                <p className="muted">
                    {gaveUp
                        ? "We haven't had your payment yet. If you paid, we'll email you once your entry is in. If you closed the payment window, go back to the form to pay."
                        : 'Checking your payment'}
                </p>
                {gaveUp && <button className="btn pri" type="button" onClick={checkAgain}>Check again</button>}
                <Link className="lnk" to={`/enter/${formId}`}>Back to the form</Link>
            </div>
        );
    }

    return (
        <SiteLayout>
            <div className="page">
                {/* Announced: the result replaces the waiting line without the player doing anything. */}
                <section className="wrap ph narrow" aria-live="polite">{body}</section>
            </div>
        </SiteLayout>
    );
}
